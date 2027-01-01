import { RPG_STRUCTURE_NATURE } from './rpgStructures.js';
import { RPG_TOUR_SAUVAGE_TOURS } from './rpgToursMondeSauvage.js';
import { noterMortDuTour, retirerCarteCimetiere } from './rpgMortsDuTour.js';
import { zonesSortMoba, entiteDansZoneMoba } from './rpgMobaZones.js';
import { rpgChoisirPlacementIA } from './rpgPlacementIA.js';
import { rpgDetailsVisuelsCreature } from './rpgEffetsCreatureVisuels.js';
import { rpgDansColonneSource } from './rpgColonneSource.js';
import { rpgFormeEvolution, rpgAvancerEvolution, rpgNiveauEvolution, rpgCarteEvolution, rpgPrixEvolution } from './rpgEvolution.js';
import { estEtourdie, estNeutraliseeEnCombat } from './rpgEtourdissement.js';
import { origineGainOr } from './rpgGainsOr.js';
import { rpgNoterPrixPv } from './rpgPrixPv.js';
import { RPG_OR_SACRIFICE_SITE } from './rpgEconomie.js';
import {
  RPG_ETAL_NIVEAU_MAX, RPG_ETAL_NIVEAUX, RPG_ETAL_PRIX_AMELIORATION, RPG_ETAL_PRIX_RENOUVELLEMENT, etalActif,
  rpgEtalEpuise, rpgEtalSuivantUtile, rpgNiveauEtal, rpgPlacesLibresEtal, rpgTailleEtal, rpgTirerIndexEtal,
} from './rpgEtal.js';
import { rpgBonusStructure, rpgNiveauStructure, rpgOrDuNiveau, rpgPrixAmelioration, rpgStructureDuDeck, structuresEvolutives } from './rpgStructuresNiveaux.js';
import { regleDuDuel, regleSemaineParId } from './rpgReglesSemaine.js';
import { rpgRevenuDebutTourOr, rpgProchainRevenuOr, rpgProchainRevenuSiteOr, rpgToursRevenuOr } from './rpgRevenuOr.js';
import { largeurCarteDuel, largeurEntite, casesEmpreinte } from './rpgEmpreinteBase.js';
import { ciblesFauchage, ciblesDerriereOverkill } from './rpgFauchageCombat.js';
import { rpgConsommerInfiltration, rpgAttaquantPourInfiltration, rpgCibleSortVisible, rpgCibleActivationVisible } from './rpgInfiltration.js';
import { rpgCiblesIndividuellesClassique } from './rpgCombatIndividuelClassique.js';
import { peutViserEnCombat, frappeSansReponse } from './rpgClairvoyance.js';
import { equipementRetire } from './rpgEquipementsRetires.js';
import { cibleActivationRespecteRestrictions, cibleDegatsActivationAccessible, cibleEffetCreatureAccessible } from './rpgCiblageActivation.js';
import { sortTransfere } from './rpgSortsTransferes.js';
import { rpgSouffreMalInvocation, rpgActivationAttendProchainTour } from './rpgStatutsCreature.js';
import { rpgActivationArmeRechargeRestante, rpgActivationRechargeRestante, rpgAvancerRechargeActivation, rpgAvancerRechargeArme, rpgMarquerActivationArmeUtilisee, rpgMarquerActivationUtilisee } from './rpgActivationRecharge.js';
import { rpgEstSilencie } from './rpgSilence.js';
import { campPoseDe, positionDe, distanceEntreCreatures } from './rpgChamp.js';
export { rpgSouffreMalInvocation } from './rpgStatutsCreature.js';
import { ajouterCarteEnMainOuReserve, combinaisonsAscension, estCarteAscension, reserveAscensionInitiale, timingAscensionValide, validerMateriauxAscension, zoneDeJeu } from './rpgAscension.js';
import { estBossTour } from './rpgBossTours.js';
import { bossEnReserve, depensePermiseAvantBoss, epargneDuTour, etalDuBossEnRetard, victimePourPlaceDuBoss } from './rpgBossIA.js';
import { noterSortieCimetiere } from './rpgCimetiereAnimation.js';
import { rpgCarteEmbuscade, rpgConditionEmbuscadeCommune } from './rpgEmbuscade.js';
import { arriveeChoisitRangee, campDeZoneImpose, zoneFormeCarte } from './rpgZoneCartes.js';
import { entiteDansZone, libelleZone, meilleureZone, zoneValide } from './rpgZones.js';
import { sacrificesInvocation, victimesInvocation, invocationPossible, limiteInvocationMoba, limiteTourArme, limiteTourSite, marquerTourSite, marquerInvocationMoba, rpgInvocationSpecialeSurSonTour, retoursAuDeckInvocation, rpgNumeroTour } from './rpgInvocation.js';
import { choixAttaque, estDefenseur, cibleAttaquePermiseDefenseur, volanteHorsDePortee } from './rpgDefenseur.js';
import { caseAutorisee, caseChoisissable, caseParDefaut, casesLibresPour, champMax, nombreCorps, ligneDeCase, ligneDePose, lignesActives, RPG_LIGNE_FOND, RPG_LIGNE_FRONT, positionDeCase, RPG_LIGNES_CASES } from './rpgLignes.js';
import { armurePrototype, defenseSansArmure, defenseMaxSansArmure, plafondSoinCreature, absorberDegatsArmure } from './rpgArmure.js';
import { mobaInfliger, mobaPayerPrix, mobaPlacer, mobaRetirer, mobaSoigner, mobaVoie, mobaVoieCombat, mobaVoiesCombat, mobaPartageVoie, mobaVoieJouable } from './rpgMoba.js';
import { CARTES_COMBAT_AUDITEES } from './rpgMobaAudit.js';
import { candidatsRenfortChoisi, planRenfortAscension, renfortDejaJoue, marquerRenfort } from './rpgRenforts.js';
import { MOBA_RAPIDITE_EMBUSCADES, rpgMobaConditionRapidite } from './rpgMobaRapidite.js';
import { rpgMobaConditionSpeciale } from './rpgMobaEmbuscades.js';
import { rpgMobaConditionImprimee, MOBA_EMBUSCADES_IMPRIMEES, rpgCandidatsCoutInvocationSpeciale, rpgCoutInvocationSpecialeDisponible, rpgPayerCoutInvocationSpeciale } from './rpgMobaEmbuscadesImprimees.js';
/**
 * Le duel de sorciers — moteur « façon Magic » des règles v3.
 *
 * Règles : la partie commence avec une main de 3 cartes et une table vide
 * dans tous les modes (voir aussi `rpgManaEssai.js`).
 * Les terrains produisent du mana coloré. Seules les créatures avec Rapidité
 * peuvent attaquer dès leur arrivée ; les attaquants sont déclarés avant le combat et le défenseur
 * choisit ses bloqueurs. Les sorts de réponse ouvrent une fenêtre de réponse.
 */

import {
  RPG_DUEL_CARDS,
  RPG_ELEMENTS,
  armeById,
  cardById,
  carteEstArme, carteAdmissibleRechercheDeck,
  cardColors,
  cardHasPrintedType,
  cardResonanceGroup,
  cardReceivesResonance,
  resonanceGroupLabel,
  duelCardById,
  carteLiee,
  effetLie,
  lienDeCarte,
  lienSatisfait,
  signeStat,
  jetonById,
  magieById,
  terrainById,
} from './rpgCards.js';
import {
  choisirActivationIA,
  choisirReponseCombatIA,
  choisirSourceContreIA,
  choisirAttaquantsIA,
  choisirBloqueursIA,
  choisirCarteIA,
  choisirSacrificesInvocationIA,
  choisirCibleAutoIA,
  choisirCiblesRapidesIA,
  choisirDefausseIA,
  choisirMulliganIA,
} from './rpgAI.js';
import { rpgEstCartePirate } from './rpgLettresDeMarque.js';
import { armesPortees } from './rpgCardStacks.js';
import { rpgCasesPose } from './rpgRecul.js';
import { rpgDwarfSoundFor } from './rpgDwarfAudio.js';
import {
  RPG_MANA_ESSAI_CARTES_EXCLUES,
  RPG_MANA_ESSAI_CHAMP_MAX,
  RPG_MANA_ESSAI_MAIN_DEPART,
  RPG_MANA_ESSAI_MAIN_MAX,
  RPG_MODE_MANA_ESSAI,
} from './rpgManaEssai.js';

/* Tout le monde PART à 25 PV : le joueur comme chaque sorcier adverse. La
 * puissance d'un étage du mode Histoire ne gonfle plus les PV (bonus à 0) —
 * elle reste affichée sur la fiche d'étage comme indice de difficulté, et
 * c'est elle qui règle le **pacte** de l'étage (`rpgDifficulteTours.js`) :
 * PV de départ et bouclier supplémentaires, cartes de plus en main, plancher
 * d'IA. La difficulté vient donc du pacte et du profil d'IA du sorcier.
 *
 * Mais 25 n'est plus un PLAFOND : c'est un point de départ. Tout gain de vie
 * (soin, Tribut, transfert) qui porte la vie au-dessus du maximum courant
 * fait monter ce maximum : la réserve de vie du sorcier s'élargit et le
 * gain est gardé. `pvMax` reste ainsi « la plus haute vie tenue » et l'écart
 * `pvMax - pv` reste la santé manquante.
 *
 * `RPG_PV_PLAFOND` est la soupape de réglage : `null` = aucune limite (la
 * réserve grossit sans borne), un nombre = la vie ne peut jamais dépasser
 * ce plafond (40, 50… pour re-barrer le jeu sans toucher au moteur). */
export const RPG_PV_JOUEUR = 25;
export const RPG_PV_SORCIER_BASE = 25;
export const RPG_PV_SORCIER_PAR_PUISSANCE = 0;
export const RPG_PV_PLAFOND = null;
export const RPG_MAIN_DEPART = 3;
/**
 * Esquive : 8 % par source imprimée ou accordée (carte, arme, Site),
 * contre les attaques et capacités hostiles de créatures : leur effet sur
 * elle est annulé, pas diminué. Sans source, aucune chance : c'est la seule
 * façon pour une attaque de rater. Le tirage vient
 * du hasard du duel (`hasardParDuel`), donc une même partie reste reproductible.
 */
// L'Esquive a 8 % de réussite par source ; les sources s'additionnent
// (deux Esquives valent 16 %, voir `recalculerEsquive`).
export const RPG_ESQUIVE_CHANCE = 0.08;
export const RPG_COULEURS = RPG_ELEMENTS;
// Coup critique : 8 % de chances par frappe, et GARANTI contre une créature
// déjà blessée (voir `frappeUneCreatureBlessee`). ×2 pour toutes les cartes,
// sauf Kagutsuchi, qui déclare son ×4.
export const RPG_COUP_CRITIQUE_CHANCE = 0.08;
export const RPG_COUP_CRITIQUE_FOIS = 2;

/**
 * Les six phases d'un tour, dans l'ordre. Le moteur les enregistre dans
 * `duel.phase` ; elles ne verrouillent aucune action (c'est la règle de
 * chaque fonction qui décide), elles disent où l'on en est.
 *
 *  1. `debut`       — début de tour : on dégage, on PIOCHE, les échos tombent ;
 *  2. `principale`  — terrain (un par tour), créatures, magies ;
 *  3. `attaque`     — le joueur actif déclare TOUS ses attaquants ;
 *  4. `blocage`     — le défenseur désigne ses bloqueurs ; les deux camps
 *                     peuvent jouer des sorts de réponse avant les blessures ;
 *  5. `principale2` — après le combat : mêmes gestes qu'en première principale
 *                     (le terrain du tour reste unique) ; les créatures qui ont
 *                     attaqué restent engagées ;
 *  6. `fin`         — « Fin du tour » : l'adversaire peut jouer UN sort de réponse,
 *                     puis les effets « jusqu'à la fin du tour » prennent fin.
 */
export const RPG_PHASES = ['debut', 'principale', 'attaque', 'blocage', 'principale2', 'fin'];
export const RPG_PHASES_LIBELLES = {
  debut: 'Début de tour',
  principale: 'Phase principale',
  attaque: 'Phase d’attaque',
  blocage: 'Phase de blocage',
  principale2: 'Deuxième phase principale',
  fin: 'Fin de tour',
};

const destructionsParDuel = new WeakMap();
// Les renvois en main, dans l'ordre où ils arrivent. Comme le journal des
// destructions, il vit hors de l'état sérialisé : la table s'en sert pour
// reconnaître une créature qui **quitte la table sans mourir**, quelle que
// soit l'action qui l'a renvoyée — une magie, le rebond d'une créature
// (le Sonneur fêlé, le Léviathan) ou une riposte du sorcier.
const renvoisParDuel = new WeakMap();
// Les exils, sur le même principe : la table reconnaît une créature retirée
// de la partie sans la confondre avec une destruction. Le journal reste hors
// de l'état sérialisé et couvre aussi les jetons emportés par cet effet.
const exilsParDuel = new WeakMap();
// Les blessures infligées à une créature par un **effet** — magie, sorcellerie,
// capacité ou arrivée — dans l'ordre où elles tombent. Le combat a son propre
// chemin (simultané) et n'y figure pas : la table y lit la couleur de la
// source pour allumer la roue de feu de la Braise.
const blessuresParDuel = new WeakMap();
// Les transferts de vie du set Ténèbres (Tribut au contact, sorts « pesée ») :
// le camp source reçoit la vie que l'autre perd. Hors de l'état JSON, comme les
// blessures : la table y lit le balancement de la balance des Heures.
const transfertsParDuel = new WeakMap();
// Les Tributs qui ont touché le sorcier au combat : chaque événement nomme la
// créature collectrice. Les sorts « pesée » passent par `transfertVie` sans
// créature source et n'y figurent donc pas. Journal jumeau de celui des
// transferts, hors état JSON : la table y trace le fil de sable qui relie la
// créature à la plaque qui paye (`rpg-tribut-fil`).
const tributsParDuel = new WeakMap();
// Hors de l’état JSON : les sauvegardes restent sérialisables et les tests
// peuvent fournir un générateur déterministe. Une partie restaurée utilise Math.random.
const hasardParDuel = new WeakMap();
// Les groupes de Résonance sont les TYPES imprimés des cartes qui la portent
// (Samouraï, Viking…), plus les éléments pour les rares sources qui en
// dépendent encore. La liste se déduit du catalogue : une carte qui imprime la
// Résonance s'y ajoute d'elle-même, sans table à tenir à la main.
const GROUPES_RESONANCE = [...new Set(
  [...RPG_ELEMENTS, ...RPG_DUEL_CARDS.filter((carte) => carte.resonance).map(cardResonanceGroup)],
)];

/** Les Sites occupent le champ, mais ne sont jamais des créatures de combat. */
function estSite(entiteOuCarte) {
  if (!entiteOuCarte) return false;
  const carte = entiteOuCarte.carteId
    ? duelCardById(entiteOuCarte.carteId)
    : entiteOuCarte;
  return carte?.kind === 'site';
}

/** Un site légendaire éveillé reste un site, mais devient une cible. */
export function rpgSiteEveille(entite) {
  return Boolean(entite?.siteEveille && ficheCapacitesEntite(entite)?.kind === 'site');
}
const siteProtege = (entite) => estSite(entite) && !rpgSiteEveille(entite);

/** Capacités à rangée imprimée jouables en Conquête sans être des sorts
 * transférés : le lanceur y désigne la rangée (celle d'un camp entier). */
const CARTES_RANGEE_CONQUETE = new Set(['archere-viking-du-givre', 'dragon-du-brasier', 'haldor-elu-des-tempetes',
  'hibou-archer-des-ramures', 'chevalier-serpent-des-salines', 'braisier-du-souk']);

/** Fiche de jeu d'une présence : les capacités imprimées/évoluées disparaissent
 * pendant le Silence ; coût, identité, couleurs et statistiques restent lisibles. */
function ficheCapacitesEntite(entite) {
  const carte = duelCardById(entite?.carteId);
  return carte ? rpgCarteEvolution(carte, entite) : null;
}

/** Exception ciblée des démolisseurs : jamais une permission générale de
 * viser les Sites protégés avec les autres sorts ou capacités. */
function estSiteLegendaire(entite) {
  const carte = ficheCapacitesEntite(entite);
  return carte?.kind === 'site' && /site légendaire/i.test(carte.typeLine ?? '');
}

function cibleDestructionSiteLegale(duel, cote, source, campCible, cible, couleur) {
  if (campCible !== autre(cote) || !estSiteLegendaire(cible)
    || rpgEstProtegeeDesSorts(cible, couleur, 'effet-creature')) return false;
  // Hors Conquête, l'effet vise un monument n'importe où sur le plateau.
  return !duel.moba || Boolean(source?.mobaLane && cible?.mobaLane
    && mobaVoieJouable(duel.moba, campCible, cible.mobaLane)
    && mobaPartageVoie(duel.moba, source.mobaLane, cible.mobaLane));
}


export function rpgNombreDestructions(duel) {
  return destructionsParDuel.get(duel)?.length ?? 0;
}

export function rpgDestructionsDepuis(duel, position = 0) {
  return (destructionsParDuel.get(duel) ?? [])
    .slice(Math.max(0, position))
    .map((evenement) => ({ ...evenement, sourceElements: [...evenement.sourceElements] }));
}

/** Les créatures déjà renvoyées en main depuis le début du duel. */
export function rpgRenvoisEnMain(duel) {
  return (renvoisParDuel.get(duel) ?? []).map((evenement) => ({ ...evenement }));
}

/** Les créatures déjà exilées depuis le début du duel. */
export function rpgExils(duel) {
  return (exilsParDuel.get(duel) ?? []).map((evenement) => ({ ...evenement }));
}

// Les prises en cale par Abordage : hors de l'état JSON, comme les renvois et
// les soins. Deux rôles : `prisesEnCaleParDuel` garde l'historique du duel pour
// que la table ne traite jamais une créature kidnappée comme une carte détruite
// (`destruction_hit`), et `prisesAudioParDuel` livre à chaque rendu les prises
// toutes fraîches pour déclencher le cliquetis de chaînes d'abordage (`abordage`).
const prisesEnCaleParDuel = new WeakMap();
const prisesAudioParDuel = new WeakMap();

/** Les créatures déjà prises en cale depuis le début du duel. */
export function rpgPrisesEnCale(duel) {
  return (prisesEnCaleParDuel.get(duel) ?? []).map((evenement) => ({ ...evenement }));
}

/** Les prises en cale survenues depuis le dernier relevé — le journal se vide. */
export function rpgConsommerPrisesEnCale(duel) {
  if (!duel) return [];
  const journal = prisesAudioParDuel.get(duel) ?? [];
  prisesAudioParDuel.delete(duel);
  return journal;
}

// Les arrivées sonores des créatures : des journaux audio hors état JSON, sur
// le modèle des prises en cale. Une créature jouée depuis la main entre dans
// le journal général (`rpgConsommerArriveesCreature`) — c'est là que la page
// lit la voix propre de la carte (`rpgArrivalVoices.js`) — et dans un seul
// journal d'accueil générique : les navires (type imprimé « Navire ») pour
// l'ambiance de quai, les pirates non-navires pour leur accueil alterné, et
// les quatre guerriers du Nord concernés pour la voix naine. Le type Navire
// prime toujours sur le set pirate. Les deux journaux coexistent : c'est la
// page qui tait l'accueil générique quand la carte a sa propre voix — ainsi
// une Barbe-Rousse parle au lieu d'écouter « Ahoy ! ». Ni les jetons, ni les
// réanimations ordinaires, ni les détenues rendues par l'ouverture d'une cale
// ne passent par ces journaux. La renaissance de Tenacité y passe pour rejouer
// la voix de la carte. La page consomme les journaux à chaque rendu.
const arriveesPirateAudioParDuel = new WeakMap();
const arriveesNavireAudioParDuel = new WeakMap();
const arriveesDwarfAudioParDuel = new WeakMap();
// Toutes les entrées en jeu, sans filtre : c'est la page qui décide quelle
// carte a sa propre voix (`rpgArrivalVoices.js`) et quelle carte se contente
// de son accueil générique.
const arriveesCreatureAudioParDuel = new WeakMap();

/** Toutes les entrées en jeu survenues depuis le dernier relevé — le journal se vide. */
export function rpgConsommerArriveesCreature(duel) {
  if (!duel) return [];
  const journal = arriveesCreatureAudioParDuel.get(duel) ?? [];
  arriveesCreatureAudioParDuel.delete(duel);
  return journal;
}

/** Les arrivées de pirates survenues depuis le dernier relevé — le journal se vide. */
export function rpgConsommerArriveesPirate(duel) {
  if (!duel) return [];
  const journal = arriveesPirateAudioParDuel.get(duel) ?? [];
  arriveesPirateAudioParDuel.delete(duel);
  return journal;
}

/** Les arrivées de navires survenues depuis le dernier relevé — le journal se vide. */
export function rpgConsommerArriveesNavire(duel) {
  if (!duel) return [];
  const journal = arriveesNavireAudioParDuel.get(duel) ?? [];
  arriveesNavireAudioParDuel.delete(duel);
  return journal;
}

/** Les arrivées des quatre créatures saluées par la voix naine. */
export function rpgConsommerArriveesDwarf(duel) {
  if (!duel) return [];
  const journal = arriveesDwarfAudioParDuel.get(duel) ?? [];
  arriveesDwarfAudioParDuel.delete(duel);
  return journal;
}

function journaliserArriveeCreature(duel, cote, entite, origine = null, exilEntityId = null) {
  const carte = ficheCapacitesEntite(entite);
  const evenement = { entityId: entite.id, carteId: entite.carteId, cote,
    ...(origine ? { origine } : {}), ...(exilEntityId ? { exilEntityId } : {}) };
  // Le journal général reçoit toute entrée en jeu : la page y lit les voix
  // propres aux cartes (celles qui supplantent l'accueil générique).
  const toutes = arriveesCreatureAudioParDuel.get(duel) ?? [];
  toutes.push({ ...evenement });
  arriveesCreatureAudioParDuel.set(duel, toutes);
  if (cardHasPrintedType(carte, 'Navire')) {
    const journal = arriveesNavireAudioParDuel.get(duel) ?? [];
    journal.push(evenement);
    arriveesNavireAudioParDuel.set(duel, journal);
  } else if (rpgEstCartePirate(carte)) {
    const journal = arriveesPirateAudioParDuel.get(duel) ?? [];
    journal.push(evenement);
    arriveesPirateAudioParDuel.set(duel, journal);
  } else if (rpgDwarfSoundFor(carte, 'arrival')) {
    const journal = arriveesDwarfAudioParDuel.get(duel) ?? [];
    journal.push(evenement);
    arriveesDwarfAudioParDuel.set(duel, journal);
  }
}

function journaliserPriseEnCale(duel, capteur, coteCapteur, victime, coteVictime) {
  const evenement = {
    entityId: victime.id,
    carteId: victime.carteId,
    cote: coteVictime,
    capteurId: capteur.id,
    capteurCarteId: capteur.carteId,
    coteCapteur,
  };
  const historique = prisesEnCaleParDuel.get(duel) ?? [];
  historique.push(evenement);
  prisesEnCaleParDuel.set(duel, historique);
  const frais = prisesAudioParDuel.get(duel) ?? [];
  frais.push({ ...evenement });
  prisesAudioParDuel.set(duel, frais);
}

/** Combien de blessures d'effet le duel a encaissées depuis son début. */
export function rpgNombreBlessures(duel) {
  return blessuresParDuel.get(duel)?.length ?? 0;
}

/** Les blessures parues depuis une position du journal (0 : toutes). */
export function rpgBlessuresDepuis(duel, position = 0) {
  return (blessuresParDuel.get(duel) ?? [])
    .slice(Math.max(0, position))
    .map((evenement) => ({ ...evenement, elements: [...evenement.elements] }));
}

/**
 * La dernière blessure d'une créature : `{ entityId, cote, elements,
 * sourceCarteId, recus, absorbes, pvApres, bouclierApres, mortelle }`.
 * `absorbes` reste dans le contrat du journal mais vaut toujours 0 depuis
 * que la parade ne prévient plus les dégâts (elle ne tombe que devant un
 * sort). `pvApres`/`bouclierApres` disent si l'état actuel de la créature est
 * **encore** celui de cette blessure — la table n'allume donc la roue de feu
 * que pour un coup qui vient de tomber, jamais pour une ancienne brûlure.
 * `sourceCarteId` nomme la carte du coup quand le moteur la connaît (magie,
 * capacité ou arrivée) : l'Éclair du marteau et les 3 dégâts du Maître se
 * reconnaissent ainsi parmi les autres blessures de Neige, et leur foudre
 * commune ne tombe que pour eux.
 */
export function rpgDerniereBlessure(duel, entityId) {
  const journal = blessuresParDuel.get(duel);
  if (!journal?.length) return null;
  for (let i = journal.length - 1; i >= 0; i -= 1) {
    if (journal[i].entityId === entityId) {
      return { ...journal[i], elements: [...journal[i].elements] };
    }
  }
  return null;
}

function journaliserBlessure(duel, cote, entite, blessure) {
  const journal = blessuresParDuel.get(duel) ?? [];
  const evenement = {
    entityId: entite.id,
    cote,
    elements: normaliserCouleurs(blessure.elements),
    // La carte du coup, quand elle est connue : la couleur suffit à la roue
    // de feu, mais la foudre du marteau exige de nommer sa carte.
    sourceCarteId: blessure.sourceCarteId ?? null,
    recus: blessure.recus,
    absorbes: blessure.absorbes,
    pvApres: entite.pv,
    bouclierApres: entite.bouclier ?? 0,
    // `mortelle` : la créature a **quitté la table** sous ce coup. Une
    // Tenacité programmée ne change rien ici : la mort a bien eu lieu.
    mortelle: Boolean(blessure.mortelle),
  };
  journal.push(evenement);
  blessuresParDuel.set(duel, journal);
  // Les impacts de toutes les couleurs traversent le réseau pour le voile rouge.
  if (duel.pvp && !duel.moba && evenement.recus > 0) {
    journaliserAnimationCombat(duel, { type: 'impact-effet-nefaste', entityId: evenement.entityId, cote, recus: evenement.recus });
  }
  // Le journal local est perdu à la sérialisation PvP. Répercuter les
  // blessures de feu, sable et marteau pour la table distante seulement.
  if (duel.pvp && !duel.moba && (evenement.elements.some(e => e === 'braise' || e === 'sable')
    || ['eclair-du-marteau', 'maitre-du-marteau'].includes(evenement.sourceCarteId))) {
    journaliserAnimationCombat(duel, { type: 'blessure-elementaire', ...evenement });
  }
}

function journaliserRenvoiEnMain(duel, cote, entite) {
  const journal = renvoisParDuel.get(duel) ?? [];
  journal.push({ entityId: entite.id, carteId: entite.carteId, cote });
  renvoisParDuel.set(duel, journal);
  // Le journal local ne traverse pas le réseau : conserver aussi un signal
  // visuel sérialisable pour la table PvP du joueur distant.
  journaliserAnimationCombat(duel, { type: 'renvoi-main', entiteId: entite.id });
}

/** Combien de transferts de vie (Tribut, pesée) le duel a vus depuis son début. */
export function rpgNombreTransferts(duel) {
  return transfertsParDuel.get(duel)?.length ?? 0;
}

/**
 * Les transferts de vie parus depuis une position du journal (0 : tous).
 * Chaque événement dit le camp qui **reçoit** la vie (`coteSource`), le
 * montant déplacé et la carte source quand le moteur la connaît (un sort de
 * pesée ; le Tribut au combat n'a pas de carte source).
 */
export function rpgTransfertsDepuis(duel, position = 0) {
  return (transfertsParDuel.get(duel) ?? [])
    .slice(Math.max(0, position))
    .map((evenement) => ({ ...evenement }));
}

function journaliserTransfert(duel, coteSource, montant, sourceCarteId = null) {
  const journal = transfertsParDuel.get(duel) ?? [];
  journal.push({ coteSource, montant, sourceCarteId: sourceCarteId ?? null });
  transfertsParDuel.set(duel, journal);
}

/** Combien de Tributs au contact le duel a vus depuis son début. */
export function rpgNombreTributs(duel) {
  return tributsParDuel.get(duel)?.length ?? 0;
}

/**
 * Les Tributs au contact parus depuis une position du journal (0 : tous).
 * Chaque événement nomme la créature collectrice (`entityId`), son camp et le
 * montant déplacé. Une pesée lancée depuis la main n'y figure jamais : elle
 * n'a pas de créature source et reste lisible via le journal des transferts.
 */
export function rpgTributsDepuis(duel, position = 0) {
  return (tributsParDuel.get(duel) ?? [])
    .slice(Math.max(0, position))
    .map((evenement) => ({ ...evenement }));
}

function journaliserTribut(duel, cote, entiteId, montant) {
  const journal = tributsParDuel.get(duel) ?? [];
  journal.push({ entityId: entiteId, cote, montant });
  tributsParDuel.set(duel, journal);
}

function journaliserExil(duel, cote, entite, sourceCarteId = null, conqueteMoba = false) {
  const journal = exilsParDuel.get(duel) ?? [];
  journal.push({
    entityId: entite.id,
    carteId: entite.carteId,
    cote,
    sourceCarteId: sourceCarteId ?? null,
    ...(conqueteMoba ? { conqueteMoba: true } : {}),
  });
  exilsParDuel.set(duel, journal);
  if (duel.pvp && !duel.moba && !conqueteMoba) {
    journaliserAnimationCombat(duel, { type: 'exil', entiteId: entite.id, cote });
  }
}

function journaliserDestruction(duel, entite, sourceElements = []) {
  const journal = destructionsParDuel.get(duel) ?? [];
  journal.push({
    entityId: entite.id,
    sourceElements: normaliserCouleurs(sourceElements),
  });
  destructionsParDuel.set(duel, journal);
}

const ELEMENT_LABELS = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres', nature: 'Nature' };
const normaliserCouleurs = (couleurs) => [...new Set((Array.isArray(couleurs) ? couleurs.flat(Infinity) : [couleurs]).filter(Boolean))];
// Libellé des couleurs d'une protection : « Braise », ou « l'Eau et la Neige »
// quand `contre` est une liste (la Lionne du midi ardent).
const labelCouleursProtection = (contre) => normaliserCouleurs(contre)
  .map((couleur) => ELEMENT_LABELS[couleur] ?? couleur).join(' et ');
const manaVide = () => ({ braise: 0, eau: 0, sable: 0, neige: 0, tenebres: 0 });
// Tolère une réserve déclarée sans toutes les couleurs (objets de test,
// paquets classiques) : une clé absente compte pour zéro, jamais NaN.
const totalMana = (camp) => RPG_COULEURS.reduce((somme, c) => somme + (Number(camp.mana[c]) || 0), 0);

/** Identité fixée au lancement du mode sans terrains ; une pioche ne change
 * jamais les couleurs proposées. Nature reste réservée aux decks IA du sorcier. */
function couleursManaEssai(deck, couleurs, { autoriserNatureIA = false } = {}) {
  // Nature reste hors de l'identité des decks joueurs. Elle n'est admise que
  // pour un paquet entièrement IA-only côté sorcier, comme ceux de la Sylve.
  const deckIAOnly = autoriserNatureIA && deck.length > 0
    && deck.every((id) => cardById(id)?.aiOnly === true);
  const couleursAdmissibles = deckIAOnly ? [...RPG_COULEURS, 'nature'] : RPG_COULEURS;
  const liste = couleurs ?? [...new Set(deck.flatMap((id) => cardColors(id)))];
  if (!Array.isArray(liste) || liste.length < 1 || liste.length > 2
    || liste.length !== new Set(liste).size || liste.some((couleur) => !couleursAdmissibles.includes(couleur))) {
    throw new Error('Un duel sans terrains exige une identité de 1 à 2 couleurs.');
  }
  const valides = [...liste];
  if (deck.some((id) => terrainById(id) || RPG_MANA_ESSAI_CARTES_EXCLUES.includes(id)
    || !cardById(id) || cardColors(id).some((couleur) => !valides.includes(couleur)))) {
    throw new Error('Un duel sans terrains ne peut contenir ni terrain, ni effet lié aux terrains, ni carte hors identité.');
  }
  return valides;
}

// La réserve sert au paiement ; la liste garde l'ordre des orbes gagnées,
// pour que chaque nouveau mana allume la prochaine place sans recolorer les précédentes.
const etatManaEssai = (couleurs) => ({ manaMax: manaVide(), manaSources: [], couleurs, manaChoixEnAttente: false, fatigue: 0 });

/** PV d'un sorcier adverse : 25, quelle que soit sa puissance d'étage. */
export const rpgSorcierPv = (puissance = 0) =>
  RPG_PV_SORCIER_BASE + RPG_PV_SORCIER_PAR_PUISSANCE * Math.max(0, puissance);

/**
 * Les **atouts** d'un sorcier d'étage — le « pacte » de l'étage.
 *
 * Un étage peut déclarer `atouts: { pv, mana, main, bouclier }` : des PV de
 * départ supplémentaires, des sources de mana permanentes offertes, des cartes
 * en main de plus au premier tour, et un bouclier initial. Tout est **affiché
 * sur la fiche d'étage** — aucun atout caché — et **borné** : même une faute de
 * frappe dans les données ne peut pas produire un duel absurde. Les valeurs
 * absentes ou illisibles valent zéro.
 *
 * `mana` est un vestige des règles à terrains : le Sablier se joue aujourd'hui
 * sans mana (`rpgPeutPayer` ne regarde que le prix en PV), donc un atout mana
 * ne change rien au duel. Il reste accepté pour les sauvegardes et les fiches
 * anciennes, mais la pression des Tours n'en accorde plus
 * (`rpgDifficulteTours.js`).
 */
export const RPG_ATOUTS_MAX = Object.freeze({ pv: 20, mana: 3, main: 3, bouclier: 10 });

export function rpgAtoutsSorcier(atouts = null) {
  const borne = (valeur, cle) => {
    const nombre = Math.floor(Number(valeur));
    if (!Number.isFinite(nombre) || nombre <= 0) return 0;
    return Math.min(nombre, RPG_ATOUTS_MAX[cle]);
  };
  return {
    pv: borne(atouts?.pv, 'pv'),
    mana: borne(atouts?.mana, 'mana'),
    main: borne(atouts?.main, 'main'),
    bouclier: borne(atouts?.bouclier, 'bouclier'),
  };
}

/** Les atouts valent-ils quelque chose ? (pour l'affichage et les tests) */
export function rpgAtoutsActifs(atouts = null) {
  const normalises = rpgAtoutsSorcier(atouts);
  return Object.values(normalises).some((valeur) => valeur > 0);
}

/** Mélange de Fisher-Yates ; le même tirage sert à l'ouverture et au mulligan. */
function melangerDeck(deck, rng = Math.random) {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/**
 * Change le générateur d'un duel déjà créé — les tests forcent ainsi une
 * esquive réussie ou manquée sans dépendre du hasard.
 */
export function rpgReglerHasard(duel, rng = Math.random) {
  hasardParDuel.set(duel, typeof rng === 'function' ? rng : Math.random);
  return duel;
}

/** Ce que gagne une créature qui se défend. */
export const RPG_DEFENSE_BONUS = 2;

/**
 * Nouveau duel : tables vides, 0 sable, puis chaque camp pioche 3 cartes.
 * `decks` : listes d'identifiants de cartes (créatures pour l'instant).
 * `sorcierIA` : profil de l'IA ({ niveau, style }) — voir rpgAI.js. Chaque
 * sorcier du mode Histoire peut porter le sien.
 */
export function rpgNouveauDuel({ structuresEvolutives: structuresAuDepart = false, joueurStructure = null, sorcierStructure = null, sorcierEtageId = null, joueurDeck = [], sorcierDeck = [], joueurReserveAscension = undefined, sorcierReserveAscension = undefined, sorcierPuissance = 0, sorcierIA = null, rng = Math.random, modeMana = null, joueurCouleurs = null, sorcierCouleurs = null, pvp = false, sorcierAtouts = null, sorcierBoss = null, lignes = false, etal = false, regle = null } = {}) {
  const essaiMana = modeMana === RPG_MODE_MANA_ESSAI;
  const identiteJoueur = essaiMana ? couleursManaEssai(joueurDeck, joueurCouleurs) : null;
  const identiteSorcier = essaiMana
    ? couleursManaEssai(sorcierDeck, sorcierCouleurs, { autoriserNatureIA: !pvp })
    : null;
  const atouts = pvp ? rpgAtoutsSorcier(null) : rpgAtoutsSorcier(sorcierAtouts);
  const duel = {
    ...(essaiMana ? { modeMana: RPG_MODE_MANA_ESSAI, manaEssaiDemarre: false } : {}),
    // Les deux lignes du champ (`rpgLignes.js`) : huit cases, front et fond.
    // Le drapeau vient de la fabrique — la page le demande, une partie
    // sauvegardée le retrouve, et l'arbitre en ligne le pose aussi.
    ...(essaiMana && lignes ? { lignes: true } : {}),
    // L'étal (`rpgEtal.js`) : même principe, un drapeau posé à la création.
    ...(essaiMana && etal ? { etal: true } : {}),
    // Les Structures évolutives (`rpgStructuresNiveaux.js`) : même principe.
    ...(essaiMana && structuresAuDepart ? { structuresEvolutives: true } : {}),
    ...(pvp ? { pvp: true } : {}),
    // La règle de la Tour de la semaine (`rpgReglesSemaine.js`), pour les deux camps.
    ...(!pvp && regleSemaineParId(regle) ? { regle } : {}),
    tour: 'joueur',
    numeroTour: 1,
    premierTour: true,
    joueur: { or: 0, toursRevenuOr: 1, pv: RPG_PV_JOUEUR, pvMax: RPG_PV_JOUEUR, degatsRecus: 0, mana: manaVide(), ...(essaiMana ? etatManaEssai(identiteJoueur) : {}), bouclier: 0, terrainPose: false, deck: melangerDeck(joueurDeck.filter((id) => !estCarteAscension(id)), rng), reserveAscension: reserveAscensionInitiale(joueurReserveAscension), main: [], creatures: [], terrains: [], cimetiere: [], retoursProgrammes: [], bonusTemporaires: [], degatsEchos: [] },
    sorcier: {
      or: 0, toursRevenuOr: 0,
      pv: rpgSorcierPv(sorcierPuissance) + atouts.pv,
      pvMax: rpgSorcierPv(sorcierPuissance) + atouts.pv,
      degatsRecus: 0,
      puissance: sorcierPuissance,
      ia: sorcierIA,
      // Les atouts restent sur l'état du sorcier : l'interface les affiche, et
      // une partie sauvegardée ne peut pas « perdre » son pacte en route.
      ...(atouts.pv || atouts.mana || atouts.main || atouts.bouclier ? { atouts } : {}),
      mana: manaVide(),
      ...(essaiMana ? etatManaEssai(identiteSorcier) : {}),
      bouclier: atouts.bouclier,
      terrainPose: false,
      deck: melangerDeck(sorcierDeck.filter((id) => !estCarteAscension(id)), rng),
      reserveAscension: reserveAscensionInitiale(sorcierReserveAscension),
      main: [],
      creatures: [],
      terrains: [],
      cimetiere: [],
      retoursProgrammes: [],
      bonusTemporaires: [],
      degatsEchos: [],
    },
    fenetreReponse: false,
    // Phase du tour en cours (voir RPG_PHASES) et fenêtre de « fin de tour » :
    // { cote } = le camp dont le tour se termine ; l'AUTRE camp peut y jouer
    // un sort de réponse avant que le tour ne se ferme pour de bon.
    phase: 'principale',
    // UNE SEULE PHASE D'ATTAQUE PAR TOUR : le camp qui a déclaré son combat est
    // noté ici ('joueur' ou 'sorcier'). Une seconde déclaration du même camp est
    // refusée avant que le tour ne passe (`rpgFinDeTour` remet le champ à null) ;
    // un refus de déclaration, lui, ne consomme rien.
    attaqueJouee: null,
    finDeTour: null,
    // Carte annoncée par le sorcier, pas encore résolue : le joueur peut répondre ou laisser passer.
    annonce: null,
    // Effet ciblé d'une créature payé ou désigné, mais pas encore résolu :
    // le contrôleur de la cible peut jouer une réponse ou passer.
    effetCreatureEnAttente: null,
    // Défausse en attente (ex. Jörmungandr côté joueur) : { cote, restant, sourceCarteId }
    defausseEnAttente: null,
    // Récompense d'un Site qui attend le choix de sa créature alliée.
    siteEnAttente: null,
    // Mulligan : chaque camp a droit à UN échange, avant le premier tour.
    // Avec l'étal il n'y en a pas : la fin de la fabrique le consigne comme fait.
    mulliganFait: { joueur: false, sorcier: false },
    log: [],
    combatFeed: [],
    gainsOr: 0,
    animationsOr: [],
  };
  // Le boss d'un dernier étage attend hors du paquet : l'IA seule peut le payer.
  if (!pvp && estBossTour(sorcierBoss)) duel.sorcier.reserveBoss = [sorcierBoss];
  hasardParDuel.set(duel, rng);
  const regleActive = regleDuDuel(duel);
  for (const camp of [duel.joueur, duel.sorcier]) {
    camp.pv += regleActive.pv ?? 0;
    camp.pvMax += regleActive.pv ?? 0;
    camp.or += regleActive.or ?? 0;
    if (regleActive.etal && etalActif(duel)) camp.etalNiveau = regleActive.etal;
  }
  if (regleActive.id) duel.log.push(`Règle de la semaine, ${regleActive.nom} : ${regleActive.texte}`);
  if (structuresEvolutives(duel)) {
    for (const [cote, deck, choix, couleurs] of [['joueur', joueurDeck, joueurStructure, joueurCouleurs], ['sorcier', sorcierDeck, sorcierStructure, sorcierCouleurs]]) {
      const natureIA = cote === 'sorcier' && !pvp && RPG_TOUR_SAUVAGE_TOURS.some(tour => tour.etages.some(etage => etage.id === sorcierEtageId));
      const structureId = natureIA ? RPG_STRUCTURE_NATURE.id : rpgStructureDuDeck(deck, choix, couleurs);
      duel[cote].structure = creerEntiteCreature(duelCardById(structureId), duel);
      Object.assign(duel[cote].structure, { emplacement: null, ready: true, niveauStructure: regleActive.structure ?? 1 });
      // Une Structure n'est jamais une carte du paquet.
      duel[cote].deck = duel[cote].deck.filter((id) => !duelCardById(id)?.structure);
    }
  }
  // Le premier tour reçoit son revenu.
  crediterRevenuDebutTour(duel);
  crediterProductionSites(duel);
  // Même pioche de départ dans tous les modes (classique, sans terrains,
  // MOBA et PvP). Les éventuels atouts du sorcier s'ajoutent ensuite.
  // L'étal, lui, se remplit avec les cartes de son premier niveau de coûts.
  if (etalActif(duel)) for (const cote of ['joueur', 'sorcier']) remplirEtal(duel, cote, rpgTailleEtal(duel, cote));
  const mainDepart = etalActif(duel) ? 0 : essaiMana ? RPG_MANA_ESSAI_MAIN_DEPART : RPG_MAIN_DEPART;
  for (let i = 0; i < mainDepart; i += 1) {
    rpgPiocher(duel, 'joueur');
    rpgPiocher(duel, 'sorcier');
  }
  // Le pacte de l'étage : cartes de départ supplémentaires côté sorcier, puis
  // sources de mana permanentes offertes. Une source offerte compte dans le
  // plafond de dix, exactement comme celles de la rampe.
  const mainAtout = etalActif(duel) ? 0 : atouts.main;
  for (let i = 0; i < mainAtout; i += 1) rpgPiocher(duel, 'sorcier');
  if (atouts.pv) duel.log.push(`Le pacte de l’étage accorde ${atouts.pv} PV au sorcier.`);
  if (atouts.bouclier) duel.log.push(`Le pacte de l’étage pose un bouclier de ${atouts.bouclier} sur le sorcier.`);
  // Témoin de la main de départ : le mulligan n'est légal que tant qu'elle est
  // intacte (et il la conserve, puisque l'on pioche autant qu'on écarte).
  duel.mainDepart = { joueur: duel.joueur.main.length, sorcier: duel.sorcier.main.length };
  // Le premier joueur ne pioche pas de quatrième carte au tour 1. Son premier
  // mana (même en mono) n'arrive qu'après les mulligans des deux camps.
  // L'étal remplace le mulligan : la partie commence tout de suite.
  if (etalActif(duel)) {
    duel.mulliganFait = { joueur: true, sorcier: true };
    rpgDemarrerManaEssai(duel);
  }

  return duel;
}

/** Fin des deux mulligans : ouvre le premier tour du mode sans terrains. */
export function rpgDemarrerManaEssai(duel) {
  if (duel?.modeMana !== RPG_MODE_MANA_ESSAI || duel.manaEssaiDemarre) return { ok: false, raison: 'mode' };
  if (!duel.mulliganFait?.joueur || !duel.mulliganFait?.sorcier) return { ok: false, raison: 'mulligan' };
  duel.manaEssaiDemarre = true;
  duel.joueur.manaChoixEnAttente = false;
  duel.sorcier.manaChoixEnAttente = false;
  return { ok: true };
}

/** Compatibilité des anciennes parties et intentions sérialisées. */
export function rpgChoisirCouleurMana() {
  return { ok: false, raison: 'sans-mana' };
}

// Événements de présentation uniquement : hors de l'état sauvegardé du duel.
const presentations = new WeakMap();
function presenter(duel, evenement) {
  const file = presentations.get(duel) ?? [];
  file.push(evenement);
  presentations.set(duel, file);
}
export function rpgConsommerPresentations(duel) {
  const file = presentations.get(duel) ?? [];
  presentations.delete(duel);
  return file;
}

// Une recherche MOBA ajoute une carte choisie du paquet à la main sans être
// une pioche ordinaire. L'événement reste privé et hors de l'état sauvegardé.
export function rpgPresenterRechercheMoba(duel, cote, carteId) {
  presenter(duel, { type: 'recherche', cote, carteId });
}

// Les soins, eux aussi hors de l'état sauvegardé : chaque gain de vie RÉEL —
// donc jamais nul — y laisse `{ cote, entityId, montant }`, `entityId` nul
// quand c'est le sorcier lui-même qui regagne des PV. La page en tire l'éclat
// vert et le son du soin, quelle que soit la source : magie, arrivée,
// destruction, arme, Tribut ou transfert. Le journal observe sans jamais rien
// décider : aucune règle ne le lit.
const soinsParDuel = new WeakMap();
function journaliserSoin(duel, cote, montant, entityId = null) {
  if (!(montant > 0)) return;
  const journal = soinsParDuel.get(duel) ?? [];
  journal.push({ cote, entityId, montant });
  soinsParDuel.set(duel, journal);
}
/** Les gains de vie survenus depuis le dernier relevé — le journal se vide. */
export function rpgConsommerSoins(duel) {
  if (!duel) return [];
  const journal = soinsParDuel.get(duel) ?? [];
  soinsParDuel.delete(duel);
  return journal;
}

/**
 * Un gain de vie sur le sorcier (soin, Tribut, transfert) : la vie monte
 * TOUJOURS de la totalité du montant — 25 n'est plus un plafond — et le
 * maximum suit : la réserve gagnée au-delà de la vie la plus haute jamais
 * tenue est conservée (`pvMax` = la plus haute vie tenue, `pvMax - pv` = la
 * santé manquante). `RPG_PV_PLAFOND`, s'il est réglé, borne la réserve.
 * Renvoie le gain réellement appliqué (zéro si rien n'a été donné).
 */
export function rpgGagnerVie(duel, cote, montant) {
  const camp = duel?.[cote];
  if (!camp) return 0;
  const n = Math.max(0, Number(montant) || 0);
  if (!n) return 0;
  const avant = camp.pv;
  camp.pv += n;
  const plafond = RPG_PV_PLAFOND ?? Infinity;
  const max = Math.min(plafond, Math.max(camp.pvMax ?? camp.pv, camp.pv));
  camp.pvMax = max;
  if (camp.pv > max) camp.pv = max;   // la soupape de plafond rogne l'excédent
  const gagne = camp.pv - avant;
  journaliserSoin(duel, cote, gagne);
  return gagne;
}
// Creature healing (Vol de vie and death triggers) belongs to the source's
// MOBA lane, not the unused wizard HP. The feed is outside serialized state.
const piochesRetourExilMoba = new WeakMap();
export function rpgConsommerPiochesRetourExilMoba(duel) {
  const events = piochesRetourExilMoba.get(duel) ?? [];
  piochesRetourExilMoba.delete(duel);
  return events;
}
const soinsCreatureMoba = new WeakMap();
export function rpgConsommerSoinsCreatureMoba(duel) {
  const events = soinsCreatureMoba.get(duel) ?? [];
  soinsCreatureMoba.delete(duel);
  return events;
}
// Lane damage from internal creature triggers (death and Contre-attaque) is
// not returned by the spell/combat caller. Keep a per-duel adapter feed.
const degatsCapaciteMoba = new WeakMap();
export function rpgConsommerDegatsCapaciteMoba(duel) {
  const events = degatsCapaciteMoba.get(duel) ?? [];
  degatsCapaciteMoba.delete(duel);
  return events;
}
function journaliserDegatsCapaciteMoba(duel, event) {
  const events = degatsCapaciteMoba.get(duel) ?? [];
  if (event.voies) events.push(...event.voies.map((voie) => ({ ...event, ...voie, voies: undefined })));
  else events.push(event);
  degatsCapaciteMoba.set(duel, events);
}
function gagnerVieDepuisCreature(duel, cote, creature, montant) {
  if (!duel.moba) return rpgGagnerVie(duel, cote, montant);
  const events = soinsCreatureMoba.get(duel) ?? [];
  let total = 0;
  for (const laneId of mobaVoiesCombat(duel.moba, creature?.mobaLane)) {
    const soin = mobaSoigner(duel.moba, cote, laneId, montant);
    if (!soin.ok || !(soin.healing > 0)) continue;
    total += soin.healing;
    events.push({ side: cote, laneId, healing: soin.healing, attackerId: creature.id, volDeVie: true });
  }
  soinsCreatureMoba.set(duel, events);
  return total;
}

function presenterEffet(duel, cote, carteId) {
  // `duelCardById` rend l'entrée de duel, qui n'a pas de champ `kind` : le test
  // portait donc toujours à faux et **aucune** carte n'a jamais montré son
  // « EFFET ACTIVÉ » depuis que la table existe. C'est le catalogue complet
  // (`cardById`) qui porte le type imprimé.
  if (['creature', 'hero'].includes(cardById(carteId)?.kind)) {
    presenter(duel, { type: 'effet', cote, carteId });
  }
}

/** Pioche 1 carte du deck vers la main ; null si le deck est vide. */
export function rpgPiocher(duel, cote) {
  const camp = duel[cote];
  if (!camp.deck.length) return null;
  const carte = camp.deck.pop();
  camp.main.push(carte);
  presenter(duel, { type: 'pioche', cote, carteId: carte });
  return carte;
}

/** Tire une carte du paquet pour l'étal, selon son niveau. */
function tirerCarteEtal(duel, cote) {
  const camp = duel[cote];
  const index = rpgTirerIndexEtal(camp.deck, rpgNiveauEtal(camp), hasardParDuel.get(duel) ?? Math.random);
  if (index < 0) return null;
  const [carteId] = camp.deck.splice(index, 1);
  camp.main.push(carteId);
  presenter(duel, { type: 'pioche', cote, carteId });
  return carteId;
}

/** Remplit l'étal jusqu'à `taille`. Les cartes `sortantes` retournent sous le
 * paquet : elles ne reviennent en vente que si lui n'a plus rien aux coûts du
 * niveau. Sans carte à ces coûts, les places restent vides. */
function remplirEtal(duel, cote, taille, sortantes = []) {
  const { main, deck } = duel[cote];
  while (main.length < taille && tirerCarteEtal(duel, cote));
  // `rpgPiocher` dépile la fin du tableau : le dessous du paquet est au début.
  deck.unshift(...sortantes);
  while (main.length < taille && tirerCarteEtal(duel, cote));
}

/**
 * Pioche une carte d'un type imprimé donné, choisie uniformément au hasard
 * parmi les exemplaires encore dans le deck. Ce n'est pas une pioche du
 * dessus suivie d'un tri : s'il ne reste aucune carte du type demandé, rien
 * ne rejoint la main. Le reste du deck garde son ordre. Pour les armes, les
 * armes-sorts comme le Sabre maudit sont incluses, sans changer leur timing.
 */
function piocherCarteDeType(duel, cote, type, typeCarte = null, typePresentation = 'pioche') {
  const camp = duel?.[cote];
  if (!camp?.deck?.length || !type) return null;
  const candidates = [];
  camp.deck.forEach((carteId, index) => {
    if (equipementRetire(carteId)) return;
    const fiche = typeCarte ? cardById(carteId) : null;
    if (typeCarte === 'arme' ? carteEstArme(fiche)
      : typeCarte ? fiche?.kind === typeCarte : cardHasPrintedType(carteId, type)) candidates.push(index);
  });
  if (!candidates.length) return null;
  const rng = hasardParDuel.get(duel) ?? Math.random;
  const choix = Math.min(
    candidates.length - 1,
    Math.max(0, Math.floor(rng() * candidates.length)),
  );
  const [carte] = camp.deck.splice(candidates[choix], 1);
  camp.main.push(carte);
  presenter(duel, { type: typePresentation, cote, carteId: carte });
  return carte;
}

/**
 * Défausse une carte de la main vers le cimetière (suite à un effet
 * `pioche-defausse` comme Jörmungandr). Accepte un indice dans `main` ou un
 * identifiant de carte ; à défaut, choisit la carte la moins utile.
 */
export function rpgDefausserCarte(duel, cote = 'joueur', indexOuCarteId = null) {
  const camp = duel?.[cote];
  if (!camp || !camp.main.length) {
    if (duel?.defausseEnAttente?.cote === cote) duel.defausseEnAttente = null;
    return { ok: false, raison: 'main-vide' };
  }
  let index = -1;
  if (typeof indexOuCarteId === 'number' && Number.isInteger(indexOuCarteId)) {
    if (indexOuCarteId >= 0 && indexOuCarteId < camp.main.length) index = indexOuCarteId;
    else return { ok: false, raison: 'hors-main' };
  } else if (typeof indexOuCarteId === 'string') {
    index = camp.main.indexOf(indexOuCarteId);
    if (index < 0) return { ok: false, raison: 'pas-en-main' };
  } else {
    index = choisirDefausseIA(duel, cote);
  }
  if (index < 0 || index >= camp.main.length) return { ok: false, raison: 'hors-main' };
  const [carteId] = camp.main.splice(index, 1);
  camp.cimetiere.push(carteId);
  presenter(duel, { type: 'defausse', cote, carteId });
  const nom = cardById(carteId)?.name ?? carteId;
  duel.log.push(`${cote === 'joueur' ? 'Vous défaussez' : 'Le sorcier défausse'} ${nom}.`);
  if (duel.defausseEnAttente?.cote === cote) {
    duel.defausseEnAttente.restant = Math.max(0, (duel.defausseEnAttente.restant ?? 1) - 1);
    if (duel.defausseEnAttente.restant <= 0 || !camp.main.length) {
      duel.defausseEnAttente = null;
    }
  }
  return { ok: true, carteId };
}

/**
 * Ouvre la fenêtre de défausse d'un camp — ou la PROLONGE si elle est déjà
 * ouverte. Les effets d'une même fenêtre se CUMULENT : deux Butins qui
 * touchent le sorcier, un Butin et le Masque du guetteur, deux « Nom effacé »…
 * chaque déclencheur ajoute ses défausses aux précédentes au lieu d'écraser
 * l'attente (`restant` perdait alors les demandes antérieures — deux Butins
 * ne faisaient défausser qu'une seule carte). `motif` ('effet', 'fin-de-tour')
 * habille l'écran de défausse ; omis, l'attente garde la forme historique
 * `{ cote, restant, sourceCarteId }`.
 */
function ouvrirDefausseEnAttente(duel, cote, restant, sourceCarteId = null, motif = null) {
  const n = Math.max(0, Math.floor(Number(restant) || 0));
  const camp = duel?.[cote];
  if (!n || !camp?.main.length) return duel?.defausseEnAttente ?? null;
  const attente = duel.defausseEnAttente;
  if (attente?.cote === cote && attente.restant > 0) {
    // Même fenêtre : le total demandé ne dépasse jamais les cartes en main.
    attente.restant = Math.min(attente.restant + n, camp.main.length);
    return attente;
  }
  duel.defausseEnAttente = motif
    ? { cote, restant: Math.min(n, camp.main.length), sourceCarteId, motif }
    : { cote, restant: Math.min(n, camp.main.length), sourceCarteId };
  return duel.defausseEnAttente;
}

/** Au-delà de six cartes en fin de tour, l’excédent est défaussé. */
export function rpgExcesMainFinDeTour(duel, cote) {
  const camp = duel?.[cote];
  if (!camp) return 0;
  return Math.max(0, camp.main.length - RPG_MANA_ESSAI_MAIN_MAX);
}

/**
 * Ouvre la défausse de fin de tour du mode sans terrains : le camp désigné
 * doit se séparer de son excédent de main (voir `rpgDefausserCarte`, qui
 * referme l'attente carte après carte). L'interface du joueur s'en sert pour
 * laisser CHOSIR les cartes défaussées avant que le tour ne se ferme ;
 * `rpgFinDeTour`, lui, défausse d'office (choix de l'IA) ce qui resterait.
 *
 * @returns {number} le nombre de cartes à défausser (0 = rien à ouvrir)
 */
export function rpgPreparerDefausseFinDeTour(duel, cote) {
  const exces = rpgExcesMainFinDeTour(duel, cote);
  if (!exces) return 0;
  if (duel.defausseEnAttente?.cote === cote && duel.defausseEnAttente.restant > 0) {
    return duel.defausseEnAttente.restant;
  }
  duel.defausseEnAttente = { cote, restant: exces, sourceCarteId: null, motif: 'fin-de-tour' };
  duel.log.push(`${cote === 'joueur' ? 'Vous avez' : 'Le sorcier a'} ${duel[cote].main.length} cartes en main : ${exces} carte${exces > 1 ? 's' : ''} à défausser pour redescendre à ${RPG_MANA_ESSAI_MAIN_MAX}.`);
  return exces;
}

/** Le mulligan est ouvert tant que la partie n'a pas commencé : table vide et
 *  main encore égale à celle du départ. Un seul échange par camp. */
export function rpgPeutMulligan(duel, cote = 'joueur') {
  if (!duel || duel.mulliganFait?.[cote]) return false;
  if (duel.manaEssaiDemarre || duel.annonce) return false;
  if (!duel.pvp && duel.tour !== 'joueur') return false;
  if (!duel[cote].main.length) return false;
  if (duel[cote].main.length !== (duel.mainDepart?.[cote] ?? 0)) return false;
  return ['joueur', 'sorcier'].every((camp) => !nombreCorps(duel, duel[camp])
    && !duel[camp].terrains.length
    && !duel[camp].terrainPose
    && !duel[camp].cimetiere.length);
}

/**
 * Échange de la main de départ : les cartes désignées (indices dans `main`)
 * repartent dans le paquet, qui est battu, puis le camp pioche autant de
 * cartes qu'il en a écartées — jamais plus qu'il n'en reste.
 * Aucun camp n'est pénalisé en nombre de cartes : c'est un choix, pas un prix.
 */
export function rpgMulligan(duel, cote, index = [], rng = Math.random) {
  const camp = duel[cote];
  if (!camp || !rpgPeutMulligan(duel, cote)) return { ok: false, ecartees: [], piochees: [] };
  // Un index, jamais un nom : dans une main de cinq exemplaires identiques,
  // « changer un Désert » ne veut rien dire — « changer celui de la case 2 » oui.
  const versIndex = (valeur) => (typeof valeur === 'number' || typeof valeur === 'string' ? Number(valeur) : Number.NaN);
  const valides = [...new Set(index.map(versIndex)
    .filter((valeur) => Number.isInteger(valeur) && valeur >= 0 && valeur < camp.main.length))]
    .sort((a, b) => a - b);
  // Rien de choisi, rien de désigné : « je garde » ne déplace ni main ni paquet,
  // et ne perturbe aucun tirage — le droit est simplement consommé.
  if (!valides.length) {
    duel.mulliganFait[cote] = true;
    duel.log.push(cote === 'joueur' ? 'Vous gardez votre main de départ.' : 'Le sorcier garde sa main de départ.');
    return { ok: true, ecartees: [], piochees: [] };
  }
  const ecartees = valides.map((valeur) => camp.main[valeur]);
  // Retirer du plus grand vers le plus petit : les indices restants restent justes.
  for (let i = valides.length - 1; i >= 0; i -= 1) camp.main.splice(valides[i], 1);
  camp.deck = melangerDeck([...camp.deck, ...ecartees], rng);
  const piochees = [];
  for (let i = 0; i < ecartees.length; i += 1) {
    const carte = rpgPiocher(duel, cote);
    if (!carte) break;
    piochees.push(carte);
  }
  duel.mulliganFait[cote] = true;
  const nom = (carteId) => cardById(carteId)?.name ?? carteId;
  const fois = `${piochees.length} carte${piochees.length > 1 ? 's' : ''}`;
  if (duel.pvp) {
    duel.log.push(ecartees.length
      ? `${cote === 'joueur' ? 'Vous échangez' : 'Le sorcier échange'} ${fois}.`
      : (cote === 'joueur' ? 'Vous gardez votre main de départ.' : 'Le sorcier garde sa main de départ.'));
  } else {
    duel.log.push(ecartees.length
      ? (cote === 'joueur'
        ? `Vous écartez ${ecartees.map(nom).join(', ')} et piochez ${fois}.`
        : `Le sorcier écarte ${ecartees.map(nom).join(', ')} et pioche ${fois}.`)
      : (cote === 'joueur' ? 'Vous gardez votre main de départ.' : 'Le sorcier garde sa main de départ.'));
  }
  return { ok: true, ecartees, piochees };
}

/** Le sorcier mulligane au même moment, avec sa propre lecture de la main. */
export function rpgMulliganSorcier(duel, rng = Math.random) {
  return rpgMulligan(duel, 'sorcier', choisirMulliganIA(duel, 'sorcier'), rng);
}

/** L'or est conservé entre les tours. Les coûts d'activation sans carte
 * restent distincts : seuls les objets de carte ont un type imprimé. */
const coutOr = (carte) => (carte?.id || carte?.kind) && carte.kind !== 'terrain' ? Math.max(0, Math.floor(Number(carte.cost) || 0)) : 0;
export function rpgPeutPayer(camp, carte, { ignorerPrixPv = false } = {}) {
  return Boolean(camp && carte && (camp.or ?? 0) >= coutOr(carte)
    && (ignorerPrixPv || !(carte.prixPv > 0) || camp.pv > carte.prixPv));
}
function gagnerOr(duel, cote, montant, raison, origine = null, cause = 'effet') {
  if (!duel?.[cote] || !(montant > 0)) return;
  duel[cote].or = Math.max(0, Number(duel[cote].or) || 0) + montant;
  duel.gainsOr = (duel.gainsOr ?? 0) + 1;
  duel.animationsOr = [...(duel.animationsOr ?? []), { id: duel.gainsOr, cote, montant, cause,
    origine: origine ?? origineGainOr(duel, cote) }].slice(-96);
  duel.log.push(`${cote === 'joueur' ? 'Vous gagnez' : 'Le sorcier gagne'} ${montant} pièce${montant > 1 ? 's' : ''} d’or${raison ? ` (${raison})` : ''}.`);
}
/** Un seul versement au coffre, au début du tour uniquement, le même que le
 * plateau soit vide ou non. La transition sérialisable n'exécute cette étape qu'une fois, même si un choix suspend la suite. */
function crediterRevenuDebutTour(duel) {
  const montant = rpgRevenuDebutTourOr(duel, duel.tour);
  const camp = duel[duel.tour];
  // Un gardien de Tour met de côté une part de ce revenu pour son boss (`rpgBossIA.js`).
  if (bossEnReserve(duel, duel.tour)) {
    camp.epargneBoss = epargneDuTour(duel, duel.tour, montant + rpgOrDuNiveau(rpgNiveauStructure(camp.structure), camp.structure));
  }
  gagnerOr(duel, duel.tour, montant, 'début du tour', null, 'tour');
}
/** L'or des Sites éveillés et des Structures du camp qui commence son tour. */
function crediterProductionSites(duel) {
  const { creatures, structure } = duel[duel.tour];
  for (const site of structure ? [...creatures, structure] : creatures) {
    const config = duelCardById(site.carteId)?.site;
    if (!site.siteEveille || site.pv <= 0 || !config?.orParTour) continue;
    const revenu = rpgProchainRevenuSiteOr(site);
    site.toursProductionOr = (site.toursProductionOr ?? 0) + 1;
    if (revenu) gagnerOr(duel, duel.tour, revenu, site.name, origineGainOr(duel, duel.tour, site));
  }
}
/** Une carte contrée rend à son propriétaire la moitié de son coût imprimé
 * en or, arrondie à l’inférieur. Ni les PV ni les sacrifices ne sont rendus.
 * Commun aux annonces de duel et aux cartes déjà payées en Conquête. */
function rembourserCarteContree(duel, cote, carte) {
  gagnerOr(duel, cote, Math.floor(coutOr(carte) / 2), `carte contrée : ${carte.name}`);
}
/** Une carte renvoyée du champ de bataille en main rembourse son propriétaire, sur son
 * coût imprimé (ni bonus d'équipement ni prix payé). Les Ascensions vont dans
 * leur réserve, pas en main ; les jetons ne sont jamais remboursables. */
function renvoyerCarteAvecRemboursement(duel, cote, carteId) {
  const destination = ajouterCarteEnMainOuReserve(duel[cote], carteId);
  const carte = cardById(carteId);
  if (destination === 'main' && !carte?.jeton) {
    const montant = Math.floor(coutOr(carte) / 2);
    gagnerOr(duel, cote, montant, `retour en main de ${carte?.name ?? carteId}`);
  }
  return destination;
}
function payer(duel, cote, carte, options = null) {
  const camp = duel[cote];
  const or = coutOr(carte);
  if (or) camp.or = Math.max(0, (Number(camp.or) || 0) - or);
  if ((carte.prixPv ?? 0) > 0) {
    if (duel.moba && typeof options?.payerPrixPv === 'function') options.payerPrixPv(carte.prixPv);
    else camp.pv = Math.max(1, camp.pv - carte.prixPv);
    rpgNoterPrixPv(duel, cote, carte.prixPv);
    duel.log.push(`${cote === 'joueur' ? 'Vous payez' : 'Le sorcier paie'} ${carte.prixPv} PV${duel.moba && options?.payerPrixPv ? ' de voie' : ''} pour ${carte.name ?? 'la carte'}.`);
  }
}

/** Pose UN terrain par tour, comme à Magic. */
export function rpgPoserTerrain(duel, cote, carteId) {
  if (duel.modeMana === RPG_MODE_MANA_ESSAI) return { ok: false, raison: 'sans-terrains' };
  const camp = duel[cote];
  const carte = terrainById(carteId);
  if (!carte) return { ok: false, raison: 'inconnue' };
  if (!camp.main.includes(carteId)) return { ok: false, raison: 'pas-en-main' };
  if (camp.terrainPose) return { ok: false, raison: 'deja-pose' };
  camp.main.splice(camp.main.indexOf(carteId), 1);
  camp.terrains.push({ id: `${carteId}-${camp.terrains.length}-${Math.floor(Math.random() * 1e6)}`, carteId, tapped: false });
  camp.terrainPose = true;
  duel.log.push(`${cote === 'joueur' ? 'Vous posez' : 'Le sorcier pose'} le terrain ${carte.name}.`);
  return { ok: true };
}

/** Engager un terrain dégagé : les terrains flexibles acceptent une couleur
 *  choisie, les terrains de base gardent leur production habituelle. */
export function rpgEngagerTerrain() {
  return { ok: false, raison: 'sans-mana' };
}

/**
 * Une créature peut-elle être engagée pour produire du mana (Tiziri) ?
 * Le marqueur de fiche `manaEngagement: { couleur, amount }` ouvre la
 * capacité ; elle ne s'active qu'au tour de son contrôleur, sur une créature
 * dégagée (ni attaquante, ni déjà engagée) et non gelée. L'engagement suit
 * les mêmes règles qu'une attaque : la créature ne pourra ni attaquer ni
 * bloquer avant son dégagement, au début du prochain tour de son camp.
 */
export function rpgPeutEngagerPourMana() { return false; }

export function rpgEngagerPourMana() { return { ok: false, raison: 'sans-mana' }; }

export const rpgMana = (camp) => ({ ...camp.mana, total: totalMana(camp) });

/** Coût d'un effet activé sous la forme d'une « pseudo-carte » que `payer`
 *  sait acquitter : tout le mana demandé doit venir de la couleur dédiée. */
function coutActivation(activation) {
  const cout = Math.max(0, Math.floor(Number(activation?.cout) || 0));
  const couleur = activation?.couleur;
  return {
    cost: cout,
    colorCost: couleur && RPG_COULEURS.includes(couleur) ? { [couleur]: cout } : {},
    element: couleur ?? null,
    prixPv: Math.max(0, Number(activation?.prixPv) || 0),
  };
}

function timingFaille(duel) {
  return ['principale', 'principale2'].includes(duel.phase) && !duel.fin?.gagnant && !duel.fin?.nul
    && !duel.moba?.winner && !duel.combatDeclare && !duel.fenetreReponse && !duel.finDeTour
    && !duel.effetCreatureEnAttente && !duel.arriveeEnAttente && !duel.annonce
    && !duel.siteEnAttente && !duel.destructionsEnAttente?.length && !duel.defausseEnAttente;
}

/** Exception de carte : les déplacements ordinaires restent interdits.
 * Les cibles sérialisables « faille:index » empruntent le protocole d'activation
 * existant (réponse, flash, PvP) sans ajouter d'intention de mouvement. */
export function rpgEmplacementsFaille(duel, cote, entiteId) {
  const source = duel?.[cote]?.creatures.find(e => e.id === entiteId && e.pv > 0);
  if (!source || rpgCarteEvolution(ficheCapacitesEntite(source), source)?.activation?.effet?.type !== 'teleportation-frappe') return [];
  if (duel.moba) return duel.moba.lanes.filter(l => mobaVoieJouable(duel.moba, cote, l.id))
    .flatMap(l => l.slots[cote].flatMap((id, slot) => id === null ? [({ left: 0, center: 2, right: 3 })[l.id] + slot] : []));
  return Array.from({ length: champMax(duel) }, (_, i) => i).filter(i =>
    (!lignesActives(duel) || caseChoisissable(ficheCapacitesEntite(source), i))
    && !(lignesActives(duel) ? occupationDeCase(duel, cote, i)?.occupant : rpgEmplacementsChamp(duel[cote], champMax(duel))[i]));
}

/** La première présence fait écran, même protégée ou infiltrée : jamais de
 * saut vers la rangée suivante ni vers le sorcier / les PV de voie. */
export function rpgPremiereCibleFaille(duel, cote, emplacement) {
  const adv = autre(cote);
  return duel[adv].creatures.filter(e => (e.pv > 0 || estSite(e)) && Number.isInteger(e.emplacement)
    && (duel.moba ? e.emplacement === emplacement
      && duel.moba.lanes.some(l => mobaVoieJouable(duel.moba, adv, l.id) && l.slots[adv].includes(e.id))
      : (e.emplacement % RPG_LIGNES_CASES === emplacement % RPG_LIGNES_CASES)))
    .sort((a, b) => a.emplacement - b.emplacement)[0] ?? null;
}

function resoudreFailleSpatiale(duel, cote, source, cibleId) {
  const index = typeof cibleId === 'string' && /^faille:\d+$/u.test(cibleId) ? Number(cibleId.slice(7)) : -1;
  if (!source || estEtourdie(source) || !rpgEmplacementsFaille(duel, cote, source.id).includes(index)) {
    duel.log.push('Entaille spatio-temporelle : la source ou la destination n’est plus disponible.');
    return { ok: true, dissipe: true };
  }
  const origine = source.emplacement;
  if (duel.moba) {
    const lane = duel.moba.lanes.find(l => index >= ({ left: 0, center: 2, right: 3 })[l.id]
      && index < ({ left: 0, center: 2, right: 3 })[l.id] + l.slots[cote].length);
    const slot = index - ({ left: 0, center: 2, right: 3 })[lane.id];
    mobaRetirer(duel.moba, cote, source.id);
    // Seule cette capacité réaffecte la voie d'une présence existante.
    duel.moba.assignments = duel.moba.assignments.filter(a => a.entityId !== source.id);
    mobaPlacer(duel.moba, cote, lane.id, slot, source.id);
    source.mobaLane = mobaVoieCombat(duel.moba, cote, lane.id);
  }
  source.emplacement = index;
  source.caseChoisie = true;
  source.campPose = cote;
  rafraichirAuras(duel);
  const cible = rpgPremiereCibleFaille(duel, cote, index);
  journaliserAnimationCombat(duel, { type: 'faille-spatiale', cote, entiteId: source.id,
    origine, destination: index, cibleId: cible?.id ?? null, cibleEmplacement: cible?.emplacement ?? null,
    carteId: source.carteId });
  duel.log.push(`${source.name} se téléporte sur la case ${index + 1} et fend l’espace-temps.`);
  if (cible) {
    const adv = autre(cote), carte = ficheCapacitesEntite(source);
    const elements = cardColors(carte);
    const site = estSite(cible);
    // On cible la case ; sa première présence reste l'obstacle, même si elle
    // ne peut pas être affectée par une activation. Pas de recherche derrière.
    if (rpgCibleActivationVisible(cible) && (site || !rpgEstProtegee(cible, elements))
      && !rpgEstProtegeeDesSorts(cible, elements, 'effet-creature')
      && !paradeZoneBloque(duel, cible, 'effet-creature', adv, cote, elements)) {
      // Avant l'éveil, le 0 imprimé n'est pas une réserve de PV. L'Entaille
      // atteint la solidité future du monument sans réveiller ses effets.
      if (site && !cible.siteEveille && !cible.faillePvInitialises) {
        cible.pv = cible.pvMax = cible.def = ficheCapacitesEntite(cible)?.site?.pv ?? 10;
        cible.faillePvInitialises = true;
      }
      const dernierEtat = { ...cible };
      rpgBlesserCreature(duel, adv, cible.id, Math.max(0, source.atk), carte.element, elements,
        'effet-creature', carte.id, { cote, id: source.id }, cote, null, { failleSpatiale: true });
      riposterSurEffet(duel, cote, { cible: 'creature' }, cible.id, source.id, 'effet-creature', dernierEtat);
    }
  }
  if (duel.moba) for (const camp of ['joueur', 'sorcier']) {
    for (const lane of duel.moba.lanes) for (const id of [...lane.slots[camp]]) {
      if (id && !duel[camp].creatures.some(e => e.id === id)) mobaRetirer(duel.moba, camp, id);
    }
  }
  rafraichirAuras(duel); rpgActionsEtat(duel);
  return { ok: true, cibleId, frappeId: cible?.id ?? null };
}

/** La capacité activée d'une créature en jeu : un sort confié à la créature,
 *  qui se joue à son tour — puis se recharge pendant trois tours de son camp. */
export function rpgPeutActiverCapacite(duel, cote, entiteId) {
  const entite = duel[cote].creatures.find((candidate) => candidate.id === entiteId);
  const activation = entite ? rpgCarteEvolution(ficheCapacitesEntite(entite), entite)?.activation : null;
  if (activation?.niveauMinimum > rpgNiveauEvolution(ficheCapacitesEntite(entite), entite)) return false;
  if (rpgEstSilencie(entite) || estEtourdie(entite) || !activation || activation.effet?.type === 'contresort' || activation.reponseAttaque || duel.tour !== cote) return false;
  // Ces familles nécessitent encore un adaptateur Conquête : ne jamais
  // débiter le sorcier ni appliquer la géométrie classique aux voies.
  // Les sorts transférés disposent de leurs choix de zone/prix dans l’adaptateur.
  if (duel.moba && !activation.transfertSort && (activation.prixPv > 0 || (zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie) && !CARTES_RANGEE_CONQUETE.has(entite.carteId)) || (['renfort-choisi', 'renfort-ascension', 'reanimation'].includes(activation.effet?.type) && !['djinn-des-cendres-vengeresses', 'veilleuse-des-citernes', 'ifrit-al-ahmar', 'dragon-des-sables', 'sahir-des-braises'].includes(entite.carteId)))) return false;
  // Une nouvelle présence attend le prochain tour, sauf avec Rapidité.
  if (rpgActivationAttendProchainTour(entite)) return false;
  if (duel.premierTour && duel.tour === cote) return false;
  // L'attaque et l'effet sont le même geste : la créature qui a déjà frappé
  // n'active rien. Sans ce garde, le bouton ⚡ restait allumé sur elle alors
  // que le moteur refusait l'effet (`deja-attaquee`) — un clic pour rien, et
  // l'IA proposait un coup qu'elle ne pouvait pas jouer.
  if (entite.attaquee) return false;
  if (activation.effet?.type === 'teleportation-frappe' && (!timingFaille(duel) || !rpgEmplacementsFaille(duel, cote, entiteId).length)) return false;
  if (activation.effet?.type === 'jetons') {
    const effet = activation.effet;
    const modele = jetonById(effet.jeton);
    if (!modele) return false;
    let places = Infinity;
    if (duel.moba) {
      const voies = duel.moba.lanes.filter(voie => mobaVoieJouable(duel.moba, cote, voie.id)
        && (effet.prioriteGaucheDroite || voie.id === entite.mobaLane
          || mobaPartageVoie(duel.moba, voie.id, entite.mobaLane)));
      places = voies.reduce((total, voie) => total + voie.slots[cote].filter(id => id === null).length, 0);
    } else if (duel.modeMana === RPG_MODE_MANA_ESSAI) {
      places = casesLibresPour(duel[cote], modele, champMax(duel)).length;
    }
    const nombre = effet.remplirChamp
      ? Math.max(0, champMax(duel) - nombreCorps(duel, duel[cote]))
      : Math.max(0, Math.floor(Number(effet.nombre) || 1));
    if (Math.min(places, nombre) < 1) return false;
  }
  // Une activation consommée se recharge au début des trois prochains tours
  // de son camp ; les marqueurs historiques sont migrés par le helper.
  if (rpgActivationRechargeRestante(entite) > 0) return false;
  if (activation.effet?.type === 'degats' && activation.cible !== 'aucune' && !activation.effet?.choixDegats && !rpgCiblesActivationLegales(duel, cote, entiteId)?.length) return false;
  if (entite.carteId === 'sonneur-fele' && !rpgCiblesActivationLegales(duel, cote, entiteId)?.length) return false;
  if (activation.effet?.type === 'exil' && !rpgCiblesActivationLegales(duel, cote, entiteId)?.length) return false;
  if (activation.effet?.type === 'destruction-arme' && !rpgCiblesActivationLegales(duel, cote, entiteId)?.length) return false;
  if (activation.effet?.type === 'destruction-site-legendaire' && !rpgCiblesActivationLegales(duel, cote, entiteId)?.length) return false;
  if (activation.effet?.type === 'equiper-cimetiere' && (!duel[cote].cimetiere.some((id) => !equipementRetire(id) && carteEstArme(cardById(id))) || !rpgCiblesActivationLegales(duel, cote, entiteId)?.length)) return false;
  if (activation.effet?.type === 'etourdissement' && activation.cible !== 'aucune' && !rpgCiblesActivationLegales(duel, cote, entiteId)?.length) return false;
  if (activation.effet?.type === 'combat' && ((activation.effet.sourceCible === 'creature-amie' && !rpgChampionsActivationLegales(duel, cote, entiteId).length) || !rpgCiblesActivationLegales(duel, cote, entiteId)?.length)) return false;
  if (activation.effet?.type === 'reanimation' && (!candidatsReanimation(duel, cote, activation.effet).length || !emplacementRenfort(duel, cote))) return false;
  if (activation.effet?.type === 'renfort-ascension' && (!planRenfortAscension(duel[cote], activation.effet).length || !emplacementRenfort(duel, cote))) return false;
  if (activation.effet?.type === 'renfort-choisi' && activation.effet.automatique && !candidatsRenfortChoisi(duel[cote], activation.effet).some(c => (!duel.moba || CARTES_COMBAT_AUDITEES.has(c.id)) && emplacementRenfort(duel, cote, entite.mobaLane, cardById(c.id)))) return false;
  if (duel.moba && activation.transfertSort && activation.prixPv > 0
    && !mobaVoiesCombat(duel.moba, entite.mobaLane).some(id => mobaVoie(duel.moba, id)?.hp[cote] > activation.prixPv)) return false;
  return rpgPeutPayer(duel[cote], coutActivation(activation), { ignorerPrixPv: Boolean(duel.moba && activation.transfertSort) });
}

/** Une cible adverse unique ignore la portée héritée, sauf règle de portée
 * explicitement inscrite sur la capacité : zone, zone d'attaque, mêlée ou
 * colonne. Les contraintes de cible (Distance, coût, protection) et le champion
 * requis par un combat restent vérifiés séparément. */
export function rpgActivationCibleUnique(activation) {
  const effet = activation?.effet ?? {};
  return ['creature', 'creature-adverse'].includes(activation?.cible)
    && !['toutes-creatures', 'toutes-autres', 'toutes-alliees', 'creatures-adverses', 'site-legendaire'].includes(effet.cible)
    && effet.type !== 'destruction-site-legendaire'
    && !zoneFormeCarte(activation?.zoneCarteId ?? activation?.sortAssocie)
    && !effet.zoneAttaqueSource
    && !effet.zoneAttaque
    && !effet.porteeMelee
    && !effet.colonneSource
    && !effet.choixDegats
    && !(Number(effet.nombre) > 1)
    && !(Number(effet.degatsAdjacents) > 0);
}

/**
 * Les cibles légales de l'effet activé d'une créature — la même liste pour le
 * surlignage de la page, le refus du moteur et le choix de l'IA. Renvoie
 * `null` quand l'effet ne désigne personne (`cible: 'aucune'` : le camp, les
 * deux sorciers, la main), sinon les identifiants des créatures visables.
 *
 * Une cible est écartée quand l'effet ne peut pas l'atteindre : protection
 * contre la couleur de l'effet, seuil de coût (`coutMax`/`coutMin` de
 * l'Effacement des faibles), site indestructible pour ce qui détruit ou
 * exile, créature sans arme pour ce qui brise les armes. Une cible adverse
 * unique ignore la portée héritée, mais conserve toute restriction géométrique
 * explicitement portée par sa capacité (zone, mêlée ou colonne).
 */
export function rpgCiblesActivationLegales(duel, cote, entiteId, { plusieursCibles = false } = {}) {
  const entite = duel?.[cote]?.creatures.find((candidate) => candidate.id === entiteId);
  const carte = entite ? rpgCarteEvolution(ficheCapacitesEntite(entite), entite) : null;
  const activation = carte?.activation;
  if (ficheCapacitesEntite(entite)?.activation?.niveauMinimum > rpgNiveauEvolution(carte, entite)) return [];
  if (!activation || activation.cible === 'aucune') return null;
  if (activation.effet?.type === 'teleportation-frappe') return rpgEmplacementsFaille(duel, cote, entiteId).map(i => `faille:${i}`);
  if (activation.niveauMinimum > rpgNiveauEvolution(carte, entite)) return [];
  const couleur = activation.couleur ?? carte.element;
  const effet = activation.effet ?? {};
  const camps = ['creature-amie', 'creature-amie-ou-sorcier'].includes(activation.cible) ? [cote]
    : activation.effet?.type === 'combat' && activation.effet.sourceCible === 'creature-amie' ? [autre(cote)] : ['joueur', 'sorcier'];
  const cibles = [];
  for (const camp of camps) {
    if ((activation.cible === 'creature-adverse' || ['lame-de-mer', 'courant-de-retour'].includes(activation.sortAssocie)
      || activation.effet?.choixDegats || activation.effet?.adversaireSeulement) && camp === cote) continue;
    for (const candidate of duel[camp].creatures) {
      if (!rpgCibleActivationVisible(candidate) || (effet.exclutSoi && candidate.id === entiteId)) continue;
      if (effet.type === 'destruction-site-legendaire') {
        if (cibleDestructionSiteLegale(duel, cote, entite, camp, candidate, couleur)) cibles.push(candidate.id);
        continue;
      }
      if (!cibleActivationRespecteRestrictions(candidate, effet)) continue;
      const cibleUniqueAdverse = rpgActivationCibleUnique(activation) && camp === autre(cote);
      if (effet.colonneSource && !cibleUniqueAdverse && !rpgDansColonneSource(duel, entite, cote, candidate, camp)) continue;
      if (effet.etourdissement && estSite(candidate)) continue;
      if ((effet.type === 'degats' || effet.zoneAttaque || effet.porteeMelee)
        && !plusieursCibles && !cibleUniqueAdverse && !(activation.transfertSort && effet.choixDegats)
        && !cibleDegatsActivationAccessible(duel, cote, entite, camp, candidate, effet)) continue;
      if (rpgEstProtegee(candidate, couleur) || rpgEstProtegeeDesSorts(candidate, couleur, 'effet-creature')) continue;
      if (!cibleRespecteCoutMax({ effet }, candidate)) continue;
      if (siteProtege(candidate) && (effet.choixDegats || ['destruction-cible', 'exil', 'retour-main', 'renvoi-main', 'debuff'].includes(effet.type))) continue;
      if (effet.type === 'destruction-arme' && !armesPortees(candidate).length) continue;
      if (effet.type === 'equiper-cimetiere' && candidate.mur) continue;
      cibles.push(candidate.id);
    }
  }
  return cibles;
}

/** Champions alliés admissibles au combat activé, source comprise. */
export function rpgChampionsActivationLegales(duel, cote, entiteId) {
  const entite = duel?.[cote]?.creatures.find((candidate) => candidate.id === entiteId);
  const carte = entite && ficheCapacitesEntite(entite);
  const activation = carte?.activation;
  if (activation?.effet?.type !== 'combat' || activation.effet.sourceCible !== 'creature-amie') return [];
  return duel[cote].creatures.filter((candidate) => rpgCibleActivationVisible(candidate) && !estEtourdie(candidate) && !rpgEstProtegee(candidate, activation.couleur ?? carte.element))
    .map((candidate) => candidate.id);
}

/** Réserve l'effet ciblé jusqu'au choix « répondre ou passer » du défenseur.
 * Une fenêtre inutile (aucune carte jouable) ne ralentit pas la partie. */
function attendreEffetCreature(duel, cote, carteId, entiteId, cibleId, type, zone = null, championId = null, cibleSecondaireId = null, choix = {}) {
  const cibleAdverse = duel[autre(cote)].creatures.some((entite) => entite.id === cibleId);
  if (duel.effetCreatureEnAttente || (!cibleAdverse && !['activation', 'arrivee', 'destruction'].includes(type))) return false;
  duel.effetCreatureEnAttente = { cote, carteId, entiteId, cibleId, type, ...(zone ? { zone } : {}), ...(championId ? { championId } : {}), ...(cibleSecondaireId ? { cibleSecondaireId } : {}), ...choix };
  const ancienneFenetre = duel.fenetreReponse;
  duel.fenetreReponse = true;
  if (!(cibleAdverse ? rpgPeutRepondre(duel, autre(cote)) : rpgEffetsReponseDisponibles(duel, autre(cote)).length)) {
    duel.effetCreatureEnAttente = null;
    duel.fenetreReponse = ancienneFenetre;
    return false;
  }
  duel.log.push(`${cardById(carteId)?.name ?? 'Une créature'} annonce un effet : réponse ou passage avant sa résolution.`);
  return true;
}

/** Active la capacité : le mana part d'abord — même si Boualem la contre —
 *  puis elle inflige ses blessures à la créature choisie, alliée ou adverse
 *  (« une créature au choix »). Les blessures ne sont ni une attaque ni une
 *  magie : Esquive n'y fait rien. */
export function rpgActiverCapacite(duel, cote, entiteId, cibleId, { attendreReponse = false, zone = null, armeCarteId = null, championId = null, cibleSecondaireId = null, optionsMobaValide = false, voieSoin = null, differerResolution = false } = {}) {
  if (duel?.activationFlashEnAttente) return { ok: false, raison: 'flash-en-cours' };
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  const camp = duel[cote];
  const entite = camp.creatures.find((candidate) => candidate.id === entiteId);
  const activation = entite ? rpgCarteEvolution(ficheCapacitesEntite(entite), entite)?.activation : null;
  if (estEtourdie(entite)) return { ok: false, raison: 'etourdie' };
  if (activation?.niveauMinimum > rpgNiveauEvolution(ficheCapacitesEntite(entite), entite)) return { ok: false, raison: 'niveau-insuffisant' };
  if (!entite || !activation || activation.effet?.type === 'contresort' || activation.reponseAttaque) return { ok: false, raison: 'capacite' };
  if (duel.moba && activation.effet?.soinAllies && !optionsMobaValide) return { ok: false, raison: 'adaptateur-voie' };
  if (duel.moba && activation.effet?.ouSorcier && !optionsMobaValide) return { ok: false, raison: 'adaptateur-voie' };
  if (duel.moba && (activation.effet?.choixDegats || entite.carteId === 'sonneur-fele') && !optionsMobaValide) return { ok: false, raison: 'adaptateur-voie' };
  if (duel.moba && ((activation.effet?.type === 'degats' && activation.cible !== 'aucune') || entite.carteId === 'scalde-des-runes') && !optionsMobaValide) return { ok: false, raison: 'adaptateur-voie' };
  if (duel.moba && !activation.transfertSort && activation.prixPv > 0) return { ok: false, raison: 'prix-voie-non-pris-en-charge' };
  if (duel.moba && !activation.transfertSort && zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie) && !CARTES_RANGEE_CONQUETE.has(entite.carteId)) return { ok: false, raison: 'zone-voie-non-pris-en-charge' };
  if (duel.moba && ['combat', 'equiper-cimetiere', 'destruction-site-legendaire'].includes(activation.effet?.type) && !optionsMobaValide) return { ok: false, raison: 'adaptateur-voie' };
  if (duel.moba && !activation.transfertSort && ['renfort-choisi', 'renfort-ascension', 'reanimation'].includes(activation.effet?.type) && !['djinn-des-cendres-vengeresses', 'veilleuse-des-citernes', 'ifrit-al-ahmar', 'dragon-des-sables', 'sahir-des-braises'].includes(entite.carteId)) return { ok: false, raison: 'renfort-voie-non-pris-en-charge' };
  if (duel.tour !== cote) return { ok: false, raison: 'tour' };
  if (rpgActivationRechargeRestante(entite) > 0) return { ok: false, raison: 'deja-activee' };
  if (entite.attaquee) return { ok: false, raison: 'deja-attaquee' };
  if (duel.premierTour && duel.tour === cote) return { ok: false, raison: 'premier-tour' };
  if (rpgActivationAttendProchainTour(entite)) return { ok: false, raison: 'arrivee-ce-tour' };
  const formeZone = duel.moba ? null : zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie);
  const campImpose = campDeZoneImpose(activation.effet, cote);
  const zoneRangeeMoba = duel.moba && CARTES_RANGEE_CONQUETE.has(entite.carteId);
  if (zoneRangeeMoba && (!optionsMobaValide || !zonesSortMoba('rangee', cote, campImpose).some(z => JSON.stringify(z) === JSON.stringify(zone)))) return { ok: false, raison: 'zone' };
  const formeTransfereeMoba = duel.moba && activation.transfertSort && zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie);
  if (formeTransfereeMoba && (!optionsMobaValide || !zonesSortMoba(formeTransfereeMoba, cote).some(z => JSON.stringify(z) === JSON.stringify(zone))
    || (activation.sortAssocie === 'embuscade' && zone.camp === cote))) return { ok: false, raison: 'zone' };
  if (!formeTransfereeMoba && !zoneRangeeMoba && zone !== null && (!formeZone || !zoneValide(zone) || zone.forme !== formeZone
    || (activation.zoneCarteId && campImpose && zone.camp !== campImpose))) return { ok: false, raison: 'zone' };
  const zoneChoisie = formeTransfereeMoba || zoneRangeeMoba ? zone : formeZone ? (zone ?? meilleureZone(duel, cote, formeZone, (candidate, camp) => {
    const effet = activation.effet;
    if (estSite(candidate) || rpgEstProtegee(candidate, activation.couleur ?? ficheCapacitesEntite(entite).element)
      || (effet?.exclutType && cardHasPrintedType(candidate.carteId, effet.exclutType))) return 0;
    if (effet?.type === 'soin-creatures') return candidate.brulure ? 0 : Math.min(effet.amount, Math.max(0, (candidate.pvMax ?? candidate.def) - candidate.pv));
    let poids = Math.min(Number(effet?.amount) || 1, Math.max(0, Number(candidate.pv ?? candidate.def) || 0));
    if (effet?.type === 'retour-main') poids = Math.max(1, rpgCoutEntite(candidate));
    if (effet?.type === 'destruction-coutmax') poids = rpgCoutEntite(candidate) <= effet.coutMax ? Math.max(2, rpgCoutEntite(candidate)) : (effet.gel && !candidate.gelToursRestants ? 1 : 0);
    return camp === cote ? ((effet?.cible === 'toutes-autres' || effet?.inclutAllies) ? -poids : 0) : poids;
  }, campImpose)) : null;
  const sansCible = ['aucune', 'emplacement-vide'].includes(activation.cible);
  const cibleSorcier = activation.cible === 'creature-amie-ou-sorcier' && cibleId === 'sorcier';
  if (cibleSorcier && duel.moba && (!voieSoin || !mobaVoiesCombat(duel.moba, entite.mobaLane).includes(voieSoin) || !mobaVoieJouable(duel.moba, cote, voieSoin))) return { ok: false, raison: 'cible' };
  const cibleCamp = (sansCible || cibleSorcier) ? null : ['joueur', 'sorcier'].find((possedant) => duel[possedant].creatures
    .some((candidate) => candidate.id === cibleId)) ?? null;
  if (!sansCible && !cibleSorcier && ['creature-amie', 'creature-amie-ou-sorcier'].includes(activation.cible) && cibleCamp !== cote) return { ok: false, raison: 'cible' };
  const cible = (!sansCible && cibleCamp)
    ? duel[cibleCamp].creatures.find((candidate) => candidate.id === cibleId)
    : null;
  if (!sansCible && !cibleSorcier && !cible) return { ok: false, raison: 'cible' };
  const carte = ficheCapacitesEntite(entite);
  const couleur = activation.couleur ?? carte.element;
  if (!sansCible && !cibleSorcier && activation.effet?.type !== 'destruction-site-legendaire' && rpgEstProtegee(cible, couleur)) return { ok: false, raison: 'protection' };
  // Le reste de la légalité se lit à la même enseigne que le surlignage de la
  // page : seuil de coût, site indestructible, arme à briser.
  if (!sansCible && !cibleSorcier && !rpgCiblesActivationLegales(duel, cote, entiteId, { plusieursCibles: Boolean(cibleSecondaireId) })?.includes(cibleId)) {
    return { ok: false, raison: 'cible' };
  }
  if (cibleSecondaireId && (!activation.effet?.choixDegats || cibleSecondaireId === cibleId
    || !rpgCiblesActivationLegales(duel, cote, entiteId, { plusieursCibles: true })?.includes(cibleSecondaireId))) return { ok: false, raison: 'cible' };
  if (activation.effet?.type === 'combat' && activation.effet.sourceCible === 'creature-amie' && !rpgChampionsActivationLegales(duel, cote, entiteId).includes(championId)) return { ok: false, raison: 'champion' };
  if (activation.effet?.type === 'equiper-cimetiere' && (!camp.cimetiere.includes(armeCarteId) || equipementRetire(armeCarteId) || !carteEstArme(cardById(armeCarteId)))) return { ok: false, raison: 'arme-cimetiere' };
  if (activation.effet?.type === 'reanimation' && (!candidatsReanimation(duel, cote, activation.effet).length || !emplacementRenfort(duel, cote))) return { ok: false, raison: 'cible' };
  if (activation.effet?.type === 'renfort-ascension' && (!planRenfortAscension(camp, activation.effet).length || !emplacementRenfort(duel, cote))) return { ok: false, raison: 'cible' };
  if (activation.effet?.type === 'renfort-choisi' && activation.effet.automatique && !candidatsRenfortChoisi(camp, activation.effet).some(c => (!duel.moba || CARTES_COMBAT_AUDITEES.has(c.id)) && emplacementRenfort(duel, cote, entite.mobaLane, cardById(c.id)))) return { ok: false, raison: 'cible' };
  if (activation.effet?.type === 'teleportation-frappe' && !timingFaille(duel)) return { ok: false, raison: 'timing' };
  if (activation.effet?.type === 'teleportation-frappe'
    && !rpgCiblesActivationLegales(duel, cote, entiteId)?.includes(cibleId)) return { ok: false, raison: 'emplacement' };
  const cout = coutActivation(activation);
  const prixVoie = duel.moba && activation.transfertSort && activation.prixPv > 0;
  const voiePrix = duel.moba ? voieSoin ?? mobaVoiesCombat(duel.moba, entite.mobaLane)[0] : null;
  if (prixVoie && (!optionsMobaValide || !mobaVoiesCombat(duel.moba, entite.mobaLane).includes(voiePrix)
    || !(mobaVoie(duel.moba, voiePrix)?.hp[cote] > activation.prixPv))) return { ok: false, raison: 'prix-pv' };
  if (!rpgPeutPayer(camp, cout, { ignorerPrixPv: Boolean(prixVoie) })) return { ok: false, raison: 'prix-pv' };
  payer(duel, cote, cout, prixVoie ? { payerPrixPv: montant => mobaPayerPrix(duel.moba, cote, voiePrix, montant) } : null);
  rpgConsommerInfiltration(entite);
  // La recharge commence dès l'annonce, même si une réponse retire la cible
  // ou contre l'effet. Une nouvelle présence en jeu reçoit un nouvel état.
  rpgMarquerActivationUtilisee(entite);
  entite.aActiveEffetCeTour = true;
  entite.ready = false;
  journaliserFlashCarte(duel, cote, entite.id, carte.id, 'activation');
  const sourceActivation = { id: entite.id, carteId: entite.carteId, atk: entite.atk, emplacement: Number.isInteger(entite.emplacement) ? entite.emplacement : camp.creatures.indexOf(entite), campPose: entite.campPose, niveauEvolution: entite.niveauEvolution, distance: entite.distance, coupRapide: entite.coupRapide, mobaLane: entite.mobaLane };
  const attente = { cote, carteId: carte.id, entiteId, cibleId, zone: zoneChoisie, armeCarteId, championId, cibleSecondaireId, voieSoin, attendreReponse, sourceActivation };
  if (differerResolution) {
    duel.activationFlashEnAttente = attente;
    return { ok: true, activationDifferee: true, cibleId };
  }
  return continuerActivationPayee(duel, attente);
}

/** Reprend une annonce payée après son flash, une seule fois. */
export function rpgReprendreActivationApresFlash(duel) {
  const attente = duel?.activationFlashEnAttente;
  if (!attente) return { ok: false, raison: 'aucune-activation' };
  duel.activationFlashEnAttente = null;
  return continuerActivationPayee(duel, attente);
}

function continuerActivationPayee(duel, attente) {
  const { cote, carteId, entiteId, cibleId, zone, armeCarteId, championId, cibleSecondaireId, voieSoin, attendreReponse, sourceActivation } = attente;
  const solo = !duel.pvp && !duel.moba;
  const reponseIA = solo && cote === 'joueur';
  if ((duel.pvp || attendreReponse || reponseIA)
    && attendreEffetCreature(duel, cote, carteId, entiteId, cibleId, 'activation', zone, championId, cibleSecondaireId, { armeCarteId, voieSoin, sourceActivation })) {
    if (solo) {
      const defenseur = autre(cote);
      const repondante = choisirSourceContreIA(duel, defenseur);
      if (repondante) return rpgActiverEffetReponse(duel, defenseur, repondante.id, { reprendre: false });
      duel.effetCreatureEnAttente = null;
      duel.fenetreReponse = false;
    } else return { ok: true, effetEnAttente: true, cibleId };
  }
  return resoudreActivationPayee(duel, cote, carteId, entiteId, cibleId, zone, armeCarteId, championId, cibleSecondaireId, null, voieSoin, sourceActivation);
}


/** Résout une capacité déjà payée ; retirer sa source pendant la réponse ne
 * contre pas l'effet, mais retirer sa cible le dissipe. */
/** Les signatures chiffrées suivent la résolution réelle : une cible protégée
 * ou un malus plafonné ne reçoit jamais les valeurs simplement imprimées. */
function resoudreActivationPayee(duel, cote, carteId, entiteId, ...choix) {
  const effet = rpgCarteEvolution(duelCardById(carteId), duel[cote].creatures.find(e => e.id === entiteId))?.activation?.effet;
  const suivreStats = ['buff', 'debuff', 'buff-allies-tour'].includes(effet?.type) || effet?.bonusAvantCombat;
  const avant = suivreStats ? ['joueur', 'sorcier'].flatMap(camp => duel[camp].creatures
    .filter(e => !estSite(e)).map(e => ({ camp, entite: e, atk: e.atk, def: e.pvMax ?? e.def }))) : [];
  const resultat = resoudreActivationPayeeAvecRegles(duel, cote, carteId, entiteId, ...choix);
  if (resultat.ok && suivreStats) {
    for (const ancien of avant) {
      const actuelle = duel[ancien.camp].creatures.find(e => e.id === ancien.entite.id) ?? ancien.entite;
      const variation = { atk: actuelle.atk - ancien.atk, def: (actuelle.pvMax ?? actuelle.def) - ancien.def };
      if (!variation.atk && !variation.def) continue;
      journaliserAnimationCombat(duel, { type: 'projectile-combat',
        variante: variation.atk < 0 || variation.def < 0 ? 'malus-stats' : 'bonus-stats', variation,
        source: { type: 'creature', cote, entiteId },
        cible: { type: 'creature', cote: ancien.camp, entiteId: actuelle.id } });
    }
  }
  return resultat;
}

function resoudreActivationPayeeAvecRegles(duel, cote, carteId, entiteId, cibleId, zone = null, armeCarteId = null, championId = null, cibleSecondaireId = null, montantOverride = null, voieSoin = null, sourceActivation = null) {
  const entite = duel[cote].creatures.find((candidate) => candidate.id === entiteId);
  const carte = rpgCarteEvolution(duelCardById(carteId), entite ?? sourceActivation);
  const activation = carte.activation;
  if (activation.effet?.type === 'teleportation-frappe') return resoudreFailleSpatiale(duel, cote, entite, cibleId);
  // La rupture fait partie de l'effet : un contre annule aussi cette perte.
  // Fixer le plafond évite qu'un soin annule immédiatement le prix du rempart.
  if (activation.defenseFinale && entite) {
    if (activation.perdBouclier) {
      // Signal explicite : le bouclier physique éclate même si la parade
      // magique avait déjà été consommée, ou si la riposte tue le porteur.
      journaliserAnimationCombat(duel, { type: 'bouclier-detruit', cote,
        entiteId: entite.id, carteId: entite.carteId,
        emplacement: Number.isInteger(entite.emplacement) ? entite.emplacement : duel[cote].creatures.indexOf(entite) });
      briserBouclier(entite);
      entite.bouclierLumiere = false;
      entite.bouclierTemporaire = 0;
    }
    entite.pv = entite.def = entite.pvMax = activation.defenseFinale;
    duel.log.push(`${entite.name} passe à ${activation.defenseFinale} DEF et perd son Bouclier.`);
  }
  // Sacrifice à la résolution, pas une destruction ni un coût d'annonce :
  // un effet contré ne sacrifie donc pas la source. La vague reste indépendante.
  if (activation.sacrificeSoi && entite) {
    if (duel.moba) mobaRetirer(duel.moba, cote, entite.id);
    sacrifierCreature(duel, cote, entite);
    rafraichirAuras(duel);
  }
  if (activation.blessureSoi > 0 && entite) {
    rpgBlesserCreature(duel, cote, entite.id, activation.blessureSoi, carte.element, null, 'effet-creature', carte.id, null, cote);
    if (duel.moba?.winner || duel.fin?.gagnant) return { ok: true };
  }
  const couleur = activation.couleur ?? carte.element;
  const sansCible = ['aucune', 'emplacement-vide'].includes(activation.cible);
  const cibleSorcier = activation.cible === 'creature-amie-ou-sorcier' && cibleId === 'sorcier';
  if (cibleSorcier) {
    const amount = Math.max(0, Number(activation.effet.amount) || 0);
    if (duel.moba) {
      const soin = mobaSoigner(duel.moba, cote, voieSoin, amount);
      if (!soin.ok) { duel.log.push(`La voie choisie pour ${carte.name} n’est plus disponible : l’effet se dissipe.`); return { ok: true, dissipe: true }; }
      if (soin.healing > 0) {
        const events = soinsCreatureMoba.get(duel) ?? [];
        events.push({ side: cote, laneId: voieSoin, cardId: carte.id, ...soin });
        soinsCreatureMoba.set(duel, events);
      }
    } else rpgGagnerVie(duel, cote, amount);
    duel.log.push(`${carte.name} soigne son sorcier de ${amount} PV.`);
    projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet),
      [{ type: 'sorcier', cote, ...(duel.moba ? { mobaVoies: [voieSoin] } : {}) }]);
    rpgActionsEtat(duel);
    return { ok: true, cibleId: 'sorcier' };
  }
  // Le choix est fixé à l'annonce : une cible disparue n'augmente jamais les
  // dégâts de l'autre. Chaque impact suit la résolution habituelle d'une capacité.
  if (activation.effet?.choixDegats && cibleSecondaireId) {
    const montant = Math.max(0, Number(activation.effet.secondAmount ?? 2) || 0);
    const premiere = resoudreActivationPayee(duel, cote, carteId, entiteId, cibleId, zone, armeCarteId, championId, null, montant, voieSoin, sourceActivation);
    const seconde = resoudreActivationPayee(duel, cote, carteId, entiteId, cibleSecondaireId, zone, armeCarteId, championId, null, montant, voieSoin, sourceActivation);
    return { ok: true, cibleId, cibleSecondaireId, dissipe: Boolean(premiere.dissipe && seconde.dissipe) };
  }
  const cibleCamp = sansCible ? null : ['joueur', 'sorcier'].find((camp) => duel[camp].creatures.some((candidate) => candidate.id === cibleId));
  const cible = (!sansCible && cibleCamp) && duel[cibleCamp].creatures.find((candidate) => candidate.id === cibleId);
  const cibleUniqueAdverse = rpgActivationCibleUnique(activation) && cibleCamp === autre(cote);
  if (!sansCible && !cible) { duel.log.push(`La cible de ${carte.name} a disparu : l'effet se dissipe.`); return { ok: true, dissipe: true }; }
  if (!sansCible && !rpgCibleActivationVisible(cible)) {
    duel.log.push(`La cible de ${carte.name} est cachée par Infiltration : l’effet se dissipe.`);
    return { ok: true, dissipe: true };
  }
  // L’adversaire seul, les seuils, les Sites exclus, l’état de la cible et les
  // protections restent vérifiés après une réponse ; seule la géométrie d’une
  // cible unique adverse est ignorée.
  const effet = activation.effet ?? {};
  const cibleAdverseSeulement = activation.cible === 'creature-adverse' || effet.adversaireSeulement;
  const sitesExclusParEffet = effet.choixDegats
    || ['destruction-cible', 'exil', 'retour-main', 'renvoi-main', 'debuff'].includes(effet.type);
  const cibleProtegee = effet.type !== 'destruction-site-legendaire'
    && (rpgEstProtegee(cible, couleur) || rpgEstProtegeeDesSorts(cible, couleur, 'effet-creature'));
  if (!sansCible && ((cibleAdverseSeulement && cibleCamp !== autre(cote))
    || !cibleActivationRespecteRestrictions(cible, effet)
    || !cibleRespecteCoutMax({ effet }, cible)
    || (sitesExclusParEffet && siteProtege(cible))
    || (effet.etourdissement && estSite(cible))
    || (effet.type === 'destruction-arme' && !armesPortees(cible).length)
    || (effet.type === 'equiper-cimetiere' && cible.mur)
    || cibleProtegee)) {
    duel.log.push(`La cible de ${carte.name} n’est plus admissible : l’effet se dissipe.`);
    return { ok: true, dissipe: true };
  }
  if (!sansCible && effet.zoneAttaque && (!entite || estEtourdie(entite))) {
    duel.log.push(`La cible de ${carte.name} n’est plus admissible : l’effet se dissipe.`);
    return { ok: true, dissipe: true };
  }
  if (!sansCible && !cibleUniqueAdverse && (effet.distanceSeulement || effet.zoneAttaque || effet.porteeMelee)
    && !cibleDegatsActivationAccessible(duel, cote, entite ?? sourceActivation, cibleCamp, cible, effet)) {
    duel.log.push(`La cible de ${carte.name} n’est plus admissible : l’effet se dissipe.`);
    return { ok: true, dissipe: true };
  }
  if (!sansCible && effet.colonneSource && !cibleUniqueAdverse
    && !rpgDansColonneSource(duel, entite ?? sourceActivation, cote, cible, cibleCamp)) {
    duel.log.push(`La cible de ${carte.name} n’est plus admissible : l’effet se dissipe.`);
    return { ok: true, dissipe: true };
  }
  // Un combat activé exige encore ses deux combattants, mais pas une voie
  // commune : la désignation de sa cible n'est plus bornée par le plateau.
  if (activation.effet?.type === 'combat' && activation.effet.sourceCible !== 'creature-amie'
    && (!entite || (!cibleUniqueAdverse && duel.moba
      && !mobaPartageVoie(duel.moba, entite.mobaLane, cible?.mobaLane)))) {
    duel.log.push(`Le combat de ${carte.name} se dissipe : les combattants ne sont plus admissibles.`);
    return { ok: true, dissipe: true };
  }
  if (activation.effet?.type === 'destruction-site-legendaire') {
    if (!cibleDestructionSiteLegale(duel, cote, entite ?? sourceActivation, cibleCamp, cible, couleur)) {
      duel.log.push(`La cible de ${carte.name} n’est plus un Site légendaire adverse accessible : l’effet se dissipe.`);
      return { ok: true, dissipe: true };
    }
    presenterEffet(duel, cote, carte.id);
    projectilesActivation(duel, cote, entiteId, 'ruine', [{ type: 'creature', cote: cibleCamp, entiteId: cible.id }]);
    if (paradeZoneBloque(duel, cible, 'effet-creature', cibleCamp, cote, couleur)) return { ok: true, cibleId, bouclier: true };
    if (tenterEsquive(duel, cible, 'effet-creature')) return { ok: true, cibleId, esquive: true };
    journaliserEffetNefaste(duel, cibleCamp, cible);
    if (duel.moba) mobaRetirer(duel.moba, cibleCamp, cible.id);
    enterrer(duel, cibleCamp, cible, cardColors(carte), null, { cote, id: entiteId }, cote, true);
    duel.log.push(`${carte.name} détruit le Site légendaire ${cible.name}.`);
    rafraichirAuras(duel);
    rpgActionsEtat(duel);
    return { ok: true, cibleId };
  }
  presenterEffet(duel, cote, carte.id);
  if (entite) {
    rpgMarquerActivationUtilisee(entite);
    entite.aActiveEffetCeTour = true;
    entite.ready = false;
  }
  if (activation.effet?.type === 'combat' && activation.effet.sourceCible === 'creature-amie') {
    const champion = duel[cote].creatures.find((candidate) => candidate.id === championId);
    if (!rpgCibleActivationVisible(champion) || estEtourdie(champion) || rpgEstProtegee(champion, couleur) || rpgEstProtegee(cible, couleur)
      || (!cibleUniqueAdverse && duel.moba && !mobaPartageVoie(duel.moba, champion.mobaLane, cible.mobaLane))) {
      duel.log.push(`Le combat de ${carte.name} se dissipe : un combattant a disparu ou est protégé.`);
      return { ok: true, dissipe: true };
    }
    duel.log.push(`${entite?.name ?? carte.name} déclenche le défi.`);
    appliquer(duel, cote, activation.effet, cibleId, championId, couleur, 'effet-creature', carte.id,
      cibleCamp, { activationAssociee: true, activationSourceId: entiteId, ciblageActivation: true,
        ...(cibleUniqueAdverse ? { cibleUniqueActivation: true } : {}) });
    projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet),
      [{ type: 'creature', cote: cibleCamp, entiteId: cibleId }]);
    rpgActionsEtat(duel);
    return { ok: true, cibleId, championId };
  }
  if (activation.effet?.type === 'equiper-cimetiere') {
    const equipe = equiperDepuisCimetiere(duel, cote, cible, armeCarteId);
    if (equipe) {
      duel.log.push(`${carte.name} retrouve une arme pour ${cible.name}.`);
      projectilesActivation(duel, cote, entiteId, 'renfort', [{ type: 'creature', cote, entiteId: cible.id }]);
      rpgActionsEtat(duel);
    }
    return { ok: true, cibleId, dissipe: !equipe };
  }
  if (activation.effet?.type === 'bouclier-tour') {
    const montantBouclier = Math.max(1, Number(activation.effet?.amount) || 1);
    cible.bouclier = (cible.bouclier ?? 0) + montantBouclier;
    cible.bouclierTemporaire = (cible.bouclierTemporaire ?? 0) + montantBouclier;
    projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet),
      [{ type: 'creature', cote: cibleCamp, entiteId: cible.id }]);
    duel.log.push(`${carte.name} protège ${cible.name} avec un bouclier jusqu’à la fin du tour.`);
    rpgActionsEtat(duel);
    return { ok: true, cibleId: cible.id, bouclier: true };
  }
  if (activation.effet?.type === 'buff-allies-tour') {
    const atk = Number(activation.effet?.atk) || 0;
    const pv = Number(activation.effet?.pv) || 0;
    for (const allie of duel[cote].creatures) {
      allie.atk += atk;
      // Le plafond d'une créature en jeu s'appelle `pvMax` — `maxPv` n'existe
      // pas sur l'entité : le renfort relevait donc un champ que rien ne lit,
      // et le soin suivant (Eirik, une Magie) ramenait les PV gagnés au
      // plafond imprimé. Même contrat que les auras Sable et Amani : la DEF
      // suit le plafond.
      allie.def = Math.max(1, (Number(allie.def) || 0) + pv);
      allie.pvMax = (Number(allie.pvMax) || allie.pv) + pv;
      allie.pv += pv;
    }
    // Les runes sont émises par le relevé de statistiques après résolution.
    duel.log.push(`${carte.name} renforce vos créatures (+${atk}/+${pv}).`);
    rpgActionsEtat(duel);
    return { ok: true };
  }
  if (activation.effet?.type === 'soin-tout') {
    const soin = Math.max(1, Number(activation.effet?.amount) || 2);
    // La vie du sorcier passe par la voie canonique : la réserve suit la vie
    // (la barre ne déborde plus au-delà de son maximum) et le journal
    // n'allume l'éclat que pour un gain réel.
    const gagneSorcier = rpgGagnerVie(duel, cote, soin);
    const soignes = [];
    for (const allie of duel[cote].creatures) {
      if (allie.brulure) continue; // la flamme boit le soin
      const pvAvant = allie.pv;
      // Même plafond que le soin ciblé : `pvMax` (à défaut la DEF imprimée),
      // borné par `plafondSoinCreature`. Une créature déjà pleine ne gagne
      // rien — et ne voit donc pas un « +2 » qui ne correspond à rien.
      const plafond = Number(allie.pvMax) || Number(allie.def) || pvAvant + soin;
      allie.pv = Math.min(plafondSoinCreature(allie, plafond), pvAvant + soin);
      allie.def = Math.min(plafond, Math.max(Number(allie.def) || 0, allie.pv));
      const gagne = allie.pv - pvAvant;
      if (gagne > 0) {
        soignes.push(allie.id);
        journaliserSoin(duel, cote, gagne, allie.id);
      }
      // Le soin peut refermer la blessure qui tenait la Furie allumée.
      synchroniserFurieEntite(duel, allie);
    }
    projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet), [
      ...soignes
        .map((id) => ({ type: 'creature', cote, entiteId: id })),
      ...(gagneSorcier > 0 ? [{ type: 'sorcier', cote }] : []),
    ]);
    duel.log.push(`${carte.name} soigne vos créatures et vous de ${soin} PV.`);
    rpgActionsEtat(duel);
    return { ok: true };
  }
  if (activation.effet?.type === 'renvoi-main') {
    projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet),
      [{ type: 'creature', cote: cibleCamp, entiteId: cible.id }]);
    if (paradeZoneBloque(duel, cible, 'effet-creature', cibleCamp, cote, couleur)) return { ok: true, cibleId: cible.id, bouclier: true };
    if (renvoyerEnMain(duel, cibleCamp, cible, couleur, 'effet-creature')) {
      duel.log.push(`${carte.name} renvoie ${cible.name} dans la main de son propriétaire.`);
    }
    rpgActionsEtat(duel);
    return { ok: true, cibleId: cible.id };
  }
  // Tout le reste vient du catalogue des sorts : l'effet passe par l'entrée
  // unique (`appliquer`), donc par la protection, la parade, l'Esquive, la
  // Contre-attaque et le journal — exactement comme le sort dont il vient.
  // Une zone (`toutes-creatures`, `toutes-autres`…) n'a pas de cible unique :
  // elle passe par là aussi, y compris en dégâts.
  // La Sentinelle grandit d'abord, définitivement pour cette présence ; le
  // Scarabée cuirassé (`jusquaFinDuTour`) rend son bonus à la fin du tour.
  // Ce bonus sur soi ne se rejoue pas quand Boualem redirige le combat.
  if (activation.effet?.bonusAvantCombat && entite) {
    const bonus = activation.effet.bonusAvantCombat;
    entite.atk += bonus.atk ?? 0;
    entite.pvMax = (entite.pvMax ?? entite.def) + (bonus.def ?? 0);
    entite.def += bonus.def ?? 0;
    entite.pv += bonus.def ?? 0;
    if (bonus.poison) entite.poisonAccorde = { ...bonus.poison };
    if (bonus.jusquaFinDuTour) (duel[cote].bonusTemporaires ??= []).push({
      entiteId: entite.id, atk: bonus.atk ?? 0, def: bonus.def ?? 0, pvDelta: bonus.def ?? 0,
      ...(bonus.poison ? { poison: 1 } : {}), tour: duel.tour,
    });
    const gains = [`+${bonus.atk ?? 0}/+${bonus.def ?? 0}`];
    if (bonus.poison) gains.push('Poison');
    const avant = activation.effet.type === 'combat' ? 'avant le combat' : 'avant sa frappe';
    duel.log.push(`${entite.name} gagne ${gains.join(' et ')} ${avant}${bonus.jusquaFinDuTour ? ', jusqu’à la fin du tour' : ''}.`);
  }
  const typeEffet = activation.effet?.type ?? 'degats';
  if (typeEffet !== 'degats' || FX_ACTIVATION_ZONE.has(activation.effet?.cible)) {
    let ciblesFx = ['reanimation', 'renfort-choisi', 'renfort-ascension', 'destruction-arme', 'gain-or', 'buff', 'debuff', 'jetons'].includes(activation.effet?.type) ? [] : ciblesFxActivationEffet(duel, cote, entiteId, activation.effet, cible, cibleCamp);
    if (activation.effet?.zoneAttaqueSource) ciblesFx = ciblesFx.filter(fx => fx.cote === autre(cote)
      && (!activation.effet.exclutSites || !estSite(duel[fx.cote].creatures.find(e => e.id === fx.entiteId)))
      && cibleDegatsActivationAccessible(duel, cote, entite ?? sourceActivation, fx.cote,
        duel[fx.cote].creatures.find(e => e.id === fx.entiteId), activation.effet));
    if (activation.effet?.colonneSource && !cibleUniqueAdverse) ciblesFx = ciblesFx.filter(fx => fx.cote === autre(cote)
      && !estSite(duel[fx.cote].creatures.find(e => e.id === fx.entiteId))
      && rpgDansColonneSource(duel, entite ?? sourceActivation, cote, duel[fx.cote].creatures.find(e => e.id === fx.entiteId), fx.cote));
    if (activation.effet?.soinAllies) ciblesFx = ciblesFx.filter(fx => fx.cote === autre(cote)
      && !estSite(duel[fx.cote].creatures.find(e => e.id === fx.entiteId)));
    const voiesSoignees = [];
    const soinsAvant = activation.effet?.type === 'soin-creatures'
      ? { pv: duel[cote].pv, creatures: new Map(duel[cote].creatures.map(e => [e.id, e.pv])) } : null;
    if (zone) {
      if (activation.effet?.cible === 'toutes-autres' || activation.effet?.inclutAllies) {
        if (entite) ciblesFx.push({ type: 'creature', cote, entiteId });
      } else if (activation.effet?.cible === 'toutes-creatures') {
        ciblesFx = ciblesFx.filter((fx) => fx.cote !== cote);
      }
      ciblesFx = ciblesFx.filter((fx) => {
        if (fx.type !== 'creature') return true;
        const index = duel[fx.cote].creatures.findIndex((e) => e.id === fx.entiteId);
        const cibleFx = duel[fx.cote].creatures[index];
        return cibleFx && !estSite(cibleFx)
          && !(activation.effet?.exclutSoi && cibleFx.id === entiteId)
          && !(activation.effet?.exclutType && cardHasPrintedType(cibleFx.carteId, activation.effet.exclutType))
          && (duel.moba ? entiteDansZoneMoba(zone, fx.cote, cibleFx, cote) : entiteDansZone(zone, fx.cote, cibleFx, index));
      });
    }
    // La tempête activée reprend la foudre du sort associé, sur les cases
    // réellement couvertes (même si une parade intercepte ensuite l'impact).
    if (activationFoudre(carte) && ciblesFx.length) {
      journaliserAnimationCombat(duel, { type: 'foudre-activation', sourceCarteId: carte.id,
        cibles: ciblesFx.filter((fx) => fx.type === 'creature').map((fx) => fx.entiteId) });
    }
    // Le tonnerre tombe sur le lanceur, puis court jusqu'aux créatures que la
    // vague atteint : il remplace les projectiles ordinaires de son élément.
    const tonnerre = activationTonnerre(carte);
    if (tonnerre) {
      ciblesFx = ciblesFx.filter((fx) => !duel[fx.cote].creatures.find((e) => e.id === fx.entiteId)?.distance);
      if (ciblesFx.length) journaliserAnimationCombat(duel, { type: 'foudre-activation', sourceCarteId: carte.id,
        epicentre: entiteId, cibles: ciblesFx.map((fx) => fx.entiteId) });
    }
    // L'annonce ouvre le journal : ce que l'effet raconte vient après.
    duel.log.push(`${(entite?.name ?? carte.name)} active son effet${cible ? ` sur ${cible.name}` : ''}.`);
    // Les buffs de sort touchent aussi leur porteur, contrairement aux
    // anciens effets de créature qui excluent souvent leur source.
    const orAvantEffet = duel[cote].or;
    const exilAvantEffet = duel[autre(cote)].exil?.length ?? 0;
    const effet = activation.sortAssocie && activation.effet?.type === 'buff'
      ? { ...activation.effet, inclutSource: true } : activation.effet;
    appliquer(duel, cote, effet, sansCible ? null : cibleId, entiteId, couleur, 'effet-creature', carte.id,
      cibleCamp, { ciblageActivation: true, ...(cibleUniqueAdverse ? { cibleUniqueActivation: true } : {}), ...((activation.transfertSort || activation.effet?.toutesVoies || activation.effet?.soinAllies || carte.id === 'sonneur-fele' || (duel.moba && CARTES_RANGEE_CONQUETE.has(carte.id))) ? { toutesVoies: true } : {}), ...(duel.moba ? { mobaLane: voieSoin ?? entite?.mobaLane ?? sourceActivation?.mobaLane,
        ...((activation.effet?.etJoueur || activation.effet?.type === 'soin') ? { resoudreSoinSorcier: ({ amount }) => {
          const events = soinsCreatureMoba.get(duel) ?? [];
          for (const laneId of (voieSoin ? [voieSoin] : mobaVoiesCombat(duel.moba, entite?.mobaLane))) {
            const soin = mobaSoigner(duel.moba, cote, laneId, amount);
            if (soin.ok && soin.healing > 0) {
              events.push({ side: cote, laneId, cardId: carte.id, ...soin });
              voiesSoignees.push(laneId);
            }
          }
          soinsCreatureMoba.set(duel, events);
        } } : {}),
        ...(activation.effet?.etSorcier ? { resoudreDegatsSorcier: ({ amount }) => {
          const damage = mobaPerdreVieAdverse(duel, cote, entite?.mobaLane, amount);
          if (damage.ok) journaliserDegatsCapaciteMoba(duel, { cote, cardId: carte.id, laneId: entite?.mobaLane, ...damage });
        } } : {}) } : {}), ...((activation.effet?.zoneAttaque || activation.effet?.zoneAttaqueSource || activation.effet?.porteeMelee || activation.effet?.colonneSource) ? { sourceActivation: { ...(entite ?? sourceActivation) } } : {}), activationAssociee: Boolean(activation.sortAssocie || activation.zoneCarteId || activation.effet?.type === 'reanimation' || activation.effet?.type === 'renfort-choisi' || activation.effet?.type === 'combat' || activation.effet?.type === 'etourdissement'),
        zoneCarteId: activation.zoneCarteId ?? activation.sortAssocie ?? carte.id, ...(zone ? { zone } : {}) });
    if (activation.effet?.soinAllies && !duel.moba?.winner) {
      const avant = new Map(duel[cote].creatures.map(e => [e.id, e.pv]));
      appliquer(duel, cote, { type: 'soin-creatures', amount: activation.effet.soinAllies, exclutSites: true }, null,
        entiteId, couleur, 'effet-creature', carte.id, cote, { toutesVoies: true });
      const soignees = duel[cote].creatures.filter(e => e.id !== entiteId && e.pv > (avant.get(e.id) ?? e.pv))
        .map(e => ({ type: 'creature', cote, entiteId: e.id }));
      projectilesActivation(duel, cote, entiteId, 'soin', soignees);
    }
    if (soinsAvant) {
      ciblesFx = duel[cote].creatures.filter(e => e.pv > (soinsAvant.creatures.get(e.id) ?? e.pv))
        .map(e => ({ type: 'creature', cote, entiteId: e.id }));
      if (duel[cote].pv > soinsAvant.pv) ciblesFx.push({ type: 'sorcier', cote });
      for (const laneId of voiesSoignees) ciblesFx.push({ type: 'sorcier', cote, mobaVoies: [laneId] });
    } else if (activation.effet?.type === 'buff' && activation.effet.cible !== 'creatures-adverses') {
      ciblesFx = ciblesFx.filter(fx => !estSite(duel[cote].creatures.find(e => e.id === fx.entiteId)));
    }
    if (typeEffet === 'exil-cimetiere-adverse' && (duel[autre(cote)].exil?.length ?? 0) === exilAvantEffet) ciblesFx = [];
    if (typeEffet === 'gain-or' && duel[cote].or > orAvantEffet) {
      projectilesActivation(duel, cote, entiteId, 'or', [{ type: 'creature', cote, entiteId }]);
    }
    if (!tonnerre) projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet), ciblesFx);
    rpgActionsEtat(duel);
    return { ok: true, cibleId: cible?.id ?? null };
  }
  // Boualem ne contre que l'effet qui le **cible vraiment** — la foudre l'a
  // bien pris pour cible : elle se paie, puis se dénoue.
  const montant = montantOverride ?? Math.max(0, Number(activation.effet?.selonAttaque
    ? (entite?.atk ?? sourceActivation?.atk ?? carte.atk) : activation.effet?.amount) || 0);
  let cibleFinale = cible;
  let campFinal = cibleCamp;
  if (paradeZoneBloque(duel, cible, 'effet-creature', cibleCamp, cote, couleur)) return { ok: true, cibleId: cible.id, bouclier: true };
  if (cible.carteId === 'boualem' && cible.boualemContresortDisponible) {
    cible.boualemContresortDisponible = false;
    projectilesActivation(duel, cibleCamp, cible.id, 'contre', [{ type: 'creature', cote, entiteId }]);
    const geometrie = sourceActivation ?? entite;
    const legales = ciblesContresortBoualem(duel, cibleCamp, cible.id, couleur, 'effet-creature', activation.effet, null, geometrie, cote, null, true, cibleUniqueAdverse);
    if (!legales.length) {
      duel.log.push('Boualem contre l’effet adverse qui le ciblait ; aucune nouvelle cible légale.');
      rpgActionsEtat(duel);
      return { ok: true, contre: true };
    }
    // Même règle que pour une magie : la nouvelle cible est choisie par celui
    // qui joue Boualem, pas par l'utilisateur de la capacité.
    if (controleurHumain(duel, cibleCamp)) {
      duel.boualemEnAttente = {
        cote: cibleCamp,
        sourceCote: cote,
        cibleId: cible.id,
        effet: null,
        sauf: null,
        sourceElement: couleur,
        sourceType: 'effet-creature',
        sourceCarteId: carte.id,
        montant,
        couleur,
        sourceNom: (entite?.name ?? carte.name),
        effetActivation: activation.effet,
        sourceActivation: geometrie ? { ...geometrie } : null,
        optionsActivation: { ciblageActivation: true, cibleUniqueActivation: cibleUniqueAdverse },
      };
      duel.log.push(cibleCamp === 'joueur'
        ? `Boualem contre la capacité qui le ciblait : choisissez la créature de votre camp qui subira ${montant} blessure${montant > 1 ? 's' : ''}.`
        : `Boualem contre la capacité qui le ciblait : son contrôleur choisit la créature qui subira ${montant} blessure${montant > 1 ? 's' : ''}.`);
      rpgActionsEtat(duel);
      return { ok: true, contre: true, boualemEnAttente: true };
    }
    // L'IA vise de préférence le camp du lanceur de la capacité.
    const choisie = legales.find(({ camp }) => camp === cote) ?? legales[0];
    cibleFinale = choisie.entite;
    campFinal = choisie.camp;
    duel.log.push(`Boualem contre l’effet qui le ciblait : il est relancé sur ${cibleFinale.name}.`);
  }
  if ((activation.effet?.type ?? 'degats') === 'degats') {
    if (activationFoudre(carte)) journaliserAnimationCombat(duel, {
      type: 'foudre-activation', sourceCarteId: carte.id, cibles: [cibleFinale.id],
    });
    projectilesActivation(duel, cote, entiteId, varianteFxActivation(carte, activation.effet),
      [{ type: 'creature', cote: campFinal, entiteId: cibleFinale.id }]);
    if (!paradeZoneBloque(duel, cibleFinale, 'effet-creature', campFinal, cote, couleur)) {
      const dernierEtat = { ...cibleFinale };
      const blessure = rpgBlesserCreature(duel, campFinal, cibleFinale.id, montant, couleur, null,
        'effet-creature', carte.id, entite ? { id: entite.id, cote } : null, cote);
      const poisonAccorde = activation.effet?.bonusAvantCombat?.poison;
      if (blessure.recus > 0 && poisonAccorde) {
        const empoisonnee = duel[campFinal].creatures.find((candidate) => candidate.id === cibleFinale.id);
        inoculerPoison(duel, empoisonnee, poisonAccorde, carte.id, cote, entiteId);
      }
      etourdirApresBlessure(duel, campFinal, cibleFinale.id, blessure, activation.effet);
      if (campFinal === autre(cote) && blessure.ok && !blessure.protegee && !blessure.bouclierLumiere && !blessure.degatsPrevenus)
        riposterSurEffet(duel, cote, { cible: 'creature' }, cibleFinale.id, entiteId, 'effet-creature', dernierEtat);
      // La Valkyrie des glaces imprime le gel sur son effet activé : la
      // tempête prend la cible qui survit, comme le ferait le sort de givre.
      const vivante = duel[campFinal].creatures.find((candidate) => candidate.id === cibleFinale.id);
      if (!blessure.esquive && !blessure.protegee && !blessure.bouclierLumiere && !blessure.degatsPrevenus && activation.effet?.gel && vivante && vivante.pv > 0 && (vivante.gelToursRestants ?? 0) <= 0) {
        gelerEntite(duel, vivante, { cote, id: entiteId });
      }
    }
  }
  duel.log.push(`${(entite?.name ?? carte.name)} inflige ${montant} blessures à ${cibleFinale.name}.`);
  rpgActionsEtat(duel);
  return { ok: true, cibleId: cibleFinale.id };
}

/** Le défenseur passe : l'effet déjà annoncé et payé se résout sur la cible
 * encore présente, après les réponses (bouclier, renvoi, Embuscade…). */
export function rpgResoudreEffetCreatureEnAttente(duel, cote) {
  const attente = duel.effetCreatureEnAttente;
  if (!attente || autre(attente.cote) !== cote) return { ok: false, raison: 'aucun-effet' };
  duel.effetCreatureEnAttente = null;
  duel.fenetreReponse = Boolean(duel.finDeTour || duel.combatDeclare || duel.annonce || duel.mobaCreatureEnAttente || duel.mobaSortEnAttente);
  if (attente.type === 'activation') {
    return resoudreActivationPayee(duel, attente.cote, attente.carteId, attente.entiteId, attente.cibleId, attente.zone ?? null, attente.armeCarteId ?? null, attente.championId ?? null, attente.cibleSecondaireId ?? null, null, attente.voieSoin ?? null, attente.sourceActivation ?? null);
  }
  const carte = duelCardById(attente.carteId);
  const cible = ['joueur', 'sorcier'].flatMap((camp) => duel[camp].creatures).find((entite) => entite.id === attente.cibleId);
  const sourceOni = duel[attente.cote].creatures.find((e) => e.id === attente.entiteId) ?? attente.sourceArrivee;
  const ciblesOniRestantes = attente.ciblesOniMoba?.filter((id) => duel[autre(attente.cote)].creatures.some((entite) => entite.id === id
    && (!sourceOni || cibleEffetCreatureAccessible(duel, attente.cote, sourceOni, autre(attente.cote), entite))));
  if (!carte || (attente.cibleId && attente.cibleId !== 'sorcier' && !cible && !ciblesOniRestantes?.length)) {
    duel.log.push(`La cible de ${carte?.name ?? 'la créature'} a disparu : l'effet se dissipe.`);
    reprendreTransitionRetours(duel);
    return { ok: true, dissipe: true };
  }
  if (cible && (attente.type === 'arrivee' || attente.type === 'destruction')) {
    const source = attente.type === 'destruction' ? attente.sourceMort
      : duel[attente.cote].creatures.find((e) => e.id === attente.entiteId) ?? attente.sourceArrivee;
    const campCible = duel[attente.cote].creatures.includes(cible) ? attente.cote : autre(attente.cote);
    if (source && (attente.type !== 'destruction' || Number.isInteger(source.emplacement)) && !cibleEffetCreatureAccessible(duel, attente.cote, source, campCible, cible,
      { cibleSoi: Boolean(carte?.arrivee?.cibleSoi), colonneSource: Boolean((attente.type === 'destruction' ? carte?.destruction : carte?.arrivee)?.colonneSource) })) {
      duel.log.push(`${cible.name} n'est plus à portée : l'effet se dissipe.`);
      traiterEffetsMortEnFile(duel); reprendreTransitionRetours(duel);
      return { ok: true, dissipe: true };
    }
  }
  if (attente.type === 'arrivee' && attente.retourAutomatique) {
    const presence = duel[attente.cote].creatures.find((entite) => entite.id === attente.entiteId)
      ?? { id: attente.entiteId, mobaLane: attente.mobaLane, atk: carte.atk };
    appliquerArriveeDeRetour(duel, attente.cote, carte, presence, { ignorerReponse: true });
  } else if (attente.type === 'destruction' && attente.mortSansCible) {
    declencherCapaciteDestruction(duel, attente.cote, carte, attente.carteId,
      attente.sourceMort ?? { id: attente.entiteId, mobaLane: attente.mobaLane }, true, attente.tueur ?? null, true);
  } else if (attente.type === 'destruction') {
    appliquer(duel, attente.cote, carte.destruction, cible.id, null, cardColors(carte), 'effet-creature', carte.id, null,
      { sourceMort: attente.sourceMort, mobaLane: attente.mobaLane, projectileSource: { cote: attente.cote, id: attente.entiteId } });
  } else {
    const cibleArrivee = attente.cibleId === 'sorcier' ? 'sorcier' : cible?.id ?? ciblesOniRestantes?.[0] ?? null;
    appliquer(duel, attente.cote, carte.arrivee.attaquanteSeulement
      ? { ...carte.arrivee, amount: duel[attente.cote].creatures.find((entite) => entite.id === attente.entiteId)?.atk ?? carte.atk }
      : effetArriveePourCible(carte, cibleArrivee), cibleArrivee, attente.entiteId, cardColors(carte), 'effet-creature', carte.id, null,
      { ...optionsArriveeMoba(duel, attente.cote, carte, { id: attente.entiteId, mobaLane: attente.mobaLane }),
        sourceArrivee: sourceOni, ...(attente.zone ? { zone: attente.zone } : {}), ...(ciblesOniRestantes ? { ciblesOniMoba: ciblesOniRestantes } : {}) });
    journaliserArriveeAuSorcier(duel, carte, cibleArrivee);
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  traiterEffetsMortEnFile(duel);
  reprendreTransitionRetours(duel);
  return { ok: true, cible };
}

const autre = (cote) => (cote === 'joueur' ? 'sorcier' : 'joueur');

/**
 * L'Aura ne renforce plus que les **créatures adjacentes** de son camp : les
 * deux cases qui entourent la source, jamais la source elle-même, et jamais
 * le camp d'en face. La Résonance et la Bannière gardent leurs règles propres.
 *
 * `positionsDuCamp` donne la **vraie** position de chaque créature : rangée
 * et colonne de la grille, `campPose` compris (une créature qui a franchi la
 * trouée n'est voisine de personne chez elle). Une case vide entre deux
 * créatures coupe le voisinage. Dans le format historique — et dans les
 * sauvegardes sans case — la rangée se lit dans l'ordre d'arrivée : pas de
 * trou, chaque créature est voisine de la précédente et de la suivante.
 */
function positionsDuCamp(duel, cote) {
  const creatures = duel?.[cote]?.creatures ?? [];
  // Une sauvegarde sans case garde l'ordre d'arrivée : pas de trou, chaque
  // créature est voisine de la précédente et de la suivante.
  if (!creatures.some((entite) => Number.isInteger(entite?.emplacement))) {
    return new Map(creatures.map((entite, index) => [entite, { camp: cote, index, rangee: null, colonne: index }]));
  }
  const positions = new Map();
  for (const entite of creatures) {
    // La position **réelle** : rangée et colonne de la grille, `campPose`
    // compris. Une créature qui a franchi la trouée n'est plus voisine de
    // celles qu'elle a laissées derrière elle (`rpgChamp.js`).
    positions.set(entite, positionDe(entite, cote));
  }
  return positions;
}

/** La source et la cible occupent-elles deux cases voisines (gauche, droite, haut, bas) du même camp ? */
function voisines(positions, source, cible, moba = false) {
  if (!source || !cible || source === cible) return false;
  const a = positions.get(source);
  const b = positions.get(cible);
  if (!a || !b) return false;
  if (a.camp !== b.camp) return false;
  const largeurA = moba || a.rangee === null ? 1 : largeurEntite(source);
  const largeurB = moba || b.rangee === null ? 1 : largeurEntite(cible);
  const dCol = Math.max(0, a.colonne - (b.colonne + largeurB - 1), b.colonne - (a.colonne + largeurA - 1));
  const memeRangee = a.rangee === null || b.rangee === null || a.rangee === b.rangee;
  const estAdjacent = (memeRangee && dCol === 1) || (!memeRangee && Math.abs(a.rangee - b.rangee) === 1 && dCol === 0);
  if (!estAdjacent) return false;
  // Dans le MOBA, les cases 0–1, 2 et 3–4 appartiennent à trois voies
  // distinctes : les bords voisins de deux voies ne sont pas adjacents.
  const voie = (colonne) => colonne < 2 ? 'left' : colonne === 2 ? 'center' : colonne < 5 ? 'right' : null;
  return !moba || (voie(a.colonne) !== null && voie(a.colonne) === voie(b.colonne));
}

function appliquerAuraSable(duel, cote) {
  const camp = duel[cote];
  const positions = positionsDuCamp(duel, cote);
  const sources = camp.creatures.filter((entite) => !entite.silence && entite.carteId === 'tarek' && entite.pv > 0);
  for (const entite of camp.creatures) {
    const carte = ficheCapacitesEntite(entite);
    // Tarek ne se renforce plus lui-même : il n'est jamais son propre voisin.
    const prochainBonus = !entite.silence && !estSite(carte) && cardColors(carte).includes('sable')
      && sources.some((source) => voisines(positions, source, entite, Boolean(duel.moba))) ? 1 : 0;
    const delta = prochainBonus - (entite.auraSableBonus ?? 0);
    if (!delta) continue;
    entite.auraSableBonus = prochainBonus;
    entite.atk += delta;
    entite.def += delta;
    entite.pvMax += delta;
    entite.pv += delta;
  }
}

/**
 * Amani — l'égide de la Gardienne des ksour : tant qu'Amani est en jeu, ses
 * **créatures adjacentes** gagnent +0/+1. Même contrat que l'aura Sable :
 * chaque entité ne garde que l'écart appliqué (`auraAmaniBonus`), pour qu'une
 * créature qui entre ou qui meurt ne fasse pas dériver les statistiques déjà
 * cumulées par la Furie ou d'autres renforts. L'égide compte **par source** :
 * chaque Amani ne protège que ses deux voisines — une Amani ne se protège
 * jamais elle-même, mais deux Amani voisines se protègent l'une l'autre. Une
 * case vide entre elles coupe l'égide. Comme toute aura, elle ne franchit
 * jamais la ligne du camp adverse. La perdre ne tue jamais : au pire, 1 PV.
 */
function appliquerAuraAmani(duel, cote) {
  const camp = duel[cote];
  const positions = positionsDuCamp(duel, cote);
  // Toutes les auras de défense partagent le carnet historique d’Amani :
  // chaque source contribue une fois, et son départ retire exactement sa part.
  const sources = camp.creatures.filter((entite) => !entite.silence && entite.pv > 0
    && ficheCapacitesEntite(entite)?.aura?.type === 'buff-autres'
    && Number(ficheCapacitesEntite(entite).aura.def) > 0);
  for (const entite of camp.creatures) {
    const prochainBonus = estSite(entite) || entite.silence ? 0 : sources.reduce((total, source) =>
      total + (voisines(positions, source, entite, Boolean(duel.moba))
        ? Math.max(0, Number(ficheCapacitesEntite(source).aura.def) || 0) : 0), 0);
    const delta = prochainBonus - (entite.auraAmaniBonus ?? 0);
    if (!delta) continue;
    entite.auraAmaniBonus = prochainBonus;
    entite.def = Math.max(1, entite.def + delta);
    entite.pvMax = Math.max(1, (entite.pvMax ?? entite.def) + delta);
    entite.pv = Math.max(1, entite.pv + delta);
  }
}

/**
 * La bannière de guerre — « tant que cette créature est en jeu, chaque fois
 * qu'un Samouraï de son camp attaque, il gagne +X/+X ». Le Daimyō du Soleil
 * rouge la porte.
 *
 * Ce n'est pas une aura mais un **déclenché** : le renfort se pose au moment où
 * l'attaque est déclarée (donc avant les blessures — la frappe du tour en
 * profite), et il reste **acquis** à la créature, comme la Furie. La bannière
 * ne reprend jamais ce qu'elle a donné : un Daimyō qui quitte la table, ou une
 * attaque qui se termine, laisse les Samouraïs grandis tels quels.
 *
 * Seul le camp de la source en profite — les Samouraïs du sorcier ne reçoivent
 * rien d'un Daimyō adverse, comme l'aura Sable de Tarek ne renforce que son
 * camp. Plusieurs bannières en jeu se cumulent : chacune compte pour un
 * déclenchement de plus. Le type se lit sur la ligne de type imprimée
 * (`cardReceivesResonance`), jamais sur la couleur ni sur le nom ; le Daimyō
 * lui-même est un Samouraï, donc sa propre attaque le grandit aussi.
 */
function appliquerBannieresAttaque(duel, cote, attaquants = []) {
  const sources = [];
  for (const entite of duel[cote].creatures) {
    if (entite.silence || !(entite.pv > 0)) continue;
    const carte = ficheCapacitesEntite(entite);
    if (carte?.banniere) sources.push({ nom: carte.name, banniere: carte.banniere });
  }
  if (!sources.length) return;
  for (const attaquant of attaquants) {
    if (attaquant.silence || !(attaquant.pv > 0)) continue;
    const carte = ficheCapacitesEntite(attaquant);
    const recues = sources.filter(({ banniere }) => cardReceivesResonance(carte, banniere.tribu));
    if (!recues.length) continue;
    const bonusAttaque = recues.reduce((total, { banniere }) => total + Math.max(0, Number(banniere.atk) || 0), 0);
    const bonusDefense = recues.reduce((total, { banniere }) => total + Math.max(0, Number(banniere.def) || 0), 0);
    if (!bonusAttaque && !bonusDefense) continue;
    attaquant.atk = Math.max(0, attaquant.atk + bonusAttaque);
    attaquant.pvMax = Math.max(1, (attaquant.pvMax ?? attaquant.def) + bonusDefense);
    attaquant.def = Math.max(1, attaquant.def + bonusDefense);
    attaquant.pv = Math.max(1, attaquant.pv + bonusDefense);
    duel.log.push(`Bannière ${recues.map(({ nom }) => nom).join(', ')} : ${attaquant.name} gagne +${bonusAttaque}/+${bonusDefense} en attaquant.`);
  }
}

/**
 * Déclare le déclenchement des bannières pour une attaque dont les attaquants
 * viennent d'être verrouillés. L'interface l'appelle à la déclaration même —
 * avant le choix des bloqueurs et avant les réponses rapides — pour que les
 * statistiques visibles pendant tout le combat soient déjà celles du Samouraï
 * grandi. `rpgLancerAttaque` reçoit ensuite `bannieresAppliquees: true` et ne
 * rejoue pas le déclenchement au moment des blessures.
 *
 * Le retour dit seulement si la déclaration est recevable ; sans bannière en
 * jeu, l'appel réussit et ne change rien.
 */
export function rpgAppliquerBannieresAttaque(duel, cote, attaquantIds = []) {
  const camp = duel?.[cote];
  if (!camp || duel.attaqueJouee === cote) return false;
  const ids = [...new Set(attaquantIds)];
  if (!ids.length) return false;
  const attaquants = ids.map((id) => camp.creatures.find((entite) => entite.id === id));
  if (attaquants.some((entite) => !entite || !rpgPeutAttaquer(entite))) return false;
  appliquerBannieresAttaque(duel, cote, attaquants);
  return true;
}

/**
 * Les auras « buff-autres » en attaque — le Kenshi de la forge (+1/+0) et
 * Bou Jeloud (+1/+0) : tant qu'elles sont en jeu, seules leurs **créatures
 * adjacentes** gagnent le bonus, quel que soit leur type. Une aura ne franchit
 * jamais la ligne du camp adverse ; Amani, dont l'aura ne donne que de la
 * défense, est traitée à part par `appliquerAuraAmani`.
 *
 * La source ne se forge jamais elle-même : elle occupe sa propre case, pas une
 * case voisine. Deux sources voisines d'une même créature cumulent leurs
 * bonus, mais deux sources éloignées ne se donnent rien. Une case vide coupe
 * le voisinage.
 *
 * Chaque entité ne retient que l'écart appliqué (`auraKenshiBonus` — nom
 * historique de l'accumulateur), même contrat que l'aura Sable et l'égide
 * d'Amani : une arrivée ou une mort ne fait jamais dériver les statistiques
 * déjà gagnées par la Furie ou un autre renfort. L'aura ne touche pas la
 * défense : la perdre ne peut pas tuer, et l'attaque retombe au plancher de 0.
 */
function appliquerAurasBuffAutres(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    const camp = duel[cote];
    const positions = positionsDuCamp(duel, cote);
    const sources = camp.creatures.filter((entite) => {
      const aura = ficheCapacitesEntite(entite)?.aura;
      return !entite.silence && entite.pv > 0 && aura?.type === 'buff-autres' && Number(aura.atk) > 0;
    });
    for (const entite of camp.creatures) {
      const voulu = estSite(entite) || entite.silence ? 0 : sources.reduce((bonus, source) => {
        const aura = ficheCapacitesEntite(source)?.aura;
        return voisines(positions, source, entite, Boolean(duel.moba))
          ? bonus + Math.max(0, Number(aura?.atk) || 0)
          : bonus;
      }, 0);
      const delta = voulu - (entite.auraKenshiBonus ?? 0);
      if (!delta) continue;
      entite.auraKenshiBonus = voulu;
      entite.atk = Math.max(0, entite.atk + delta);
    }
  }
}

/**
 * Compagnie (Eirik du Premier Serment) : « +1/+1 pour chaque autre créature
 * viking de son camp en jeu ». C'est un effet de **présence**, du même genre
 * que l'Aura ou la Malédiction : il monte quand un frère d'armes arrive et
 * retombe quand il tombe, sans jamais toucher les autres créatures.
 *
 * Trois règles, arrêtées avec le joueur :
 *   - **Eirik ne se compte pas** : seul sur la table, il reste le 2/2 imprimé ;
 *   - **son camp seulement** : un Viking adverse ne le nourrit jamais, comme
 *     l'aura Sable de Tarek ne renforce que son propre camp ;
 *   - **le type imprimé**, jamais le nom ni la couleur (même lecture que la
 *     Résonance : `cardHasPrintedType`).
 *
 * Comme les autres effets de présence, chaque entité ne retient que l'écart
 * qu'elle a déjà reçu (`compagnieBonusAtk` / `compagnieBonusDef`) : un renfort
 * temporaire, une arme ou la Furie gardent leurs propres comptes, et une
 * arrivée ne fait jamais dériver les statistiques déjà cumulées. Perdre la
 * Compagnie ne tue pas — la défense et les PV restent au plancher de 1.
 */
function compagnieEnJeu(duel, cote, entite, tribu) {
  const camp = duel[cote];
  if (!camp || !entite) return 0;
  return camp.creatures.filter((autre) => autre !== entite && autre.id !== entite.id
    && Number(autre.pv) > 0
    && (!duel.moba || mobaPartageVoie(duel.moba, autre.mobaLane, entite.mobaLane))
    && cardHasPrintedType(ficheCapacitesEntite(autre), tribu)).length;
}

function appliquerCompagnies(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel[cote].creatures) {
      const compagnie = entite?.silence ? null : ficheCapacitesEntite(entite)?.compagnie;
      if (!compagnie) continue;
      // Une créature morte n'est plus là : on ne rabote pas ses statistiques.
      // Elle riposte (Contre-attaque) avec l'attaque qu'elle avait au moment
      // du coup, et elle sera enterrée juste après.
      if (!(Number(entite.pv) > 0)) continue;
      const compte = compagnieEnJeu(duel, cote, entite, compagnie.tribu);
      const vouluAtk = compte * Math.max(0, Number(compagnie.atk) || 0);
      const vouluDef = compte * Math.max(0, Number(compagnie.def) || 0);
      const dejaAtk = Math.max(0, Number(entite.compagnieBonusAtk) || 0);
      const dejaDef = Math.max(0, Number(entite.compagnieBonusDef) || 0);
      if (vouluAtk === dejaAtk && vouluDef === dejaDef) continue;
      const gainAtk = vouluAtk - dejaAtk;
      const gainDef = vouluDef - dejaDef;
      entite.compagnieBonusAtk = vouluAtk;
      entite.compagnieBonusDef = vouluDef;
      entite.atk = Math.max(0, (Number(entite.atk) || 0) + gainAtk);
      entite.def = Math.max(1, (Number(entite.def) || 0) + gainDef);
      entite.pvMax = Math.max(1, (Number(entite.pvMax ?? entite.def) || 0) + gainDef);
      entite.pv = Math.max(1, (Number(entite.pv) || 0) + gainDef);
      const total = `${entite.atk}/${entite.def}`;
      duel.log.push(gainAtk + gainDef > 0
        ? `Compagnie : ${entite.name} grandit avec ses ${compte} frère${compte > 1 ? 's' : ''} d’armes (${total}).`
        : `Compagnie : ${entite.name} perd ses frères d’armes (${total}).`);
    }
  }
}

/**
 * Malédiction (La Barbe Noire, set Lettres de Marque) : tant que la source est
 * en jeu, **toutes les créatures du camp adverse** perdent 1 ATQ par source,
 * sans variante de puissance. Contrairement à l'Aura, il n'y a **aucune
 * adjacence** : le camp entier est touché, où que soient les cases, y compris
 * les créatures qui arrivent APRÈS la source. Le malus est un effet de
 * présence : il se lève dès que la dernière source quitte la table, et deux
 * sources cumulent leurs malus.
 *
 * Chaque entité ne retient que l'écart qu'elle a déjà reçu (`maledictionBonus`)
 * — même contrat que les Aura — afin qu'une arrivée, une mort ou un renfort ne
 * fasse jamais dériver les statistiques gagnées par ailleurs. L'attaque
 * retombe au plancher de 0 ; la défense n'est pas touchée (`-1/-0`), donc
 * perdre ou gagner la Malédiction ne tue jamais.
 */
function appliquerMaledictions(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    const opposant = autre(cote);
    const sources = duel[cote].creatures.filter((entite) => !entite.silence && entite.pv > 0
      && rpgCarteEvolution(ficheCapacitesEntite(entite), entite)?.malediction);
    // Une source vaut toujours -1/-0, même si une ancienne fiche portait un rang.
    const voulu = -sources.length;
    const camp = duel[opposant];
    const dejaMaudit = camp.creatures.some((entite) => (entite.maledictionBonus ?? 0) < 0);
    for (const entite of camp.creatures) {
      // La Malédiction est un effet de présence continu : elle ignore les
      // boucliers sans les consommer. Nettoyer aussi l'ancienne immunité
      // mémorisée dans les duels sauvegardés avant cette règle.
      delete entite.maledictionsVues;
      delete entite.maledictionsBloquees;
      const cible = estSite(entite) || entite.silence ? 0 : -sources.reduce((total, source) => {
        if (duel.moba && !mobaPartageVoie(duel.moba, source.mobaLane, entite.mobaLane)) return total;
        return total + 1;
      }, 0);
      const deja = entite.maledictionBonus ?? 0;
      if (cible === deja) continue;
      // On reconstitue l'attaque « nue » avant de réappliquer l'écart. Le
      // plancher de 0 ne doit pas faire oublier ce qui a vraiment été retiré :
      // un 1/1 maudit à 0 ATQ redevient un 1/1 quand la source part, pas un
      // 2/1. `maledictionBonus` retient donc l'écart EFFECTIVEMENT appliqué.
      const nue = entite.atk - deja;
      const prochaine = Math.max(0, nue + cible);
      entite.atk = prochaine;
      entite.maledictionBonus = prochaine - nue;
    }
    if (!dejaMaudit && voulu < 0) {
      duel.log.push(`Malédiction : toutes les créatures ${opposant === 'joueur' ? 'du joueur' : 'du sorcier'} perdent ${-voulu} ATQ.`);
    } else if (dejaMaudit && voulu === 0) {
      duel.log.push('La Malédiction se lève : les créatures retrouvent leur attaque.');
    }
  }
}

/**
 * Le Lien d'une arme : tant que l'ancre nommée par l'arme tient une place sur
 * la rangée du **même camp**, le porteur porte le bonus renforcé ; l'ancre
 * s'en va (morte, renvoyée, exilée), le bonus retombe à l'imprimé. Aucune
 * arme n'est jamais perdue : elle est seulement moins belle sans son mythe.
 *
 * Le calcul couvre les **deux** familles d'armes, parce qu'elles ne se posent
 * pas au même endroit : celle du prototype (`entite.arme`, une seule) et
 * l'arme-sort des magies (`entite.armes`, une liste — le Sabre maudit).
 * Braise et sable est une arme ordinaire, dans
 * `entite.arme`. Chacune a sa fiche : `bonus` pour la première famille,
 * `effet.atk/def` pour les armes-sorts.
 *
 * Comme les Auras, chaque entité ne retient que l'écart qu'elle a déjà reçu,
 * arme par arme (`lienArmesBonus`) — l'imprimé reste posé une fois pour toutes
 * par l'attachement, et ce module ne déplace que le supplément. Un écart
 * négatif ne descend jamais sous 1 PV : perdre le Lien ne tue personne.
 */
function appliquerLiensArmes(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    const champ = duel[cote].creatures;
    for (const entite of champ) {
      const deja = entite.lienArmesBonus ?? {};
      // Toutes les armes attachées, prototype et sorts mêlés : le registre ne
      // retient que celles qui portent un Lien.
      const portees = [];
      if (entite.arme?.carteId) portees.push(armeById(entite.arme.carteId));
      for (const id of entite.armes ?? []) portees.push(magieById(id));

      const suivant = {};
      let dAtk = 0;
      let dDef = 0;
      let correctionArmure = 0;
      let journal = null;
      for (const arme of portees) {
        const lien = arme ? lienDeCarte(arme) : null;
        if (!arme || !lien) continue;
        const base = arme.kind === 'arme'
          ? (arme.bonus ?? { atk: 0, def: 0 })
          : { atk: arme.effet?.atk ?? 0, def: arme.effet?.def ?? 0 };
        // Une arme du prototype renforce par `lien.bonus` ; une arme-sort
        // (Sabre maudit), qui se joue comme une magie, porte son renfort
        // dans `lien.effet` — les deux disent la même chose.
        const renfort = lien.bonus ?? lien.effet;
        if (!renfort || (renfort.atk === undefined && renfort.def === undefined)) continue;
        const actif = lienSatisfait(arme, champ, entite.carteId);
        const voulu = actif
          ? { atk: (renfort.atk ?? base.atk ?? 0) - (base.atk ?? 0), def: (renfort.def ?? base.def ?? 0) - (base.def ?? 0) }
          : { atk: 0, def: 0 };
        suivant[arme.id] = voulu;
        const avant = deja[arme.id] ?? { atk: 0, def: 0 };
        dAtk += (voulu.atk ?? 0) - (avant.atk ?? 0);
        dDef += (voulu.def ?? 0) - (avant.def ?? 0);
        if (entite.arme?.carteId === arme.id) {
          const ancienTotal = (base.def ?? 0) + (avant.def ?? 0);
          const nouveauTotal = (base.def ?? 0) + (voulu.def ?? 0);
          const ancienneArmure = armurePrototype(entite) ?? { max: Math.max(0, ancienTotal), restant: 0 };
          const prochainMax = Math.max(0, nouveauTotal);
          const variation = prochainMax - ancienneArmure.max;
          const prochainRestant = variation >= 0
            ? ancienneArmure.restant + variation
            : Math.max(0, ancienneArmure.restant + variation);
          correctionArmure += (prochainRestant - ancienneArmure.restant) - variation;
          entite.arme.armure = { max: prochainMax, restant: prochainRestant };
        }
        if (actif !== (avant.atk !== 0 || avant.def !== 0)) {
          journal = { arme, actif, base };
        }
      }
      // Un Lien qui n'a plus d'arme (arme brisée, remplacée) rend ce qu'il
      // avait prêté : le registre ne garde jamais un écart sans porteur.
      for (const [id, avant] of Object.entries(deja)) {
        if (suivant[id]) continue;
        dAtk -= avant.atk ?? 0;
        dDef -= avant.def ?? 0;
      }
      entite.lienArmesBonus = suivant;
      if (!dAtk && !dDef) continue;
      entite.atk = Math.max(0, entite.atk + dAtk);
      entite.pvMax = Math.max(1, (entite.pvMax ?? entite.def) + dDef);
      entite.def = Math.max(1, entite.def + dDef + correctionArmure);
      entite.pv = Math.max(1, entite.pv + dDef + correctionArmure);
      entite.def = Math.min(entite.def, entite.pv);
      if (!journal) continue;
      const { arme, actif, base } = journal;
      const renfort = arme.lien.bonus ?? arme.lien.effet;
      const total = actif ? { atk: renfort.atk ?? base.atk, def: renfort.def ?? base.def } : base;
      duel.log.push(actif
        ? `Lien — ${arme.name} se réveille sur ${entite.name} (${signeStat(total.atk)}/${signeStat(total.def)}).`
        : `Lien — ${entite.name} perd la faveur de ${arme.name} (${signeStat(total.atk)}/${signeStat(total.def)}).`);
    }
  }
}

/** Recalcule l'écart détenu par les sites, sans effacer les blessures ni
 * additionner les bonus à chaque rafraîchissement. Les sources se lisent sur
 * leur voie en Conquête ; les sites eux-mêmes ne sont pas des créatures. */
function appliquerAurasSites(duel) {
  const sources = ['joueur', 'sorcier'].flatMap((cote) => duel[cote].creatures
    .filter(rpgSiteEveille).map((entite) => ({ cote, entite, carte: ficheCapacitesEntite(entite) })));
  // La Structure vit hors du champ : sa faveur couvre toutes les voies, sans
  // rendre sa réserve attaquable ni modifier la portée des vrais Sites.
  if (structuresEvolutives(duel)) for (const cote of ['joueur', 'sorcier']) {
    const bonus = rpgBonusStructure(duel[cote].structure);
    if (bonus) sources.push({ cote, entite: duel[cote].structure, structure: true, effets: [bonus] });
  }
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel[cote].creatures) {
      if (estSite(entite) || !(entite.pv > 0)) continue;
      const ancien = entite.auraSites ?? { atk: 0, def: 0, gelCombatChance: 0 };
      const baseAtk = entite.atk - ancien.atk;
      const baseMax = (entite.pvMax ?? entite.def) - ancien.def;
      let atk = 0, def = 0, minimum = 0, gelCombatChance = 0, esquiveChance = 0, coupCritiqueChance = 0;
      for (const source of sources) {
        if (source.structure && entite.silence) continue;
        if (!source.structure && duel.moba && !mobaPartageVoie(duel.moba, source.entite.mobaLane, entite.mobaLane)) continue;
        for (const effet of source.effets ?? source.carte?.site?.effets ?? []) {
          if (effet.type !== 'buff' || Number(effet.tours) > 0 || (effet.cible === 'creatures-adverses' ? cote === source.cote : cote !== source.cote)
            || (effet.element && !cardColors(ficheCapacitesEntite(entite)).includes(effet.element))) continue;
          atk += effet.atk ?? 0;
          def += effet.def ?? 0;
          minimum = Math.max(minimum, effet.minimum ?? 0);
          gelCombatChance += Number(effet.gelCombatChance) || 0;
          esquiveChance += Number(effet.esquiveChance) || 0;
          coupCritiqueChance += Number(effet.coupCritiqueChance) || 0;
        }
      }
      const prochainAtk = Math.max(minimum, baseAtk + atk) - baseAtk;
      const prochainDef = Math.max(Math.max(1, minimum), baseMax + def) - baseMax;
      const deltaAtk = prochainAtk - ancien.atk, deltaDef = prochainDef - ancien.def;
      entite.auraSites = { atk: prochainAtk, def: prochainDef, gelCombatChance };
      entite.gelCombatChanceSite = gelCombatChance;
      if ((entite.esquiveChanceSite ?? 0) !== esquiveChance) {
        entite.esquiveChanceSite = esquiveChance;
        recalculerEsquive(entite);
      }
      if ((entite.coupCritiqueChanceSite ?? 0) !== coupCritiqueChance) {
        entite.coupCritiqueChanceSite = coupCritiqueChance;
        recalculerCoupCritique(entite);
      }
      if (!deltaAtk && !deltaDef) continue;
      entite.atk = Math.max(0, entite.atk + deltaAtk);
      entite.pvMax = Math.max(1, (entite.pvMax ?? entite.def) + deltaDef);
      entite.pv = Math.min(entite.pvMax, Math.max(1, entite.pv + deltaDef));
      entite.def = Math.min(entite.pv, Math.max(1, entite.def + deltaDef));
    }
  }
}

/**
 * Rafraîchit tous les effets de présence après un changement du champ de
 * bataille (arrivée, mort, renvoi, retour programmé) : l'aura Sable de Tarek
 * et l'égide d'Amani sur chaque camp, les auras « buff-autres » du Kenshi et
 * de Bou Jeloud, la Malédiction de la Barbe Noire, puis la Résonance de table.
 * Les Aura ne touchent plus que leurs voisins (`voisines`) ; la Malédiction et
 * la Résonance, elles, sont de camp entier / de table. Chaque mécanisme ne
 * pose que l'écart qu'il détient déjà — voir les commentaires de
 * `appliquerAuraSable`, `appliquerAuraAmani`, `appliquerAurasBuffAutres`,
 * `appliquerMaledictions` et `majResonance`.
 */
function rafraichirAuras(duel) {
  appliquerAurasSites(duel);
  appliquerAuraSable(duel, 'joueur');
  appliquerAuraSable(duel, 'sorcier');
  appliquerAuraAmani(duel, 'joueur');
  appliquerAuraAmani(duel, 'sorcier');
  appliquerAurasBuffAutres(duel);
  appliquerMaledictions(duel);
  // Le Lien d'une arme : il se lève et retombe avec son ancre, sur le même
  // rafraîchissement que les auras — une arrivée comme une mort le déplace.
  appliquerLiensArmes(duel);
  // La Compagnie se lit sur le champ de bataille (qui est là), pas sur les
  // statistiques : elle passe donc après les auras et avant la Résonance.
  appliquerCompagnies(duel);
  majResonance(duel);
  // La Furie suit l'écart entre la défense actuelle et la DEF de base
  // imprimée : une aura qui déplace les PV peut donc aussi l'allumer ou
  // l'éteindre, même sans changer ce seuil.
  synchroniserFuries(duel);
}

/** Les sites et les anciennes immunités explicites restent protégés.
 *  Le bouclier coloré n'interdit pas de cibler, attaquer ou bloquer. */
export function rpgEstProtegee(entite, element) {
  // Un Site n'est pas une cible légale, quelle que soit la couleur de la
  // source. Cette porte commune le protège aussi des zones et destructions.
  if (siteProtege(entite)) return true;
  const couleursSources = normaliserCouleurs(element);
  if (!entite || !couleursSources.length) return false;
  const immunite = armeCarteDe(entite)?.donne?.immunite;
  return Boolean(immunite && couleursSources.includes(immunite));
}

/** Les protections anti-effets ne couvrent que les effets imprimés d'arrivée,
 * de mort ou activés, pas les ripostes, capacités d'arme ou de combat. */
const estCapacite = (type) => type === 'capacite' || type === 'effet-creature';

export function rpgEstProtegeeDesSorts(entite, element, sourceType = 'magie') {
  if (!entite || sourceType !== 'effet-creature') return false;
  if (entite.protectionSorts) return true;
  const couleursSources = normaliserCouleurs(element);
  const couleursProtegees = normaliserCouleurs(entite.protectionSortsContre);
  return couleursSources.length > 0
    && couleursProtegees.some((couleur) => couleursSources.includes(couleur));
}

/** La réserve de bouclier du SORCIER (le pacte de la Tour oubliée) absorbe
 *  encore les dégâts avant les PV. Ce n'est pas la parade des créatures :
 *  celle-ci, décrite plus bas, bloque un sort au lieu d'encaisser des coups. */
function rpgInfligerSorcier(duel, cote, amount) {
  const camp = duel[cote];
  const degats = Math.max(0, amount);
  const absorbes = Math.min(camp.bouclier ?? 0, degats);
  camp.bouclier = Math.max(0, (camp.bouclier ?? 0) - absorbes);
  const recus = degats - absorbes;
  camp.pv -= recus;
  // Compteur des dégâts RÉELS encaissés : la vie perdue, bouclier dévoré
  // mis à part. Il ne dépend plus de l'écart au maximum — la vie peut
  // dépasser 25 et le maximum suit, l'écart ne dirait plus rien.
  camp.degatsRecus = (camp.degatsRecus ?? 0) + recus;
  return { recus, absorbes };
}

let uid = 0;
const nextId = () => { uid += 1; return `entite-${uid}`; };

/** Une simulation synchrone ne doit pas consommer d'identifiants de la vraie
 * partie. Restaurer aussi en cas d'exception, sans toucher à l'état du duel. */
export function rpgAvecCompteurEntitesIsole(simuler) {
  const avant = uid;
  try { return simuler(); } finally { uid = avant; }
}

export function rpgSyncCompteurEntites(duel) {
  if (!duel) return 0;
  let plusHaut = Number(duel.prochainUid) || 0;
  for (const camp of [duel.joueur, duel.sorcier]) {
    if (!camp) continue;
    for (const liste of [camp.creatures, camp.terrains, camp.retoursProgrammes]) {
      if (!Array.isArray(liste)) continue;
      for (const item of liste) {
        const brut = item?.id ?? item?.entite?.id ?? '';
        const match = String(brut).match(/^entite-(\d+)$/);
        if (match) plusHaut = Math.max(plusHaut, Number(match[1]));
      }
    }
  }
  for (const attente of [duel.renfortChoixEnAttente, duel.mobaRechercheEnAttente, ...(duel.renfortsChoixFiles ?? [])]) {
    const match = String(attente?.placementRetour?.entite?.id ?? '').match(/^entite-(\d+)$/);
    if (match) plusHaut = Math.max(plusHaut, Number(match[1]));
  }
  uid = plusHaut;
  duel.prochainUid = plusHaut;
  return plusHaut;
}

export function rpgNoterCompteurEntites(duel) {
  if (!duel) return 0;
  duel.prochainUid = Math.max(Number(duel.prochainUid) || 0, uid);
  return duel.prochainUid;
}

function creerEntiteCreature(carte, duel) {

  return {
    id: nextId(),
    carteId: carte.id,
    ...(carte.evolution ? { niveauEvolution: 1 } : {}),
    largeurCases: largeurCarteDuel(duel, carte),
    kind: carte.kind ?? 'creature',
    // Sites et structures occupent une case sans combattre. Seuls les Sites
    // en fouille sont protégés ; une structure est exposée dès sa pose.
    site: carte.kind === 'site',
    indestructible: carte.kind === 'site' && !carte.structure,
    siteEveille: Boolean(carte.structure),
    // Créature-jeton : créée par un effet, sans carte en main ni coût payé.
    // Elle se bat comme les autres, mais ne retourne jamais dans une main.
    jeton: Boolean(carte.jeton),
    name: carte.name,
    atk: carte.atk,
    def: carte.def,
    pv: carte.def,
    pvMax: carte.def,
    // 0 = pas de parade, 1 = une parade prête. Il n'y en a jamais
    // plus d'une : voir `briserBouclier` et le `case 'bouclier'`.
    bouclier: carte.bouclierInitial ? 1 : 0,
    bouclierLumiere: false,
    // Une parade déjà tombée reste lisible dans l'aperçu (pastille et texte
    // grisés) jusqu'à ce qu'une nouvelle parade la remplace.
    bouclierEpuise: false,
    auraSableBonus: 0,
    auraAmaniBonus: 0,
    boualemContresortDisponible: carte.id === 'boualem',
    esquive: Boolean(carte.esquive),
    esquiveChance: carte.esquive ? RPG_ESQUIVE_CHANCE : 0,
    esquiveSansBase: true,
    // Contre-attaque (Tojiro, Eirik) : la créature rend chaque coup porté
    // CONTRE elle — Attaque ciblée, capacité qui la cible, sort qui la désigne —
    // même quand une Esquive a annulé les blessures.
    contreAttaque: Boolean(carte.contreAttaque),
    // Le surcoût du porteur d’une arme (le Grappin d’abordage) : le mana déjà
    // payé ne change pas, mais le **coût que vaut la créature en jeu** grimpe
    // tant que l’arme tient (voir `rpgCoutEntite`) — seuil d’Abordage à
    // l’attachement et plafonds de coût le lisent.
    coutBonusArme: 0,
    rapidite: Boolean(carte.rapidite),
    rapiditeAccordee: false,
    malInvocation: carte.kind !== 'site',
    interditePremierTour: Boolean(duel?.premierTour),
    coupRapide: Boolean(carte.coupRapide),
    // « À distance » : la créature se bat au fond du champ et frappe à
    // portée — elle rend son coup sans en recevoir (voir l'échange de
    // combat). La ligne, elle, se lit sur la case (`rpgLignes.js`).
    distance: Boolean(carte.distance),
    coupCritique: carte.coupCritique ? { ...carte.coupCritique } : null,
    envol: Boolean(carte.envol),
    volDeVie: Boolean(carte.volDeVie),
    infiltration: Boolean(carte.infiltration),
    clairvoyance: Boolean(carte.clairvoyance),
    // Furie : l'état visible et la seule part d'attaque qu'il a ajoutée. Le
    // bonus est compté à part pour pouvoir le retirer sans toucher aux
    // autres renforts quand la créature retrouve sa DEF de base.
    furieDeclenchee: false,
    furieBonusAtk: 0,
    // Overkill (le Serpent du monde) : comme le Piétinement — bloqué, il fait
    // passer au sorcier défenseur la force qui dépasse ses bloqueurs.
    // `overkillTemporaire` compte les prêts encore actifs (le Mur de
    // boucliers) sans écraser l'Overkill imprimé ou celui d'une arme.
    overkill: Boolean(carte.overkill),
    overkillTemporaire: 0,
    fauchage: Boolean(carte.fauchage),
    coupRapideTemporaire: 0,
    coupCritiqueTemporaire: 0,
    // Protection contre les sorts de réponse et les sorcelleries (le Serpent du
    // monde) : aucun sort ne peut la cibler ni la blesser — les capacités,
    // armes et attaques passent normalement.
    protectionSorts: Boolean(carte.protectionSorts),
    protectionSortsContre: carte.protectionSortsContre ?? null,
    tenaciteDisponible: Boolean(carte.tenacite),
    protection: carte.protection ? {
      contre: carte.protection.contre,
      // Un bouclier coloré ne tombe que lorsqu'un sort adverse le brise.
      toursRestants: Infinity,
    } : null,
    // Interdits de combat (le venin de la Vipère, la lune dévorée de
    // Bakunawa) : tours du contrôleur qui restent à couvrir, comme le gel —
    // l'un interdit d'attaquer, l'autre de bloquer.
    etourdissementToursRestants: 0,
    empecheAttaqueToursRestants: 0,
    empecheBlocageToursRestants: 0,
    // La morsure du venin (la Vipère de verre) : `{ atk, def, toursRestants }`
    // — les chiffres retirés par la morsure et le temps qu'il lui reste à
    // ronger. Elle s'efface avec l'interdit d'attaquer (voir `rpgFinDeTour`).
    venin: null,
    // Poison du Scorpion : 1 PV au début des deux prochains tours du
    // contrôleur. Une nouvelle blessure remet la durée à deux (sans empiler).
    poison: null,
    // Dégradation : deux pertes permanentes de -1/-1, sans cumul de doses.
    degradation: null,
    degradationMalus: { atk: 0, def: 0 },
    // Brûlure (effet d'élément de la Braise) : 1 PV au début de chaque tour du
    // contrôleur, et aucun soin ne l'éteint — jusqu'à la mort.
    brulure: false,
    // Compte à rebours des Heures : `{ restants, effet }`, décompté
    // au début de chaque tour du contrôleur (`resoudreHeures`).
    heures: null,
    ready: true,
    attaquee: false,
    resonance: 0,
    honneur: Math.max(0, Number(carte.honneur) || 0),
    // Le Tribut (set Ténèbres) : transfert de vie au contact du sorcier
    // adverse — `declencherTributs`, même voie de bilans que le Butin.
    tribut: Math.max(0, Number(carte.tribut) || 0),
    // La cale du capteur : `{ carteId, name, entite }` — la créature adverse
    // prise vive, détenue face visible, une seule place, `null` si vide. La
    // prisonnière ne figure plus dans `camp.creatures` : sa case est libre.
    enCale: null,
    // Bonus conditionnel d'une cale occupée (le Hollandais volant). Le delta est
    // mémorisé séparément afin de disparaître sans effacer les autres buffs.
    caleCombleBonusAtk: 0,
    butin: Boolean(carte.butin),
    // Malédiction (La Barbe Noire) : l'écart d'attaque déjà retiré par les
    // sources adverses en jeu. Chaque entité ne retient que SON écart, pour
    // qu'une arrivée, une mort ou un renfort ne fasse pas dériver les chiffres.
    maledictionBonus: 0,
    // La Cargaison (set Lettres de Marque) : combien de cartes le propriétaire
    // pioche quand cette créature meurt ou est prise en cale.
    cargaison: Math.max(0, Number(carte.cargaison) || 0),
    // Gel (la Poigne de givre, le Verglas) : tours du contrôleur qui restent
    // à couvrir — la créature ni n'attaque ni ne bloque tant que c'est > 0.
    gelToursRestants: 0,
    // Blocage forcé (l'Appât de la meute, l'Embuscade) : la créature marquée
    // doit bloquer si elle le peut. `par` : le camp du lanceur (seule SA
    // prochaine attaque la concerne) ; `portee` : 'attaque' (le marqueur vit
    // jusqu'à la prochaine attaque du lanceur) ou 'tour' (il meurt avec le
    // tour en cours).
    blocageForce: null,
    // Mur (Tours de défense) : ne peut ni attaquer ni être équipée.
    mur: Boolean(carte.mur),
    // Interdiction d'attaquer seule (le Drakkar) : à la différence d'un Mur,
    // la créature peut toujours bloquer et porter une arme.
    nePeutPasAttaquer: Boolean(carte.nePeutPasAttaquer),
    // Doit bloquer (Tours de défense) : cette créature doit bloquer chaque tour
    // si possible, de manière permanente (pas comme blocageForce qui est temporaire).
    doitBloquer: Boolean(carte.doitBloquer),
    // Priorité d'attaque rapide (Tours de défense) : les créatures adverses
    // avec Attaque rapide doivent attaquer cette tour en priorité.
    prioriteAttaqueRapide: Boolean(carte.prioriteAttaqueRapide),
    defenseur: estDefenseur(carte),
    // L'arme attachée (`{ carteId }`), ou null : une seule par créature.
    // Bonus et mot-clé sont déjà fondus dans les champs ci-dessus (atk, def,
    // pv, esquive, envol…) ; la fiche se relit par `armeById` quand il faut
    // les retirer (remplacement) ou faire tomber l'arme au cimetière.
    arme: null,
    // Éphémère (Ifrit des ergs, jetons Serpent) : détruit à la fin du tour qui
    // l'a vu naître. Le drapeau `detruireFinDuTour` est lu par `detruireEphemeres`.
    detruireFinDuTour: Boolean(carte.ephemere || carte.detruireFinDuTour),
  };
}

/** Reconstruct the printed/evolved baseline plus carried equipment. Silence
 * removes positive grants but leaves hostile stat reductions and conditions. */
function appliquerSilenceCreature(duel, cote, entite) {
  if (!entite || entite.silence || !(entite.pv > 0)) return false;
  const carte = ficheCapacitesEntite(entite);
  const forme = rpgFormeEvolution(carte, entite) ?? carte ?? {};
  const protectionEquipement = entite.protection?.sourceArme ? entite.protection : null;
  const pertePv = Math.max(0, Number(entite.pvMax ?? entite.def) - Number(entite.pv ?? 0));
  const armes = [];
  const prototype = armeCarteDe(entite);
  if (prototype) armes.push({ carte: prototype, bonus: bonusArmeDuMode(duel, prototype) ?? prototype.bonus ?? {}, donne: prototype.donne ?? {} });
  for (const id of entite.armes ?? []) {
    const arme = ancienneArmeAttachee(id);
    if (arme?.effet?.type === 'arme') armes.push({ carte: arme, bonus: arme.effet, donne: arme.donne ?? {} });
  }
  const portes = new Set(armes.map(({ carte: arme }) => arme.id));
  let equipAtk = armes.reduce((somme, item) => somme + (Number(item.bonus.atk) || 0), 0);
  let equipDef = armes.reduce((somme, item) => somme + (Number(item.bonus.def) || 0), 0);
  for (const [id, bonus] of Object.entries(entite.lienArmesBonus ?? {})) {
    if (!portes.has(id)) continue;
    equipAtk += Number(bonus.atk) || 0;
    equipDef += Number(bonus.def) || 0;
  }

  // Keep negative timed spell effects, but discard the positive grants and
  // temporary keywords they shared a record with.
  let malusAtk = Math.min(0, Number(entite.venin?.atk) || 0) + (entite.degradationMalus?.atk ?? 0);
  let malusDef = Math.min(0, Number(entite.venin?.def) || 0) + (entite.degradationMalus?.def ?? 0);
  for (const camp of ['joueur', 'sorcier']) {
    const conserves = [];
    for (const entry of duel[camp].bonusTemporaires ?? []) {
      if (entry.entiteId !== entite.id) { conserves.push(entry); continue; }
      const atk = Math.min(0, Number(entry.atk) || 0);
      const def = Math.min(0, Number(entry.def) || 0);
      const defDelta = Object.hasOwn(entry, 'defDelta')
        ? Math.min(0, Number(entry.defDelta) || 0) : null;
      const pvDelta = Math.min(0, Number(entry.pvDelta ?? entry.def) || 0);
      if (!atk && !def && !defDelta && !pvDelta) continue;
      const conserve = { ...entry, atk, def, pvDelta, tribut: 0, overkill: 0, envol: 0,
        volDeVie: 0, coupRapide: 0, coupCritique: 0, bouclier: 0 };
      if (defDelta !== null) conserve.defDelta = defDelta;
      conserves.push(conserve);
      malusAtk += atk;
      malusDef += def;
    }
    duel[camp].bonusTemporaires = conserves;
  }

  const imprimeAtk = Math.max(0, Number(forme.atk ?? carte?.atk) || 0);
  const imprimeDef = Math.max(1, Number(forme.def ?? carte?.def) || 1);
  const pvMax = Math.max(1, imprimeDef + equipDef + malusDef);
  entite.atk = Math.max(0, imprimeAtk + equipAtk + malusAtk);
  entite.pvMax = pvMax;
  entite.pv = Math.max(1, Math.min(pvMax, pvMax - pertePv));
  entite.def = Math.min(pvMax, entite.pv);
  entite.silence = true;

  // Continuous effects recalculate from these ledgers; zeroing them prevents
  // a later aura refresh from restoring a suppressed grant.
  entite.auraSableBonus = entite.auraAmaniBonus = entite.auraKenshiBonus = 0;
  entite.auraSites = { atk: 0, def: 0 };
  entite.maledictionBonus = entite.resonance = entite.resonanceDefense = 0;
  entite.resonanceParGroupe = {}; entite.resonancesVues = []; entite.resonancesBloquees = [];
  entite.compagnieBonusAtk = entite.compagnieBonusDef = entite.caleCombleBonusAtk = 0;
  entite.furieDeclenchee = false; entite.furieBonusAtk = 0;
  entite.rapiditeAccordee = false; entite.infiltrationTour = false; entite.infiltrationToursRestants = 0;
  entite.volDeVieTemporaire = entite.envolTemporaire = entite.overkillTemporaire = 0;
  entite.coupRapideTemporaire = entite.coupCritiqueTemporaire = 0;
  entite.bouclierLumiere = false; entite.bouclierDuSort = false;
  entite.defenseurAccorde = false; entite.provocation = false; entite.tenaciteDisponible = false;
  entite.honneur = 0; entite.cargaison = 0;
  entite.rapidite = entite.distance = false;
  entite.coupRapide = armes.some((item) => item.donne.coupRapide || item.bonus.coupRapide);
  entite.envol = armes.some((item) => item.donne.envol || item.bonus.envol);
  entite.volDeVie = armes.some((item) => item.donne.volDeVie || item.bonus.volDeVie);
  entite.infiltration = armes.some((item) => item.donne.infiltration || item.bonus.infiltration);
  entite.clairvoyance = armes.some((item) => item.donne.clairvoyance || item.bonus.clairvoyance);
  entite.overkill = armes.some((item) => item.donne.overkill || item.bonus.overkill);
  entite.fauchage = armes.some((item) => item.donne.fauchage || item.bonus.fauchage);
  entite.contreAttaque = armes.some((item) => item.donne.contreAttaque || item.bonus.contreAttaque);
  entite.tribut = armes.reduce((total, item) => total + (Number(item.donne.tribut) || 0), 0);
  entite.butin = false; entite.mur = false; entite.nePeutPasAttaquer = false;
  entite.doitBloquer = false; entite.prioriteAttaqueRapide = false;
  entite.protectionSorts = false; entite.protectionSortsContre = null;
  entite.protection = protectionEquipement;
  entite.protectionAvantArme = null;
  entite.bouclier = Math.max(0, Number(entite.arme?.bouclier) || 0);
  entite.bouclierEpuise = false;
  entite.defenseur = false;
  entite.coupCritique = calculerCoupCritique(entite, 0);
  recalculerVolDeVie(entite);
  recalculerEsquive(entite);
  return true;
}

/** Silence ends when the presence leaves play; a captured return is a new presence. */
function terminerSilenceNouvellePresence(duel, entite) {
  if (!entite?.silence) return false;
  delete entite.silence;
  // The old grants were neutralized, not banked. Restore only the printed form
  // and currently carried equipment; any lost temporary spell bonus stays lost.
  const carte = ficheCapacitesEntite(entite);
  const forme = rpgFormeEvolution(carte, entite) ?? carte ?? {};
  entite.rapidite = Boolean(forme.rapidite);
  entite.distance = Boolean(forme.distance);
  entite.coupRapide = Boolean(forme.coupRapide);
  entite.envol = Boolean(forme.envol);
  entite.volDeVie = Boolean(forme.volDeVie);
  entite.infiltration = Boolean(forme.infiltration) && !entite.infiltrationImprimeeConsommee;
  entite.clairvoyance = Boolean(forme.clairvoyance);
  entite.overkill = Boolean(forme.overkill);
  entite.fauchage = Boolean(forme.fauchage);
  entite.contreAttaque = Boolean(forme.contreAttaque);
  entite.tribut = Math.max(0, Number(forme.tribut) || 0);
  entite.butin = Boolean(forme.butin);
  entite.mur = Boolean(forme.mur); entite.nePeutPasAttaquer = Boolean(forme.nePeutPasAttaquer);
  entite.doitBloquer = Boolean(forme.doitBloquer); entite.prioriteAttaqueRapide = Boolean(forme.prioriteAttaqueRapide);
  entite.defenseur = estDefenseur(forme);
  entite.protectionSorts = Boolean(forme.protectionSorts);
  entite.protectionSortsContre = forme.protectionSortsContre ?? null;
  entite.honneur = Math.max(0, Number(forme.honneur) || 0);
  entite.cargaison = Math.max(0, Number(forme.cargaison) || 0);
  entite.tenaciteDisponible = Boolean(forme.tenacite);
  recalculerCoupCritique(entite, 0); recalculerVolDeVie(entite); recalculerEsquive(entite);
  return true;
}
/** La fiche de l'arme portée par une entité, ou null. */
function armeCarteDe(entite) {
  return entite?.arme ? armeById(entite.arme.carteId) : null;
}

/** La protection contre les tirs ne se cumule pas si elle vient à la fois
 *  d'une créature et de son équipement : chaque coup À distance perd 1 dégât. */
export function rpgReductionDegatsDistance(cible) {
  if (!cible) return 0;
  const reductionCreature = cible.silence
    ? 0 : Math.max(0, Number(ficheCapacitesEntite(cible)?.reductionDegatsDistance) || 0);
  const reductionEquipement = armesPortees(cible).reduce((maximum, armeId) =>
    Math.max(maximum, Number(armeById(armeId)?.donne?.reductionDegatsDistance) || 0), 0);
  return Math.max(reductionCreature, reductionEquipement);
}

/** Calcule les dégâts effectifs d'un coup, après la réduction par coup des
 *  créatures À distance. Les dégâts de capacités et de magies ne sont pas visés. */
export function rpgDegatsApresReductionDistance(cible, source, amount) {
  const degats = Math.max(0, Number(amount) || 0);
  if (!degats || !source?.distance) return degats;
  return Math.max(0, degats - rpgReductionDegatsDistance(cible));
}

/**
 * LE COUP CRITIQUE CUMULABLE.
 *
 * Les sources sont la fiche imprimée, les armes-sorts (Sabre maudit),
 * les armes ordinaires et les bonus temporaires du Serment de la forge. Elles
 * s'**additionnent** — 8 % + 8 % = 16 %
 * — et le multiplicateur retenu est le plus fort (×4).
 *
 * Avant ce calcul, une arme **écrasait** la valeur imprimée : équiper
 * Kagutsuchi d'un Sabre maudit le faisait passer de ×4 à ×2. Le cumul répare
 * la perte avant d'ajouter quoi que ce soit, et il se recalcule à chaque
 * changement d'équipement (attachement, bris d'arme, retrait) : une arme
 * détruite rend sa part de chance, pas celle de ses voisines.
 */
// Les parties sauvegardées avant le changement peuvent encore porter un
// Sabre dans l'ancien tableau d'armes-magies. Ne pas en faire une magie jouable.
function ancienneArmeAttachee(id) {
  if (id !== 'sabre-maudit') return magieById(id);
  const carte = armeById(id);
  return carte && { ...carte, effet: { type: 'arme', ...carte.bonus, ...carte.donne } };
}

function calculerCoupCritique(entite, temporaire = entite?.coupCritiqueTemporaire) {
  const carte = ficheCapacitesEntite(entite);
  const fiche = rpgFormeEvolution(carte, entite)?.coupCritique ?? carte?.coupCritique ?? null;
  let chance = 0;
  let fois = 0;
  const ajouter = (chanceSource, foisSource) => {
    const valeur = Number(chanceSource) || 0;
    if (valeur <= 0) return;
    chance += valeur;
    fois = Math.max(fois, Number(foisSource) || 2);
  };
  if (fiche && !entite?.silence) ajouter(fiche.chance ?? RPG_COUP_CRITIQUE_CHANCE, fiche.fois ?? RPG_COUP_CRITIQUE_FOIS);
  ajouter(entite?.silence ? 0 : temporaire, 2);
  for (const id of entite?.armes ?? []) {
    const arme = ancienneArmeAttachee(id);
    if (arme?.effet?.type === 'arme' && arme.effet.coupCritique) ajouter(arme.effet.coupCritique, 2);
  }
  // Les armes du prototype contribuent elles aussi au cumul des critiques.
  const prototype = armeCarteDe(entite);
  if (prototype?.donne?.coupCritique) {
    const critique = prototype.donne.coupCritique;
    ajouter(critique.chance ?? critique, critique.fois ?? 2);
  }
  ajouter(entite?.coupCritiqueChanceSite, 2);
  if (!chance) return null;
  // Arrondit les sommes avant la comparaison avec le jet.
  return { chance: Math.min(1, Math.round(chance * 1e12) / 1e12), fois };
}

/** Une créature est **blessée** quand ses PV sont sous son maximum : c'est la
 * définition que lit le joueur sur la carte. Les Sites ne sont pas des
 * créatures de combat et le sorcier n'a pas de PV de créature — ni l'un ni
 * l'autre ne déclenche la garantie du Coup critique. Une vieille sauvegarde
 * sans `pvMax` retombe sur la DEF imprimée. */
export function creatureBlessee(cible) {
  if (!cible || estSite(cible)) return false;
  const pv = Number(cible.pv);
  const plafond = Number(cible.pvMax ?? cible.def ?? cible.pv);
  return Number.isFinite(pv) && Number.isFinite(plafond) && pv < plafond;
}

/** Vrai dès qu'une des créatures frappées est déjà blessée. Un attaquant peut
 *  frapper plusieurs bloqueurs : c'est la même règle qui vaut pour chacun. */
function frappeUneCreatureBlessee(cibles) {
  if (!cibles) return false;
  return (Array.isArray(cibles) ? cibles : [cibles]).some(creatureBlessee);
}

/** Le journal dit quand le critique n'a pas été tiré. */
function libelleCritique(nom, fois, garanti = false, cible = null) {
  return cible
    ? `Coup critique${garanti ? ' garanti' : ''} : ${nom} frappe ${cible} ${fois} fois !`
    : `Coup critique${garanti ? ' garanti' : ''} : ${nom} frappe ${fois} fois !`;
}

// Les sauvegardes conservent les taux calculés sur chaque présence. Ne
// migrer que les valeurs reconnaissables comme anciens taux imprimés ; les
// réglages spécifiques de scénarios restent intacts. Les bonus temporaires
// restent dans leur carnet d'origine pour que leur expiration soit exacte.
export function rpgCritiqueEffectif(duel, entite) {
  const cfg = entite?.coupCritique;
  if (!cfg) return cfg;
  const entries = ['joueur', 'sorcier'].flatMap((cote) => duel?.[cote]?.bonusTemporaires ?? [])
    .filter((entry) => entry.entiteId === entite.id && [0.15, 0.25].includes(entry.coupCritique));
  const temporaire = Number(entite.coupCritiqueTemporaire) || 0;
  const actuel = calculerCoupCritique(entite, temporaire);
  if (!actuel) return cfg;
  const permanent = Math.max(0, actuel.chance - temporaire);
  const ancien = [0.15, 0.25].some((taux) => Math.abs(cfg.chance - Math.min(1, permanent / 0.08 * taux + temporaire)) < 1e-9);
  if (!ancien && !entries.length) return cfg;
  const nouveauTemporaire = temporaire + entries.reduce((s, entry) => s + 0.08 - entry.coupCritique, 0);
  return calculerCoupCritique(entite, Math.max(0, nouveauTemporaire)) ?? cfg;
}

/** Récompense les présences qui ont réellement survécu, après les morts et
 * leurs effets. Ne sauve jamais une créature à 0 PV et ne soigne pas les
 * anciennes blessures : +1 DEF augmente aussi de 1 les PV actuels/maximaux. */
function croissanceApresCombat(duel, combattants) {
  for (const [cote, entite, adversaire] of combattants) {
    const bonus = ficheCapacitesEntite(entite)?.croissanceSurvieCombat;
    if (!bonus || !adversaire || estSite(adversaire) || !(entite.pv > 0)
      || !duel[cote].creatures.includes(entite)) continue;
    const atk = bonus.atk ?? 0, def = bonus.def ?? 0;
    entite.atk += atk;
    entite.def += def;
    entite.pv += def;
    entite.pvMax = (entite.pvMax ?? entite.pv - def) + def;
    duel.log.push(`${entite.name} survit au combat et gagne +${atk}/+${def} de façon permanente.`);
  }
}

/** Nature sauvage grandit quand sa porteuse détruit une créature. La référence
 *  de source survit au retrait simultané des victimes, mais une porteuse morte,
 *  partie ou silencée au moment du déclenchement ne reçoit rien. */
function croissanceNatureSauvageApresMeurtre(duel, tueur, victime) {
  if (!victime || estSite(victime)) return false;
  const cote = tueur?.cote;
  const id = tueur?.id ?? tueur?.entiteId;
  if (!['joueur', 'sorcier'].includes(cote) || !id) return false;
  const porteuse = duel[cote]?.creatures.find((entite) => entite.id === id);
  if (!porteuse || !(porteuse.pv > 0) || !ficheCapacitesEntite(porteuse)?.natureSauvage) return false;
  porteuse.atk += 1;
  porteuse.def += 1;
  porteuse.pv += 1;
  porteuse.pvMax = (porteuse.pvMax ?? porteuse.pv - 1) + 1;
  duel.log.push(`Nature sauvage : ${porteuse.name} tue ${victime.name} et gagne +1/+1 de façon permanente.`);
  return true;
}

/** Bonus conditionnel par adversaire, sans modifier les statistiques en jeu. */
function bonusAttaqueContreType(entite, cibles) {
  if (estNeutraliseeEnCombat(entite)) return 0;
  const regle = ficheCapacitesEntite(entite)?.bonusContreType;
  const adversaires = Array.isArray(cibles) ? cibles : [cibles];
  return regle && adversaires.some((cible) => cible && cardHasPrintedType(cible.carteId, regle.type))
    ? Math.max(0, Number(regle.atk) || 0) : 0;
}

/** Une seule chance par frappe, garantie sans tirage contre une créature
 * déjà blessée ; contre le sorcier, le tirage normal s'applique. */
function tirerCoupCritique(duel, entite, base, rng, cibles = null) {
  const cibleCreature = (Array.isArray(cibles) ? cibles : [cibles]).some((cible) => cible && !estSite(cible));
  const critiqueInfiltre = Boolean(entite?.infiltration && cibleCreature
    && ficheCapacitesEntite(entite)?.critiqueEnInfiltration);
  const cfg = rpgCritiqueEffectif(duel, entite) ?? (critiqueInfiltre ? { fois: RPG_COUP_CRITIQUE_FOIS } : null);
  if (!base || !cfg) return { force: base, critique: false, fois: 1, garanti: false };
  const garanti = critiqueInfiltre || frappeUneCreatureBlessee(cibles);
  if (!garanti && rng() >= (cfg.chance ?? RPG_COUP_CRITIQUE_CHANCE)) {
    return { force: base, critique: false, fois: 1, garanti: false };
  }
  const fois = cfg.fois ?? RPG_COUP_CRITIQUE_FOIS;
  return { force: base * fois, critique: true, fois, garanti };
}

function recalculerCoupCritique(entite) {
  entite.coupCritique = calculerCoupCritique(entite);
}

/**
 * L'ESQUIVE SE CUMULE — chaque source ajoute ses 8 %.
 *
 * Une créature qui imprime Esquive ET porte une arme qui la donne (la
 * Cuirasse de sel) cumule ces sources : deux protections valent deux
 * protections, comme deux coups critiques valent deux coups critiques. Une
 * créature sans source n'esquive jamais. Le plafond reste 100 %.
 *
 * `entite.esquive` demeure le drapeau lu par l'IA et les aperçus ; c'est
 * `entite.esquiveChance` que `tenterEsquive` jette réellement.
 */
function calculerEsquive(entite) {
  if (!entite) return 0;
  let chance = 0;
  const fiche = ficheCapacitesEntite(entite);
  if (!entite.silence && fiche?.esquive) chance += RPG_ESQUIVE_CHANCE;
  // Les armes-sorts attachées vivent dans `entite.armes` ; leur Lien peut
  // prêter l'Esquive aussi (lire `donne` **après** fusion du Lien).
  for (const id of entite.armes ?? []) {
    const arme = magieById(id);
    if (arme?.donne?.esquive) chance += RPG_ESQUIVE_CHANCE;
  }
  const prototype = armeCarteDe(entite);
  if (prototype?.donne?.esquive) chance += RPG_ESQUIVE_CHANCE;
  chance += Number(entite.esquiveChanceSite) || 0;
  return Math.min(1, chance);
}

/** Taux utilisable aussi par les aperçus et l'IA sur une partie restaurée. */
export function rpgChanceEsquive(entite) {
  if (!entite || estEtourdie(entite)) return 0;
  // Parties sauvegardées avant la règle : leur taux peut contenir l'ancienne
  // base de 8 % ou d'anciens barèmes. Seules les sources réelles comptent.
  if (!entite.esquiveSansBase || !Number.isFinite(entite.esquiveChance)) return calculerEsquive(entite);
  return Math.min(1, Math.max(0, entite.esquiveChance));
}

function recalculerEsquive(entite) {
  if (!entite) return;
  const chance = calculerEsquive(entite);
  entite.esquive = chance > 0;
  entite.esquiveChance = chance;
  entite.esquiveSansBase = true;
}

/** Bouclier à usage unique : le premier sort ou effet de créature adverse
 * qui atteint le porteur est bloqué. Une zone épargne seulement le porteur ;
 * les attaques et effets alliés passent. Un bouclier ne se cumule pas. */
export function rpgBouclierEstActif(entite) {
  return (entite?.bouclier ?? 0) > 0;
}

/**
 * Fait tomber la parade d'une créature et rend la valeur encore affichée
 * avant sa chute (l'impact visuel de l'égide s'en sert). La part prêtée par
 * une arme (`entite.arme.bouclier`) tombe avec elle : un changement d'arme
 * ne réarme pas la parade.
 */
function briserBouclier(entite) {
  const montant = Math.max(0, Number(entite.bouclier) || 0);
  entite.bouclier = 0;
  entite.bouclierDefenseAjoute = false;
  if (entite.arme?.bouclier) entite.arme.bouclier = 0;
  if (!entite.bouclierLumiere) entite.bouclierEpuise = true;
  return montant;
}

/** Bloque une composante hostile sur une créature ; les autres cibles
 * d'une zone restent affectées. Le camp de la source doit être connu. */
function paradeZoneBloque(duel, entite, sourceType, campCible, campLanceur, sourceElement = null) {
  if (!entite || !['capacite', 'effet-creature'].includes(sourceType)) return false;
  if (!campCible || !campLanceur || campCible === campLanceur) return false;
  // Le bouclier général intercepte en premier si les deux sont présents.
  if (rpgBouclierEstActif(entite)) {
    briserBouclier(entite);
    duel.log.push(`Le bouclier de ${entite.name} encaisse la vague et tombe.`);
    return true;
  }
  if (sourceType === 'effet-creature' && bouclierColoreCorrespond(entite, sourceElement)) {
    briserBouclierColore(duel, entite);
    return true;
  }
  return false;
}

function bouclierColoreCorrespond(entite, couleurs) {
  return Boolean(entite?.protection && normaliserCouleurs(entite.protection.contre)
    .some((couleur) => normaliserCouleurs(couleurs).includes(couleur)));
}

function briserBouclierColore(duel, entite) {
  const couleurs = labelCouleursProtection(entite.protection.contre);
  entite.protection = null;
  duel.log.push(`Le bouclier de ${couleurs} de ${entite.name} bloque l’effet et se brise.`);
}

/**
 * Attache une arme à une créature : le bonus et le mot-clé donné se fondent
 * dans ses champs, comme une aura permanente mais personnelle. Le +défense
 * grandit PV max et PV présents du même montant (la créature se tient mieux
 * debout) ; les retirer ne tuera jamais (plancher 1, comme la Résonance).
 * Une seule arme par créature : attacher la nouvelle envoie l'ancienne au
 * cimetière du même camp.
 */
/**
 * Le coût que vaut une créature **en jeu** : son coût imprimé plus le
 * surcoût de l’arme qu’elle porte (le Grappin d’abordage : +1 tant qu’il est
 * attaché), plus +1 par niveau d'évolution gagné (niveau 2 = +1, niveau 3 = +2).
 * C’est ce chiffre que lisent la légalité d’une prise en cale et les plafonds de coût.
 */
export function rpgCoutEntite(entite) {
  if (!entite) return Math.max(1, Number(ficheCapacitesEntite(entite)?.cost) || 1);
  const carte = ficheCapacitesEntite(entite);
  const imprime = Math.max(0, Number(carte?.cost) || 0);
  const bonusNiveau = carte?.evolution ? Math.max(0, rpgNiveauEvolution(carte, entite) - 1) : 0;
  return Math.max(1, imprime + Math.max(0, Number(entite.coutBonusArme) || 0) + bonusNiveau);
}

function recalculerVolDeVie(entite) {
  entite.volDeVie = (!entite.silence && (entite.volDeVieTemporaire ?? 0) > 0)
    || (!entite.silence && Boolean(ficheCapacitesEntite(entite)?.volDeVie))
    || Boolean(rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.volDeVie)
    || Boolean(armeCarteDe(entite)?.donne?.volDeVie)
    || (entite.armes ?? []).some((id) => Boolean(ancienneArmeAttachee(id)?.effet?.volDeVie));
}

// Les Sandales n'accordent plus Rapidité en MOBA : elles renforcent plutôt
// leur porteur de +1/+1. L'imprimé +0/+1 et le duel classique restent intacts.
function bonusArmeDuMode(duel, carteArme) {
  return duel.moba && carteArme?.id === 'sandales-de-tislit' ? { atk: 1, def: 1 } : carteArme?.bonus;
}

function attacherArme(duel, cote, entite, carteArme) {
  if (entite.mur || estSite(entite)) return;
  if (entite.arme) retirerArme(duel, cote, entite);
  else {
    // Un marqueur historique sans arme ne doit pas contaminer cet équipement.
    entite.activationArmeUtilisee = false;
    delete entite.activationArmeRechargeToursRestants;
  }
  const bonusArme = bonusArmeDuMode(duel, carteArme);
  const defenseArme = Number(bonusArme?.def) || 0;
  entite.arme = { carteId: carteArme.id,
    ...(defenseArme > 0 ? { armure: { max: defenseArme, restant: defenseArme } } : {}) };
  entite.atk += bonusArme?.atk ?? 0;
  entite.pvMax = (entite.pvMax ?? entite.def) + (bonusArme?.def ?? 0);
  entite.def += bonusArme?.def ?? 0;
  entite.pv += bonusArme?.def ?? 0;
  // L'arme peut poser la parade anti-sort sur son porteur. Il n'y a jamais
  // qu'UNE parade : la valeur est ramenée à 1, et la part encore intacte vit
  // sur l'arme elle-même pour repartir avec elle si elle est remplacée.
  const bouclierDonne = Math.max(0, Math.floor(Number(carteArme.donne?.bouclier) || 0));
  if (bouclierDonne) {
    entite.arme.bouclier = 1;
    entite.bouclierDefenseAjoute = false;
    entite.bouclier = 1;
    entite.bouclierEpuise = false;
  }
  if (carteArme.donne?.esquive) recalculerEsquive(entite);
  if (carteArme.donne?.envol) entite.envol = true;
  if (carteArme.donne?.infiltration) entite.infiltration = true;
  if (carteArme.donne?.fauchage) entite.fauchage = true;
  if (carteArme.donne?.clairvoyance) entite.clairvoyance = true;
  if (carteArme.donne?.volDeVie) entite.volDeVie = true;
  if (carteArme.donne?.overkill) entite.overkill = true;
  if (carteArme.donne?.contreAttaque) entite.contreAttaque = true;
  if (carteArme.donne?.coupRapide) entite.coupRapide = true;
  if (carteArme.donne?.coupCritique) recalculerCoupCritique(entite);
  if (carteArme.donne?.tribut) entite.tribut = (entite.tribut ?? 0) + carteArme.donne.tribut;
  // La Jitte d'Amayas : l'arme couvre son porteur d'une protection de couleur
  // permanente (tant qu'elle est attachée), comme celle imprimée de Tiziri.
  if (carteArme.donne?.protection) {
    entite.protectionAvantArme = entite.protection ?? null;
    entite.protection = { contre: carteArme.donne.protection.contre, toursRestants: Infinity, sourceArme: true };
  }
  // Le Grappin d'abordage alourdit d'abord son porteur (`coutPorteur`) :
  // son coût en jeu grimpe tant que le crochet tient.
  if (carteArme.coutPorteur) {
    entite.coutBonusArme = (Number(entite.coutBonusArme) || 0) + carteArme.coutPorteur;
    duel.log.push(`${entite.name} est équipée du ${carteArme.name} : son coût monte à ${rpgCoutEntite(entite)}.`);
  }
  // …puis le crochet mord dès qu'il s'attache : le porteur active Abordage X
  // au barème du set — X = son coût **augmenté** − 1 — et la créature adverse
  // de coût ≤ X choisie rejoint sa cale. Côté joueur, le choix de la cible
  // passe par `duel.arriveeEnAttente` (la table s'allume, voir la page) ;
  // côté sorcier, l'IA choisit seule la prize la plus précieuse. Un porteur
  // dont la cale est déjà pleine ne reprend pas : une seule place.
  if ((Number.isFinite(carteArme.abordage) || carteArme.abordageDynamique) && !entite.enCale) {
    const seuilGrappin = carteArme.abordageDynamique
      ? Math.max(0, rpgCoutEntite(entite) - 1)
      : carteArme.abordage;
    const couleursGrappin = cardColors(carteArme);
    if (cote === 'joueur') {
      if (duel[autre(cote)].creatures.some((victime) => rpgPriseEnCaleLegale(victime, couleursGrappin, seuilGrappin))) {
        duel.arriveeEnAttente = { cote, entiteId: entite.id, carteId: carteArme.id, abordage: seuilGrappin, arriveeResolue: true };
      }
    } else {
      const priseGrappin = meilleurePriseAbordage(duel, autre(cote), couleursGrappin, seuilGrappin);
      if (priseGrappin) prendreEnCale(duel, entite, priseGrappin, null, autre(cote));
    }
  }
}

/** Retire l'arme d'une créature encore en jeu (remplacement) : bonus et
 *  mot-clé repartent, l'arme rejoint le cimetière de son camp. */
function retirerArme(duel, cote, entite) {
  const carteArme = armeCarteDe(entite);
  const bonusArme = bonusArmeDuMode(duel, carteArme);
  const bouclierRestant = Math.max(0, Number(entite.arme?.bouclier) || 0);
  const armure = armurePrototype(entite);
  // Le supplément du Lien part avec l'arme : `appliquerLiensArmes` ne le
  // retrouvera plus, puisque plus aucune arme n'est attachée. Le registre est
  // armé par arme — on ne retire que la part de CELLE-CI, les armes-sorts
  // restées en place gardent la leur.
  const lienBonus = entite.lienArmesBonus?.[carteArme?.id] ?? { atk: 0, def: 0 };
  if (entite.lienArmesBonus && carteArme) delete entite.lienArmesBonus[carteArme.id];
  entite.arme = null;
  // Le délai appartient à cette arme : remplacer l'équipement ne transmet pas
  // sa recharge à une nouvelle source d'activation.
  entite.activationArmeUtilisee = false;
  delete entite.activationArmeRechargeToursRestants;
  if (!carteArme) return;
  entite.atk = Math.max(0, entite.atk - (bonusArme?.atk ?? 0) - (lienBonus.atk ?? 0));
  entite.pvMax = Math.max(1, (entite.pvMax ?? entite.def) - (bonusArme?.def ?? 0) - (lienBonus.def ?? 0));
  const defenseTotale = (bonusArme?.def ?? 0) + (lienBonus.def ?? 0);
  // Seuls les points d'armure encore présents partent ; les blessures de la
  // créature n'ont jamais été effacées par l'équipement.
  const defenseRetiree = (armure?.restant ?? 0) + Math.min(0, defenseTotale);
  entite.pv = Math.max(1, Math.min(entite.pv - defenseRetiree, entite.pvMax));
  entite.def = Math.max(1, Math.min(entite.def - defenseRetiree, entite.pv));
  if (bouclierRestant) {
    entite.bouclier = Math.max(0, (entite.bouclier ?? 0) - bouclierRestant);
  }
  if (carteArme.donne?.esquive) recalculerEsquive(entite);
  if (carteArme.donne?.envol) {
    // L'arme rendue ne retire pas l'Envol que la Furie prête encore.
    entite.envol = Boolean(ficheCapacitesEntite(entite)?.envol || rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.envol)
      || (entite.envolTemporaire ?? 0) > 0
      || Boolean(gainsFurieActifs(duel, entite)?.envol);
  }
  if (carteArme.donne?.fauchage) entite.fauchage = Boolean(ficheCapacitesEntite(entite)?.fauchage || rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.fauchage);
  if (carteArme.donne?.clairvoyance) entite.clairvoyance = Boolean(ficheCapacitesEntite(entite)?.clairvoyance);
  if (carteArme.donne?.infiltration) entite.infiltration = (Boolean(ficheCapacitesEntite(entite)?.infiltration || rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.infiltration) && !entite.infiltrationImprimeeConsommee)
    || Boolean(entite.infiltrationTour);
  if (carteArme.donne?.coupRapide) entite.coupRapide = Boolean(ficheCapacitesEntite(entite)?.coupRapide)
    || (entite.coupRapideTemporaire ?? 0) > 0
    || (entite.armes ?? []).some((id) => Boolean(magieById(id)?.effet?.coupRapide));
  if (carteArme.donne?.volDeVie) recalculerVolDeVie(entite);
  if (carteArme.donne?.overkill) entite.overkill = Boolean(rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.overkill ?? ficheCapacitesEntite(entite)?.overkill)
    || Boolean(gainsFurieActifs(duel, entite)?.overkill) || (Number(entite.overkillTemporaire) || 0) > 0;
  if (carteArme.donne?.contreAttaque) entite.contreAttaque = Boolean(rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.contreAttaque ?? ficheCapacitesEntite(entite)?.contreAttaque);
  // Le crochet rendu, le coût du porteur retombe à son imprimé.
  if (carteArme.coutPorteur) {
    entite.coutBonusArme = Math.max(0, (Number(entite.coutBonusArme) || 0) - carteArme.coutPorteur);
  }
  if (carteArme.donne?.tribut) entite.tribut = Math.max(0, (Number(entite.tribut) || 0) - Number(carteArme.donne.tribut));
  if (carteArme.donne?.protection) {
    if (entite.protection?.sourceArme) entite.protection = null;
    if (!entite.protection && entite.protectionAvantArme) entite.protection = entite.protectionAvantArme;
    entite.protectionAvantArme = null;
  }
  // Une arme du prototype peut porter un critique (`donne.coupCritique`) : son
  // départ le recalcule comme celui d'une arme-sort.
  recalculerCoupCritique(entite);
  duel[cote].cimetiere.push(carteArme.id);
  duel.log.push(`${entite.name} se sépare de ${carteArme.name} : l’arme rejoint le cimetière.`);
}

/**
 * Le porteur quitte la table (destruction, renvoi en main…) : son arme tombe
 * avec lui, au cimetière — jamais en main, jamais au sol. C'est le prix de
 * l'investissement, et ce qui rend le renvoi et la destruction d'une grosse
 * créature armée vraiment rentables.
 */
function armeAuCimetiere(duel, cote, entite) {
  const carteArme = armeCarteDe(entite);
  if (!carteArme) return;
  entite.arme = null;
  duel[cote].cimetiere.push(carteArme.id);
  duel.log.push(`${carteArme.name}, l’arme de ${entite.name}, rejoint le cimetière.`);
}

/**
 * Le porteur **meurt** : son arme tombe au cimetière et, si la carte le
 * porte, son déclencheur `porteurMeurt` part — le Licou du chien de sable
 * pioche alors ses deux cartes. Comme à Magic, seule la mort compte : un
 * renvoi en main ou un exil emportent l'arme sans rien déclencher
 * (`renvoyerEnMain`, `case 'exil'`). La Tenacité, elle, laisse la mort se
 * produire : le porteur meurt et son arme tombe comme pour toute autre
 * créature.
 */
function armeDePorteurMort(duel, cote, entite) {
  const carteArme = armeCarteDe(entite);
  if (!carteArme) return;
  armeAuCimetiere(duel, cote, entite);
  if (!carteArme.porteurMeurt) return;
  // Résoudre après le retrait des morts, jamais pendant qu’ils occupent encore
  // leurs cases. Le Khopesh ramène son propre porteur, pas le dernier mort.
  return () => {
    if (carteArme.porteurMeurt.type === 'reanimation-porteur') {
      // Une carte exilée à sa mort n'est pas au cimetière. Ne pas ramener
      // par erreur un autre exemplaire portant le même identifiant.
      if (ficheCapacitesEntite(entite)?.exileeALaMort) return;
      const camp = duel[cote];
      const index = camp.cimetiere.lastIndexOf(entite.carteId);
      const carte = ficheCapacitesEntite(entite);
      if (index < 0 || !carte || !placesLibresChamp(duel, cote) || (lignesActives(duel) && !duel.moba && !emplacementRenfort(duel, cote, null, carte))) return;
      retirerCarteCimetiere(camp, index);
      const revenant = creerEntiteCreature(carte, duel);
      revenant.pv = revenant.def = revenant.pvMax = 1;
      if (demanderPlacementRetour(duel, cote, revenant, { type: 'reanimation', cimetiere: true,
        origineZone: 'cimetiere', ...(duel.moba ? { voies: [entite.mobaLane] } : {}) })) return;
      camp.creatures.push(revenant);
      placerDansEmplacement(duel, cote, revenant, entite.emplacement);
      noterSortieCimetiere(duel, cote, carte.id, 'jeu', revenant.id);
      duel.log.push(`${carteArme.name} : ${carte.name} revient en jeu avec 1 point de défense, sans son arme.`);
      appliquerArriveeDeRetour(duel, cote, carte, revenant);
      return;
    }
    appliquer(duel, cote, carteArme.porteurMeurt, null, null, cardColors(carteArme), null, carteArme.id);
  };
}

/** Furie portée par une créature : la valeur de sa carte, plus celle que
 *  l'arme tenue peut lui prêter. Une seule lecture pour le moteur et ses
 *  synchronisations après un changement d'équipement. */
function furieTotale(entite) {
  return Math.max(0, Number(ficheCapacitesEntite(entite)?.furie) || 0)
    + Math.max(0, Number(armeCarteDe(entite)?.donne?.furie) || 0);
}

/**
 * Les mots-clés qu'une Furie prête **tant qu'elle tient** : la carte les
 * déclare dans `furieGains` (le Maître du marteau gagne Overkill et Envol).
 * `null` quand la carte n'en prête aucun, ou quand la Furie est retombée — la
 * même lecture pour la synchronisation et pour les recomputations de bonus
 * temporaires.
 */
function gainsFurieActifs(duel, entite) {
  const gains = ficheCapacitesEntite(entite)?.furieGains;
  if (!gains) return null;
  return Number(entite?.pv) > 0 && Boolean(entite?.furieDeclenchee) ? gains : null;
}

/**
 * Allume ou éteint les mots-clés prêtés par la Furie. Ils ne sont **pas**
 * imprimés sur la carte : l'Overkill du Maître n'existe que sous la Furie. Le
 * recalcul n'oublie jamais ce qu'une arme ou un renfort temporaire prête à
 * côté (`overkillTemporaire`, le Mur de boucliers).
 */
function appliquerGainsFurie(duel, entite) {
  const carte = ficheCapacitesEntite(entite);
  if (!carte?.furieGains) return;
  const gains = gainsFurieActifs(duel, entite);
  if (carte.furieGains.overkill) {
    entite.overkill = Boolean(gains?.overkill)
      || Boolean(carte.overkill)
      || Boolean(armeCarteDe(entite)?.donne?.overkill)
      || (Number(entite.overkillTemporaire) || 0) > 0;
  }
  if (carte.furieGains.envol) {
    entite.envol = Boolean(gains?.envol)
      || Boolean(carte.envol)
      || (entite.envolTemporaire ?? 0) > 0
      || Boolean(armeCarteDe(entite)?.donne?.envol);
  }
}

/**
 * Furie — état réversible, pas flambée unique : tant que la défense actuelle
 * d'une créature vivante est sous son plafond de défense propre (renforts
 * compris, sans l’armure des armes), elle gagne +X/+0. Un renfort conserve
 * les blessures : il ne soigne pas et n’éteint pas la Furie. Dès qu’un vrai
 * soin referme toutes les blessures, le bonus de `furieBonusAtk` repart ; une nouvelle chute
 * sous le seuil le rallume. Un coup entièrement absorbé ne fait pas passer
 * sous le seuil. Renvoyée en main puis rejouée, la carte revient à sa DEF de
 * base et donc hors de Furie.
 */
function synchroniserFurieEntite(duel, entite) {
  if (!entite) return false;
  const furie = furieTotale(entite);
  let bonus = Number(entite.furieBonusAtk);
  // Présence ancienne ou fixture antérieure au compteur : l'état visible dit
  // si le bonus est déjà compris dans l'attaque affichée.
  if (!Number.isFinite(bonus)) bonus = entite.furieDeclenchee ? furie : 0;
  bonus = Math.max(0, bonus);
  const pv = Number(entite.pv) || 0;
  const defenseDeBase = defenseMaxSansArmure(entite, ficheCapacitesEntite(entite)?.def);
  const active = furie > 0 && pv > 0 && defenseDeBase > 0 && defenseSansArmure(entite) < defenseDeBase;
  const voulu = active ? furie : 0;
  const delta = voulu - bonus;
  const etaitActive = Boolean(entite.furieDeclenchee);
  const perdDefenseur = active && estDefenseur(entite);
  entite.furieBonusAtk = voulu;
  entite.furieDeclenchee = active;
  if (delta) entite.atk = Math.max(0, (Number(entite.atk) || 0) + delta);
  // Les mots-clés prêtés par la Furie (Overkill et Envol du Maître du marteau)
  // suivent exactement le même état : actifs tant que la Furie tient, éteints
  // dès qu'un soin ramène la créature à sa DEF de base.
  appliquerGainsFurie(duel, entite);
  if (duel && pv > 0 && active && !etaitActive) {
    const gains = gainsFurieActifs(duel, entite);
    const mots = [gains?.overkill ? 'Overkill' : null, gains?.envol ? 'Envol' : null,
      gains?.poison ? 'Poison' : null, gains?.degradation ? 'Dégradation' : null].filter(Boolean);
    const perte = perdDefenseur ? ' Elle perd Défenseur.' : '';
    duel.log.push(mots.length
      ? `${entite.name} entre en furie : +${furie}/+0, ${mots.join(' et ')}.${perte}`
      : `${entite.name} entre en furie : +${furie}/+0.${perte}`);
    // Pas de soin de Furie : la montée en furie ne rend des PV à personne
    // (la Völva soigne à l'ARRIVÉE, et une seule créature). L'ancien champ
    // `soinFurie` a disparu avec son seul porteur.
  } else if (duel && pv > 0 && !active && etaitActive) {
    duel.log.push(`${entite.name} retrouve sa DEF de base : la furie retombe.`);
  }
  return active;
}

function synchroniserFuries(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel[cote].creatures) synchroniserFurieEntite(duel, entite);
  }
}

function appliquerFurie(duel, entite, degatsRecus) {
  if (!(degatsRecus > 0)) return;
  synchroniserFurieEntite(duel, entite);
}

/** Déclenche les capacités qui comptent une vraie blessure, après l'armure.
 * Un événement n'accorde qu'un bonus, quelle que soit sa quantité de dégâts ;
 * une frappe entièrement absorbée ne touche pas les PV propres de la créature. */
function declencherBonusBlessureReelle(duel, entite, degatsReels) {
  if (!(Number(degatsReels) >= 1) || !(entite?.pv > 0) || entite.silence) return;
  const bonus = ficheCapacitesEntite(entite)?.bonusBlessureReelle;
  const attaque = Math.max(0, Number(bonus?.atk) || 0);
  if (!attaque) return;
  entite.atk += attaque;
  duel.log.push(`${entite.name} subit une blessure réelle et gagne +${attaque} ATQ.`);
}

/** Les dégâts directs spécifiques gardent leur traitement historique, mais
 * entament eux aussi l'armure avant de toucher les PV propres. */
function appliquerDegatsDirectsAvecArmure(entite, montant) {
  const degats = Math.max(0, Number(montant) || 0);
  const absorbes = absorberDegatsArmure(entite, degats);
  const pvAvant = Math.max(0, Number(entite.pv) || 0);
  entite.pv = Math.max(0, pvAvant - degats);
  entite.def = Math.min(entite.def, entite.pv);
  return { recus: pvAvant - entite.pv, absorbes, degatsReels: Math.max(0, degats - absorbes) };
}

/** Total des sources d'un groupe de Résonance (élément ou tribu), dans les
 * deux camps. Le défaut Neige conserve l'ancienne signature de l'API. */
export function rpgResonanceEnJeu(duel, element = 'neige', statistique = 'atk') {
  let total = 0;
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel[cote].creatures) {
      if (!(entite.pv > 0)) continue;
      const carte = ficheCapacitesEntite(entite);
      if (cardResonanceGroup(carte) !== element) continue;
      total += Math.max(0, Number(statistique === 'def' ? (carte?.resonanceDefense ?? carte?.resonance) : carte?.resonance) || 0);
    }
  }
  return total;
}

/** Bonus total reçu par une carte : même filtrage en jeu et dans l'IA. */
export function rpgBonusResonance(duel, carte, statistique = 'atk') {
  return GROUPES_RESONANCE.reduce((total, groupe) => total +
    (cardReceivesResonance(carte, groupe) ? rpgResonanceEnJeu(duel, groupe, statistique) : 0), 0);
}

/** Aura de table par élément ou tribu. La Résonance samouraï ne renforce que
 * le type Samouraï, quelle que soit sa couleur ; le Tengu ne se renforce pas
 * lui-même et Kagutsuchi n’est plus une source de Résonance. Les sources se
 * cumulent dans les deux camps.
 * Une source marquée `resonanceExclutSource` ne
 * renforce que **les autres** : sa propre contribution est retirée du total
 * qu'elle reçoit, mais les autres sources continuent de la renforcer.
 * La perte du bonus laisse au minimum 1 PV, comme en Neige. */
function majResonance(duel) {
  const totaux = Object.fromEntries(GROUPES_RESONANCE.map((element) => [element, rpgResonanceEnJeu(duel, element)]));
  const totauxDefense = Object.fromEntries(GROUPES_RESONANCE.map((element) => [element, rpgResonanceEnJeu(duel, element, 'def')]));
  const renforcees = new Set();
  const affaiblies = new Set();
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel[cote].creatures) {
      if (!(entite.pv > 0)) continue;
      const carteEntite = ficheCapacitesEntite(entite);
      const groupes = GROUPES_RESONANCE.filter((groupe) => cardReceivesResonance(carteEntite, groupe));
      const sources = ['joueur', 'sorcier'].flatMap((camp) => duel[camp].creatures
        .filter((source) => source.pv > 0 && groupes.includes(cardResonanceGroup(ficheCapacitesEntite(source)))
          && Number(ficheCapacitesEntite(source)?.resonance) > 0
          && !(duel.moba && !mobaPartageVoie(duel.moba, source.mobaLane, entite.mobaLane))
          && !(source.id === entite.id && carteEntite?.resonanceExclutSource))
        .map((source) => ({ source, camp, carte: ficheCapacitesEntite(source) })));
      const actives = new Set(sources.map(({ source }) => source.id));
      const vues = (entite.resonancesVues ?? []).filter((id) => actives.has(id));
      const bloquees = (entite.resonancesBloquees ?? []).filter((id) => actives.has(id));
      for (const { source, camp } of sources) {
        if (vues.includes(source.id)) continue;
        vues.push(source.id);
        if (paradeZoneBloque(duel, entite, 'capacite', cote, camp)) bloquees.push(source.id);
      }
      entite.resonancesVues = vues;
      entite.resonancesBloquees = bloquees;
      const recuPar = (groupe) => sources.reduce((total, { source, carte }) =>
        total + (cardResonanceGroup(carte) === groupe && !bloquees.includes(source.id)
          ? Math.max(0, Number(carte.resonance) || 0) : 0), 0);
      const voulu = groupes.reduce((total, groupe) => total + recuPar(groupe), 0);
      const vouluDefense = sources.reduce((total, { source, carte }) => total
        + (!bloquees.includes(source.id) ? Math.max(0, Number(carte.resonanceDefense ?? carte.resonance) || 0) : 0), 0);
      const actuel = Math.max(0, Number(entite.resonance) || 0);
      // Les sauvegardes anciennes n'avaient qu'un seul bonus symétrique.
      const defenseActuelle = Math.max(0, Number(entite.resonanceDefense ?? actuel) || 0);
      const precedents = entite.resonanceParGroupe ?? {};
      entite.resonanceParGroupe = Object.fromEntries(groupes.map((groupe) => [groupe, recuPar(groupe)]));
      if (voulu === actuel && vouluDefense === defenseActuelle) continue;
      const delta = voulu - actuel;
      const deltaDefense = vouluDefense - defenseActuelle;
      entite.resonance = voulu;
      entite.resonanceDefense = vouluDefense;
      entite.atk = Math.max(0, entite.atk + delta);
      entite.pvMax = Math.max(1, (entite.pvMax ?? entite.def) + deltaDefense);
      entite.def = Math.max(1, entite.def + deltaDefense);
      entite.pv = Math.max(1, entite.pv + deltaDefense);
      for (const element of groupes) {
        const ancien = precedents[element] ?? 0;
        const prochain = recuPar(element);
        if (prochain > ancien) renforcees.add(element);
        else if (prochain < ancien) affaiblies.add(element);
      }
    }
  }
  // Le groupe est un type imprimé (Samouraï, Viking…) ou, à défaut, un
  // élément : le journal nomme les créatures dans les deux cas.
  const estElement = (groupe) => Boolean(ELEMENT_LABELS[groupe]);
  for (const groupe of renforcees) {
    const label = resonanceGroupLabel(groupe);
    duel.log.push(estElement(groupe)
      ? `La Résonance renforce la ${label} : +${totaux[groupe]}/+${totauxDefense[groupe]} aux créatures ${label}.`
      : `La Résonance ${label.toLowerCase()} renforce les créatures de type ${label} : +${totaux[groupe]}/+${totauxDefense[groupe]}.`);
  }
  for (const groupe of affaiblies) {
    if (renforcees.has(groupe)) continue;
    const label = resonanceGroupLabel(groupe);
    duel.log.push(estElement(groupe)
      ? `La Résonance se tait : les créatures ${label} perdent leur bonus.`
      : `La Résonance ${label.toLowerCase()} se tait : les créatures de type ${label} perdent leur bonus.`);
  }
}

/** Resolve a creature effect's lane loss, including immediate conquest. Before
 * victory locks the board, clear references to deaths already removed by the
 * duel engine (including all victims of a simultaneous wave). */
function mobaPerdreVieAdverse(duel, cote, laneId, amount) {
  if (!duel.moba || duel.moba.winner || !mobaVoiesCombat(duel.moba, laneId).length) return { ok: false };
  if (laneId === 'center' && duel.moba.centerJoined && !mobaVoie(duel.moba, 'center')?.active) {
    if (duel.moba.centerJoined.side !== cote) return { ok: false };
    const resultats = mobaVoiesCombat(duel.moba, laneId).map((voie) => ({ ...mobaPerdreVieAdverse(duel, cote, voie, amount), laneId: voie })).filter((r) => r.ok);
    return { ok: resultats.length > 0, damage: resultats.reduce((n, r) => n + (r.damage ?? 0), 0), conquered: resultats.some((r) => r.conquered), winner: duel.moba.winner, voies: resultats };
  }
  for (const camp of ['joueur', 'sorcier']) {
    const vivants = new Set(duel[camp].creatures.map((creature) => creature.id));
    for (const voie of duel.moba.lanes) {
      for (const id of [...voie.slots[camp]]) if (id && !vivants.has(id)) mobaRetirer(duel.moba, camp, id);
    }
  }
  const perte = mobaInfliger(duel.moba, cote, laneId, amount);
  if (perte.conquered) rpgRetirerEntitesConquete(duel, perte.removed, laneId);
  if (perte.winner) duel.fin = { gagnant: perte.winner, raison: 'conquete-moba' };
  return perte;
}

/** Both sides of a transfer belong to the same lane. Apply the gain before
 * conquest closes it, so a lethal transfer still grants its printed healing. */
function transfertVieMoba(duel, cote, laneId, montant) {
  if (!duel.moba || duel.moba.winner || !mobaVoie(duel.moba, laneId)?.active) return { ok: false };
  const soin = mobaSoigner(duel.moba, cote, laneId, montant);
  const perte = mobaPerdreVieAdverse(duel, cote, laneId, montant);
  return { ...perte, laneId, healing: soin.healing ?? 0 };
}

/** Harakiri : une seule créature adverse vivante, choisie uniformément au
 * hasard — ou le sorcier adverse s'il n'y a aucune créature adverse. En MOBA,
 * seules les créatures partageant une voie avec la source sont éligibles ;
 * à défaut, la frappe touche la voie adverse.
 * Protection et bouclier restent applicables ; ce sont des dégâts de capacité,
 * pas une attaque ni une magie.
 * La donnée de la carte garde le nom `honneur` : seul le nom affiché a changé. */
function declencherHarakiri(duel, cote, entite) {
  const carte = ficheCapacitesEntite(entite);
  const honneur = Math.max(0, Number(carte?.honneur) || 0);
  if (!honneur || duel.moba?.winner) return;
  journaliserFlashCarte(duel, cote, entite.id, entite.carteId, 'destruction');
  presenterEffet(duel, cote, entite.carteId);
  // La source morte ne maintient plus sa Résonance pendant sa dernière frappe.
  rafraichirAuras(duel);
  const adversaire = autre(cote);
  // Le centre conquis partage les deux flancs encore actifs ; les autres
  // voies sont indépendantes. Les sites ne sont pas des créatures en MOBA.
  const cibles = duel[adversaire].creatures.filter((cible) => cible.pv > 0
    && (!duel.moba || (!estSite(cible) && mobaPartageVoie(duel.moba, entite.mobaLane, cible.mobaLane))));
  if (!cibles.length) {
    if (!duel.moba) flammecheCreature(duel, cote, entite.id, { type: 'sorcier', cote: adversaire });
    if (duel.moba) {
      const frappe = mobaPerdreVieAdverse(duel, cote, entite.mobaLane, honneur);
      if (!frappe.ok) return;
      journaliserDegatsCapaciteMoba(duel, { ...frappe, laneId: entite.mobaLane, targetSide: adversaire, cardId: entite.carteId, entityId: entite.id });
      duel.log.push(`Harakiri : ${entite.name} inflige ${frappe.damage} dégât${frappe.damage > 1 ? 's' : ''} à sa voie adverse.`);
    } else {
      rpgInfligerSorcier(duel, adversaire, honneur);
      duel.log.push(`Harakiri${honneur > 1 ? ` ${honneur}` : ''} : ${entite.name} inflige ${honneur} dégât${honneur > 1 ? 's' : ''} au sorcier ${adversaire === 'joueur' ? 'joueur' : 'ennemi'}.`);
    }
    return;
  }
  const rng = hasardParDuel.get(duel) ?? Math.random;
  const index = Math.min(cibles.length - 1, Math.max(0, Math.floor(rng() * cibles.length)));
  const cible = cibles[index];
  flammecheCreature(duel, cote, entite.id, { type: 'creature', cote: adversaire, entiteId: cible.id });
  duel.log.push(`Harakiri${honneur > 1 ? ` ${honneur}` : ''} : ${entite.name} inflige ${honneur} dégât${honneur > 1 ? 's' : ''} à ${cible.name}, choisie au hasard.`);
  if (!rpgEstProtegee(cible, cardColors(carte)) && !rpgEstProtegeeDesSorts(cible, cardColors(carte), 'effet-creature')
    && !paradeZoneBloque(duel, cible, 'effet-creature', adversaire, cote, cardColors(carte))) {
    const dernierEtat = { ...cible };
    const blessure = rpgBlesserCreature(duel, adversaire, cible.id, honneur, cardColors(carte), null, 'effet-creature', carte.id, null, cote);
    if (blessure.ok && !blessure.protegee && !blessure.bouclierLumiere && !blessure.degatsPrevenus)
      riposterSurEffet(duel, cote, { cible: 'creature' }, cible.id, entite.id, 'effet-creature', dernierEtat);
  }
}

/** Projectile décoratif commun aux capacités de créature, sans règle ajoutée. */
function flammecheCreature(duel, cote, entiteId, cible) {
  if (!entiteId) return;
  journaliserAnimationCombat(duel, { type: 'projectile-combat', variante: 'feu',
    source: { type: 'creature', cote, entiteId }, cible });
}

/** L'élément de la carte signe le tir de son effet activé : la Braise crache
 *  le feu, la Neige la tempête, l'Eau la vague, le Sable le grain, les
 *  Ténèbres l'ombre. Les effets qui ne frappent pas gardent leur propre
 *  signature — l'égide dorée du bouclier, le tourbillon du renvoi, l'éclat du
 *  soin, la braise du renfort, la plume de ce qui se pioche ou se défausse,
 *  la ruine de ce qui tombe. Un sort confié à une créature garde la signature
 *  du sort dont il vient ; le maléfice qui maigrit la table adverse part à
 *  l'ombre. */
const FX_ACTIVATION_ELEMENT = Object.freeze({
  braise: 'feu', neige: 'tempete', eau: 'vague', sable: 'sable', tenebres: 'ombre',
});
const FX_ACTIVATION_EFFET = Object.freeze({
  poison: 'poison',
  'bouclier-tour': 'egide',
  'renvoi-main': 'renvoi',
  'soin-tout': 'soin',
  'buff-allies-tour': 'renfort',
  'renfort-choisi': 'renfort',
  'renfort-ascension': 'renfort',
  reanimation: 'renfort',
  'equiper-cimetiere': 'renfort',
  'prochaine-arrivee-abordage': 'plume',
  combat: 'ruine',
  bouclier: 'egide',
  'bouclier-lumiere': 'egide',
  soin: 'soin',
  'soin-creatures': 'soin',
  buff: 'renfort',
  'retour-main': 'renvoi',
  'retour-apres-tours': 'renvoi',
  'exil-temporaire': 'exil',
  pioche: 'plume',
  'pioche-defausse': 'plume',
  'defausse-adverse': 'plume',
  defaussePaquet: 'plume',
  'destruction-cible': 'ruine',
  'destruction-arme': 'ruine',
  'destruction-site-legendaire': 'ruine',
  'destruction-coutmax': 'ruine',
  'destruction-totale': 'ruine',
  exil: 'exil',
  debuff: 'ombre',
  malediction: 'ombre',
  transfert: 'ombre',
});

/** Les effets qui balaient le champ sans désigner personne. */
const FX_ACTIVATION_ZONE = Object.freeze(new Set([
  'toutes-creatures', 'toutes-autres', 'toutes-alliees', 'creatures-adverses',
]));

/** Où se lit un effet qui ne vise pas une créature unique : la plaque d'un
 *  sorcier (ce qui se pioche, ce qui se prend à l'adversaire), le camp entier
 *  (les soins et les renforts de zone), ou les deux camps (le brouillard, les
 *  vagues). */
const FX_ACTIVATION_PORTEE = Object.freeze({
  pioche: 'sorcier-allie',
  'pioche-defausse': 'sorcier-allie',
  'defausse-adverse': 'sorcier-adverse',
  defaussePaquet: 'sorcier-adverse',
  transfert: 'sorcier-adverse',
  'exil-cimetiere-adverse': 'sorcier-adverse',
  'soin-creatures': 'allies',
  'buff-allies-tour': 'allies',
  buff: 'allies',
});

function activationFoudre(carte) {
  const activation = carte?.activation;
  return activation?.nom === 'Éclair du marteau'
    || activation?.sortAssocie === 'tempete-de-foudre-et-de-givre';
}

/** Déflagration de zone réservée aux capacités dont l’animation est réellement
 * un tonnerre : l’Ours, le Titan (en braise) et les effondrements de sable.
 * Le Venin de l’Uræus part en projectiles de poison, pas en éclairs. */
const activationTonnerre = (carte) => carte?.id === 'ours-du-tonnerre' || carte?.id === 'titan-des-heures'
  || carte?.id === 'rempart-des-sables-eternels' || carte?.id === 'dune-marchante';

function varianteFxActivation(carte, effet) {
  if (carte?.id === 'archere-viking-du-givre') return 'fleches-glace';
  // Le renfort retourné contre la table adverse (l'Embuscade) est un
  // maléfice : il part à l'ombre, pas à la braise qui grandit un allié.
  if (effet?.type === 'buff' && effet?.cible === 'creatures-adverses') return 'ombre';
  return FX_ACTIVATION_EFFET[effet?.type]
    ?? FX_ACTIVATION_ELEMENT[carte?.element]
    ?? 'feu';
}

/** Les tirs décoratifs d'un effet activé : même calque que la flammèche des
 *  capacités de créature (`projectile-combat`), donc même relevé de cases,
 *  même respect du mouvement réduit — aucune règle ajoutée. */
function projectilesActivation(duel, cote, entiteId, variante, cibles) {
  if (!entiteId || !variante) return;
  const sourceCarte = duelCardById(duel[cote]?.creatures.find(e => e.id === entiteId)?.carteId);
  const details = rpgDetailsVisuelsCreature(sourceCarte, variante);
  for (const cible of cibles) {
    if (!cible) continue;
    journaliserAnimationCombat(duel, { type: 'projectile-combat', variante, ...details,
      source: { type: 'creature', cote, entiteId }, cible });
  }
}

/** Les cibles d'un effet qui couvre tout le camp : chaque allié sauf la source
 *  — un tir qui ne voyage pas ne se voit pas. La plaque du sorcier, elle, se
 *  cible à part (`{ type: 'sorcier', cote }`) : le calque la résout dans
 *  `avatarRects`, et le soin d'Eirik ne la vise que si la vie a vraiment monté. */
function ciblesFxActivationCamp(duel, cote, entiteId, effet = null) {
  return duel[cote].creatures
    .filter((allie) => allie.id !== entiteId
      && (!effet?.exclutSites || !estSite(allie)))
    .map((allie) => ({ type: 'creature', cote, entiteId: allie.id }));
}

/** Les cibles du tir d'un sort confié à une créature : la créature désignée
 *  s'il y en a une, sinon la portée de l'effet (une plaque de sorcier, un
 *  camp, les deux). La liste se calcule AVANT la résolution — une créature
 *  détruite par l'effet reste joignable, comme pour la flammèche. */
function ciblesFxActivationEffet(duel, cote, entiteId, effet, cible, cibleCamp) {
  if (cible) return [{ type: 'creature', cote: cibleCamp, entiteId: cible.id }];
  if (effet?.type === 'souffle-drain') return [{ type: 'sorcier', cote: autre(cote) }, { type: 'sorcier', cote }];
  if (effet?.type === 'buff' && effet.cible === 'creatures-adverses') return ciblesFxActivationCamp(duel, autre(cote), entiteId, effet);
  const portee = FX_ACTIVATION_PORTEE[effet?.type]
    ?? (FX_ACTIVATION_ZONE.has(effet?.cible) ? 'table' : 'sorcier-allie');
  if (portee === 'sorcier-allie') return [{ type: 'sorcier', cote }];
  if (portee === 'sorcier-adverse') return [{ type: 'sorcier', cote: autre(cote) }];
  const camps = portee === 'allies' || effet?.cible === 'toutes-alliees' ? [cote]
    : effet?.cible === 'toutes-creatures' ? (effet.inclutAllies ? [cote, autre(cote)] : [autre(cote)])
      : effet?.cible === 'creatures-adverses' ? [autre(cote)]
        : ['joueur', 'sorcier'];
  return camps.flatMap((camp) => ciblesFxActivationCamp(duel, camp, entiteId, effet));
}

/**
 * Une proie du Chasseur d’Ocracoke : une créature de la course — Abordage
 * imprimé, Butin (imprimé ou prêté par une cale pleine) ou une cale occupée.
 * La Prime la lit à sa mort, la Traque la lit au moment de frapper.
 */
function estProieDuChasseur(entite) {
  if (!entite) return false;
  const carte = rpgCarteEvolution(ficheCapacitesEntite(entite), entite);
  return Boolean(carte?.abordage
    || (entite.butin ?? carte?.butin)
    || entite.enCale);
}

/**
 * La Traque du Chasseur (`traquePirates` sur la fiche) : +N/+0 contre une
 * proie de la course, pour ce combat seulement — jamais contre le sorcier,
 * jamais en bloquant. `0` partout ailleurs.
 */
function bonusTraquePirates(attaquant, cible) {
  if (attaquant?.silence) return 0;
  const bonus = Math.max(0, Number(ficheCapacitesEntite(attaquant)?.traquePirates) || 0);
  return bonus > 0 && estProieDuChasseur(cible) ? bonus : 0;
}

/** Journal borné partagé par tous les flashs de cartes, sérialisable en PvP.
 * Les effets sont signalés à leur déclenchement, y compris s'ils sont contrés. */
function journaliserFlashCarte(duel, cote, entiteId, carteId, type, details = {}) {
  const id = (Number(duel.flashCarteSeq) || 0) + 1;
  // Figer la forme au déclenchement : le flash peut attendre dans la file,
  // alors que sa source évolue, quitte le champ ou revient au niveau 1.
  // Une arme garde sa propre illustration, pas celle de son porteur.
  const source = ['activation', 'reponse'].includes(type)
    ? duel[cote]?.creatures.find(e => e.id === entiteId && e.carteId === carteId) : null;
  const carte = source && duelCardById(carteId);
  const forme = carte?.evolution ? {
    niveauEvolution: rpgNiveauEvolution(carte, source), furieDeclenchee: Boolean(source.furieDeclenchee),
  } : {};
  const stats = source ? { atk: source.atk, pv: source.pv } : {};
  duel.flashCarteSeq = id;
  duel.flashCartes = [...(duel.flashCartes ?? []).slice(-127), { id, cote, entiteId, carteId, type, ...forme, ...stats, ...details }];
}

function journaliserEtapeSite(duel, cote, entite, carte, restants, details = {}) {
  if (carte?.kind !== 'site' || !/site légendaire/i.test(carte.typeLine ?? '')) return;
  journaliserFlashCarte(duel, cote, entite.id, carte.id, 'site', { restants, ...details });
}

/** Un effet néfaste non chiffré (destruction, renvoi, malus) a réellement pris. */
function journaliserEffetNefaste(duel, cote, entite) {
  if (entite && !estSite(entite)) journaliserAnimationCombat(duel, {
    type: 'impact-effet-nefaste', entityId: entite.id, cote, negatif: true,
  });
}

/** Enregistre un signal visuel séparé du journal narratif du combat. */
function journaliserAnimationCombat(duel, animation) {
  const seq = (Number(duel.combatAnimationSeq) || 0) + 1;
  duel.combatAnimationSeq = seq;
  // Garder la case de la cible d'une riposte MOBA avant que celle-ci ne
  // disparaisse : une créature invoquée et détruite pendant la même action
  // n'existe ni dans l'instantané précédent ni dans le plateau final.
  if (duel.moba && animation.type === 'contre-attaque' && animation.cible?.type === 'creature') {
    const { cote, entiteId } = animation.cible;
    const lane = duel.moba.lanes.find((voie) => voie.slots[cote]?.includes(entiteId));
    if (lane) animation = { ...animation, cible: { ...animation.cible,
      mobaLane: lane.id, mobaSlot: lane.slots[cote].indexOf(entiteId) } };
  }
  // Une résolution de zone peut produire plusieurs impacts et projectiles :
  // conserver assez d'événements pour une action complète, avec une borne.
  duel.combatAnimations = [...(duel.combatAnimations ?? []).slice(-95), { id: seq, ...animation }];
  return seq;
}

/** La mort d'une créature sous un effet (sort, capacité, poison, brûlure) et
 * l'élément qui la consume. Purement visuel ; le combat ordinaire se tait. */
function journaliserMortParEffet(duel, cote, entite, elements, sourceCarteId = null) {
  const element = normaliserCouleurs(elements)[0];
  if (element) journaliserAnimationCombat(duel, { type: 'mort-elementaire', cote, entiteId: entite.id, element, sourceCarteId });
}

/** L'excédent d'un Overkill, une fois ses vraies victimes connues : les
 * créatures blessées derrière la cible, et le sorcier (ou sa voie). */
function journaliserOverkill(duel, source, cible, derriere, { sorcier = false, voie = null } = {}) {
  if (!derriere.length && !sorcier) return;
  journaliserAnimationCombat(duel, { type: 'overkill',
    source: { type: 'creature', cote: source.cote, entiteId: source.id },
    cible: { type: 'creature', cote: cible.cote, entiteId: cible.id },
    derriere, sorcier, ...(voie ? { mobaVoies: [voie] } : {}) });
}

/** `critique` : le coup reçu était un coup critique, la table y trace un X.
 * Un coup reçu, pas une simple déclaration : aucun slash sur un échec,
 * une Esquive, une prévention totale ou un sorcier. La case survit à la mort. */
function journaliserSlashCreature(duel, source, cible, cote, critique = false) {
  if (!source || !cible || estSite(source) || estSite(cible)) return;
  journaliserAnimationCombat(duel, { type: 'slash-creature', cote: campPoseDe(cible, cote),
    entiteId: cible.id, emplacement: cible.emplacement, sourceId: source.id,
    ...(critique ? { critique: true } : {}) });
}

/**
 * L'Esquive se tente une fois par attaque, sort ou effet hostile de créature :
 * l'effet sur cette créature est annulé en entier. Les sorts de réponse et les
 * Sorcelleries partagent le `sourceType` « magie » ; les effets de créature
 * portent « capacite ». Une capacité alliée ne déclenche aucun jet.
 */
function tenterEsquive(duel, entite, sourceType, hostile = true) {
  // Les anciennes sauvegardes pouvaient avoir ajouté une Esquive à la défense.
  if (entite?.defensePreparee) recalculerEsquive(entite);
  if (!['attaque', 'capacite', 'effet-creature'].includes(sourceType) || !rpgChanceEsquive(entite)
    || (estCapacite(sourceType) && !hostile)) return false;
  const rng = hasardParDuel.get(duel) ?? Math.random;
  const reussie = rng() < rpgChanceEsquive(entite);
  if (reussie) {
    duel.log.push(`${entite.name} esquive ${sourceType === 'magie' ? 'le sort' : estCapacite(sourceType) ? 'la capacité' : 'l’attaque'}.`);
    const cote = duel.joueur.creatures.some((candidate) => candidate.id === entite.id) ? 'joueur' : 'sorcier';
    journaliserAnimationCombat(duel, {
      type: 'esquive',
      cible: { type: 'creature', cote, entiteId: entite.id },
    });
  }
  return reussie;
}

/**
 * La Contre-attaque est une riposte IMMÉDIATE, sans jet de dés. Elle frappe
 * la créature qui a porté le coup (une attaque à distance ou ciblée, une
 * capacité qui le ciblait) ou, pour un sort, le sorcier qui l'a lancé — la
 * magie se paie sur le visage du lanceur. Une vague de zone qui atteint la
 * créature produit la même riposte, voir `ripostesDeZone`.
 *
 * Elle passe par `rpgBlesserCreature` avec le type « capacite » : la cible
 * peut esquiver cette riposte, sans riposter en boucle (la riposte ne passe pas
 * par `appliquer`). Même un coup fatal déclenche la première riposte ; une
 * Esquive réussie ne l'empêche pas non plus.
 *
 * @param {object} duel partie en cours
 * @param {object} defenseur entité qui porte Contre-attaque
 * @param {{ type: 'creature'|'sorcier', cote: string, entiteId?: string }} source
 * @returns {boolean} vrai si une riposte est partie
 */
function riposteDeContreAttaque(duel, defenseur, source) {
  if (!defenseur?.contreAttaque || estEtourdie(defenseur) || estSite(defenseur) || (duel.moba && (duel.moba.winner || !mobaVoiesCombat(duel.moba, defenseur.mobaLane).length))) return false;
  let force = Math.max(0, Number(defenseur.atk) || 0);
  if (!force) return false;
  const carte = ficheCapacitesEntite(defenseur);
  // Le panneau « EFFET ACTIVÉ » de la table, comme pour le Harakiri : sans lui,
  // la riposte ne laissait qu'une ligne de journal et un point de vie ôté à
  // l'attaquant — à 1 dégât, personne ne s'en apercevait. Une cible détruite
  // par la frappe n'est plus dans son camp : on la reconnaît alors comme le
  // camp d'en face de son attaquant.
  const coteDefenseur = duel.joueur.creatures.some((candidate) => candidate.id === defenseur.id)
    ? 'joueur'
    : duel.sorcier.creatures.some((candidate) => candidate.id === defenseur.id)
      ? 'sorcier'
      : (source?.cote === 'joueur' ? 'sorcier' : 'joueur');
  if (source?.type === 'sorcier') {
    if (!duel[source.cote]) return false;
    presenterEffet(duel, coteDefenseur, defenseur.carteId);
    const animationId = journaliserAnimationCombat(duel, {
      type: 'contre-attaque',
      depuis: { type: 'creature', cote: coteDefenseur, entiteId: defenseur.id },
      cible: { type: 'sorcier', cote: source.cote },
    });
    duel.log.push(duel.moba
      ? `Contre-attaque : ${defenseur.name} renvoie le sort à sa voie adverse — ${force} dégât${force > 1 ? 's' : ''}.`
      : `Contre-attaque : ${defenseur.name} renvoie le sort au sorcier ${source.cote === 'joueur' ? 'joueur' : 'ennemi'} — ${force} dégât${force > 1 ? 's' : ''}.`);
    const blessure = duel.moba
      ? mobaPerdreVieAdverse(duel, coteDefenseur, defenseur.mobaLane, force)
      : rpgInfligerSorcier(duel, source.cote, force);
    if (duel.moba) {
      // La résolution peut conquérir une voie et modifier les rattachements :
      // mémoriser les voies réellement touchées, pas celles encore actives après.
      const voies = blessure.ok ? (blessure.voies?.map((voie) => voie.laneId) ?? [defenseur.mobaLane]) : [];
      duel.combatAnimations = duel.combatAnimations.map((event) => event.id === animationId
        ? { ...event, cible: { ...event.cible, mobaVoies: voies } } : event);
      if (blessure.ok) journaliserDegatsCapaciteMoba(duel, {
        ...blessure, laneId: defenseur.mobaLane, targetSide: source.cote,
        cardId: defenseur.carteId, entityId: defenseur.id, contreAttaque: true,
      });
    }
    if (!duel.moba?.winner && defenseur.volDeVie) gagnerVieDepuisCreature(duel, coteDefenseur, defenseur, Math.ceil((duel.moba ? blessure.damage : blessure.recus) / 2));
    return true;
  }
  const attaquant = duel[source?.cote]?.creatures.find((entite) => entite.id === source?.entiteId);
  if (!attaquant) return false;
  force += bonusAttaqueContreType(defenseur, attaquant);
  presenterEffet(duel, coteDefenseur, defenseur.carteId);
  journaliserAnimationCombat(duel, {
    type: 'contre-attaque',
    depuis: { type: 'creature', cote: coteDefenseur, entiteId: defenseur.id },
    cible: { type: 'creature', cote: source.cote, entiteId: attaquant.id },
  });
  duel.log.push(`Contre-attaque : ${defenseur.name} rend son coup à ${attaquant.name} — ${force} dégât${force > 1 ? 's' : ''}.`);
  if (!rpgEstProtegee(attaquant, cardColors(carte)) && paradeZoneBloque(duel, attaquant, 'capacite', source.cote, coteDefenseur)) return true;
  const blessure = rpgBlesserCreature(duel, source.cote, attaquant.id, force, cardColors(carte), null, 'capacite', defenseur.carteId,
    duel.moba ? { cote: coteDefenseur, id: defenseur.id } : null);
  if (blessure.recus > 0) journaliserSlashCreature(duel, defenseur, attaquant, source.cote);
  if (!duel.moba?.winner && defenseur.volDeVie) gagnerVieDepuisCreature(duel, coteDefenseur, defenseur, Math.ceil(blessure.recus / 2));
  return true;
}

/** L'étourdissement interdit toute action jusqu'à la fin du prochain tour. Les
 * dégâts et l'interdit forment un seul effet : esquive et parade annulent tout. */
function etourdirApresBlessure(duel, camp, cibleId, blessure, effet) {
  if (!effet?.etourdissement || !blessure?.ok || blessure.esquive || blessure.protegee
    || blessure.bouclierLumiere || blessure.degatsPrevenus) return;
  const cible = duel[camp]?.creatures.find(e => e.id === cibleId);
  etourdirEntite(duel, camp, cible);
}

/** Étourdissement sans blessure : même état et même horloge que le sable. */
function etourdirEntite(duel, camp, cible) {
  if (!cible || cible.pv <= 0 || estSite(cible)) return;
  cible.etourdissementToursRestants = Math.max(cible.etourdissementToursRestants ?? 0, dureeJusquAuProchainTour(duel, cible));
  journaliserEffetNefaste(duel, camp, cible);
  duel.log.push(`${cible.name} est étourdie : elle ne peut effectuer aucune action jusqu’à la fin de son prochain tour.`);
}

/** Piège de l’équipement, pas une Contre-attaque du porteur : il fonctionne
 * aussi à distance et lorsque le porteur est neutralisé.
 * Le bris est consommé AVANT les dégâts, sans soigner ni toucher le sorcier. */
function declencherArmureAttaque(duel, coteAttaquant, attaquant, porteur) {
  const cotePorteur = autre(coteAttaquant);
  const arme = armeCarteDe(porteur);
  const effet = arme?.reactionAttaque;
  if (effet?.type !== 'bris-degats' || !(attaquant?.pv > 0) || !(porteur?.pv > 0)
    || !duel[coteAttaquant].creatures.some(e => e.id === attaquant.id)
    || !duel[cotePorteur].creatures.some(e => e.id === porteur.id)) return false;
  retirerArme(duel, cotePorteur, porteur);
  presenterEffet(duel, cotePorteur, arme.id);
  journaliserAnimationCombat(duel, { type: 'projectile-combat', variante: 'bris',
    source: { type: 'creature', cote: cotePorteur, entiteId: porteur.id },
    cible: { type: 'creature', cote: cotePorteur, entiteId: porteur.id } });
  duel.log.push(`${arme.name} se brise : ${effet.amount} dégâts à ${attaquant.name}, qui attaque ${porteur.name}.`);
  if (!rpgEstProtegee(attaquant, cardColors(arme))
    && paradeZoneBloque(duel, attaquant, 'effet-creature', coteAttaquant, cotePorteur, cardColors(arme))) return true;
  rpgBlesserCreature(duel, coteAttaquant, attaquant.id, effet.amount, cardColors(arme), null,
    'effet-creature', arme.id, { cote: cotePorteur, id: porteur.id }, cotePorteur);
  rpgActionsEtat(duel);
  return true;
}

/** Réplique imprimée à toute attaque déclarée : ajoutée à la même liste
 * simultanée que les blessures normales, pas avant et pas sur un coup en retour. */
function ajouterRiposteAttaque(duel, coups, coteAttaquant, attaquant, defenseur) {
  const carte = ficheCapacitesEntite(defenseur);
  const amount = Math.max(0, Number(carte?.riposteAttaque) || 0);
  if (!amount || !attaquant || estEtourdie(defenseur) || frappeSansReponse(attaquant, defenseur)) return;
  presenterEffet(duel, autre(coteAttaquant), carte.id);
  journaliserAnimationCombat(duel, {
    type: 'contre-attaque',
    depuis: { type: 'creature', cote: autre(coteAttaquant), entiteId: defenseur.id },
    cible: { type: 'creature', cote: coteAttaquant, entiteId: attaquant.id },
  });
  duel.log.push(`${defenseur.name} réplique à l’attaque de ${attaquant.name} : ${amount} dégât${amount > 1 ? 's' : ''} supplémentaire${amount > 1 ? 's' : ''} avec le combat.`);
  coups.push({ cote: coteAttaquant, entiteId: attaquant.id, amount,
    sourceCote: autre(coteAttaquant), sourceId: defenseur.id, sourceCarteId: carte.id,
    sourceType: 'capacite', sourceElement: cardColors(carte) });
}

/**
 * La Contre-attaque d'un effet ciblé : la créature adverse désignée par une
 * capacité riposte sur la créature source, celle d'un sort sur le sorcier qui
 * l'a lancé. Les effets de zone passent par `ripostesDeZone`, qui réveille
 * chaque Contre-attaque atteinte par la vague.
 */
function sourceRiposteEffet(duel, cote, sourceType, entiteId) {
  if (sourceType === 'magie' || (sourceType === 'effet-creature'
    && !duel[cote]?.creatures.some((entite) => entite.id === entiteId))) return { type: 'sorcier', cote };
  return { type: 'creature', cote, entiteId };
}

function riposterSurEffet(duel, cote, effet, cibleId, sauf, sourceType, dernierEtat = null) {
  if (!cibleId || effet?.cible !== 'creature') return false;
  if (!estCapacite(sourceType)) return false;
  const defenseur = duel[autre(cote)].creatures.find((entite) => entite.id === cibleId) ?? dernierEtat;
  if (!defenseur?.contreAttaque) return false;
  return riposteDeContreAttaque(duel, defenseur, sourceRiposteEffet(duel, cote, sourceType, sauf));
}

/**
 * Les Contre-attaques d'une VAGUE DE ZONE. Une zone ne désigne personne, mais
 * chaque créature adverse que la vague atteint réellement — ni épargnée par
 * une parade, ni écartée par une protection, ni du camp du lanceur — riposte
 * si elle porte Contre-attaque, même si la vague la tue : un sort se paie sur
 * le visage du sorcier lanceur, une capacité sur la créature source.
 *
 * Les victimes gardent leur attaque au moment du coup pour riposter ; une
 * Esquive réussie n'empêche rien ; une créature dont la parade a
 * encaissé la vague n'est pas dans la liste et ne riposte donc pas.
 *
 * @param {Array<{camp: string, entiteId: string}>} touchees entités que la
 *   vague a réellement atteintes, tous camps confondus.
 */
function ripostesDeZone(duel, coteLanceur, sauf, sourceType, touchees) {
  if (!estCapacite(sourceType)) return;
  for (const { camp, entiteId, dernierEtat } of touchees) {
    if (duel.moba?.winner) break;
    // Seul le camp adverse du lanceur riposte : une zone qui balaie aussi
    // les alliés (le Grand Hiver, le vent de la Valkyrie) ne fait pas
    // frapper ses propres créatures.
    if (camp !== autre(coteLanceur)) continue;
    const defenseur = duel[camp].creatures.find((entite) => entite.id === entiteId) ?? dernierEtat;
    if (!defenseur?.contreAttaque) continue;
    riposteDeContreAttaque(duel, defenseur, sourceRiposteEffet(duel, coteLanceur, sourceType, sauf));
  }
}

/** Une piqûre réelle renouvelle le poison sans cumuler ses dégâts, en
 *  gardant l’identité de la créature qui l’a inoculé pour les mises à mort. */
function inoculerPoison(duel, entite, poison, sourceCarteId, sourceCote, sourceCreatureId = null) {
  const tours = Number(poison?.toursRestants ?? poison?.tours) || 0;
  const degats = Number(poison?.degats) || 0;
  if (!entite || !(entite.pv > 0) || !(degats > 0) || !(tours > 0)) return false;
  entite.poison = {
    degats, toursRestants: tours, sourceCarteId, sourceCote,
    ...(sourceCreatureId ? { sourceCreatureId } : {}),
  };
  duel.log.push(`${entite.name} est empoisonnée pour ${entite.poison.toursRestants} tours.`);
  return true;
}

/** Applique les blessures d’un effet de combat simultanément avant de résoudre
 *  les capacités de destruction des créatures.
 *
 *  Rend les Esquives réussies contre des ATTAQUES (hors Attaque ciblée, traitée
 *  par l'appelant) : l'appelant y lit les Contre-attaques à déclencher une
 *  fois l'échange terminé.
 *  `critiques` : ceux du résumé de cette résolution, pour marquer leurs victimes
 *  principales (pas les éclats d'Overkill ou de Fauchage). */
function appliquerDegatsDeCombatSimultanes(duel, coups, { onFurie, onMort, onBlessure, critiques = [] } = {}) {
  // Ne lire que les attaques d'origine : les coups en retour et les dégâts
  // secondaires ne déclenchent jamais une seconde réplique.
  const attaquesRepliquees = new Set();
  for (const coup of [...coups]) if (coup.attaqueDeclaree && !coup.rapide) {
    const cle = `${coup.sourceId}:${coup.entiteId}`;
    if (attaquesRepliquees.has(cle)) continue;
    attaquesRepliquees.add(cle);
    const attaquant = duel[coup.sourceCote]?.creatures.find(e => e.id === coup.sourceId);
    const defenseur = duel[coup.cote]?.creatures.find(e => e.id === coup.entiteId);
    ajouterRiposteAttaque(duel, coups, coup.sourceCote, attaquant, defenseur);
  }
  const blessures = new Map();
  // Les Esquives réussies contre une attaque : l'appelant en tire les
  // Contre-attaques (Tojiro riposte même quand le coup n'a pas porté).
  const esquivesContre = [];
  for (const [indexCoup, coup] of coups.entries()) {
    if (coup.rapide || coup.contreDistance) coup.contreAttaqueAtteinte = false;
    const entite = duel[coup.cote].creatures.find((candidate) => candidate.id === coup.entiteId);
    // Signal sérialisable : le projectile existe même si la protection ou
    // l’esquive arrête ensuite le coup ; aucun effet sur les règles.
    if (entite && coup.sourceId && coup.amount > 0
      && (coup.rapide || (coup.avantCombat && normaliserCouleurs(coup.sourceElement).includes('braise')))) {
      journaliserAnimationCombat(duel, {
        type: 'projectile-combat', variante: coup.rapide ? 'ciblee' : 'feu',
        source: { type: 'creature', cote: coup.sourceCote, entiteId: coup.sourceId },
        cible: { type: 'creature', cote: coup.cote, entiteId: coup.entiteId },
      });
    }
    if (!entite || rpgEstProtegee(entite, coup.sourceElement)) continue;
    // Le Serpent du monde : protégé contre les magies — la vague d'un sort
    // de zone le contourne, les attaques et capacités passent.
    if (rpgEstProtegeeDesSorts(entite, coup.sourceElement, coup.sourceType)) continue;
    if (estCapacite(coup.sourceType) && coup.sourceCreature !== false
      && paradeZoneBloque(duel, entite, coup.sourceType, coup.cote, coup.effetSourceCote ?? coup.sourceCote, coup.sourceElement)) continue;
    // Le Grand Voile blanc : les dégâts de combat s’égarent dans le blanc —
    // les dégâts de capacité et de magie, eux, traversent le voile.
    if (coup.sourceType === 'attaque' && (duel.brouillardCombat || (duel.moba && duel.brouillardCombatVoies?.includes(coup.voieCombat ?? duel[coup.sourceCote]?.creatures.find((e) => e.id === coup.sourceId)?.mobaLane)))) continue;
    if (entite.bouclierLumiere) {
      // En MOBA la lumière empêche aussi les dégâts d'une capacité et les
      // dégâts alliés, sans se briser. Seule une attaque ou magie ennemie
      // l'épuise. Le comportement historique hors MOBA reste inchangé.
      const sourceCote = coup.effetSourceCote ?? coup.sourceCote;
      const brise = (coup.sourceType === 'attaque' || coup.sourceType === 'effet-creature')
        && (!duel.moba || !sourceCote || sourceCote !== coup.cote);
      if (brise) {
        entite.bouclierLumiere = false;
        if (!(entite.bouclier > 0)) entite.bouclierEpuise = true;
        continue;
      }
      if (duel.moba) continue;
    }
    const source = coup.sourceCote && coup.sourceId
      ? duel[coup.sourceCote]?.creatures.find((candidate) => candidate.id === coup.sourceId)
      : null;
    const degatsBruts = Math.max(0, Number(coup.amount) || 0);
    const degats = coup.sourceType === 'attaque'
      ? rpgDegatsApresReductionDistance(entite, source, degatsBruts)
      : degatsBruts;
    if (degats < degatsBruts) {
      const reduction = degatsBruts - degats;
      duel.log.push(`La protection contre les tirs de ${entite.name} réduit ${reduction} dégât${reduction > 1 ? 's' : ''} (${degats} reçu${degats > 1 ? 's' : ''}).`);
    }
    if ((coup.rapide || coup.contreDistance) && degatsBruts > 0) coup.contreAttaqueAtteinte = true;
    if (degats <= 0 && degatsBruts > 0) continue;
    // « Ne peut pas être esquivée » : l'attaque du porteur, jamais sa riposte.
    const imparable = coup.sourceType === 'attaque' && (coup.attaqueDeclaree || coup.rapide)
      && Boolean(armeCarteDe(source)?.immanquable);
    if (!imparable && tenterEsquive(duel, entite, coup.sourceType)) {
      // Une attaque esquivée reste une attaque portée : Contre-attaque se
      // déclenche. Les attaques ciblées et les tirs à distance sont traités par
      // l’appelant, pour ne pas riposter deux fois.
      if (!coup.rapide && !coup.contreDistance && coup.sourceType === 'attaque' && coup.sourceCote && coup.sourceId) {
        esquivesContre.push({
          cote: coup.cote,
          entiteId: entite.id,
          source: { type: 'creature', cote: coup.sourceCote, entiteId: coup.sourceId },
        });
      }
      continue;
    }
    if (degats <= 0) continue;
    onBlessure?.(coup, degats);
    const cle = `${coup.cote}:${entite.id}`;
    const blessure = blessures.get(cle) ?? {
      cote: coup.cote,
      entite,
      montant: 0,
      coups: [],
      sourceElements: [],
      sources: [],
      campsSourcesOr: [],
      // Les sources des blessures d'ATTAQUE seules : l'Abordage ne prend
      // qu'une victime du combat (sourceType 'attaque') — jamais une victime
      // de la capacité duel du Cavalier ni d'un sort, qui passent par la même
      // fonction (set Lettres de Marque, doc 17 §4).
      attaqueSources: [],
    };
    blessure.montant += degats;
    const campSourceOr = coup.effetSourceCote ?? coup.sourceCote ?? sourceOrParDuel.get(duel);
    if (campSourceOr && !blessure.campsSourcesOr.includes(campSourceOr)) blessure.campsSourcesOr.push(campSourceOr);
    blessure.coups.push({
      amount: degats,
      rapide: Boolean(coup.rapide),
      sourceKey: coup.sourceCote && coup.sourceId
        ? `${coup.sourceCote}:${coup.sourceId}`
        : `coup:${indexCoup}`,
    });
    blessure.sourceElements.push(...normaliserCouleurs(coup.sourceElement));
    if (['magie', 'capacite', 'effet-creature'].includes(coup.sourceType)) {
      (blessure.effetsVisuels ??= []).push({ elements: normaliserCouleurs(coup.sourceElement),
        sourceCarteId: coup.sourceCarteId ?? null, recus: degats });
    }
    if (coup.sourceType === 'attaque' && source) journaliserSlashCreature(duel, source, entite, coup.cote,
      !coup.typeSecondaire && critiques.some((critique) => critique.entiteId === source.id));
    // L'attaque garde son Infiltration annoncée même après sa consommation.
    // Seul un impact réel sur une créature peut porter ce gel.
    if (coup.sourceType === 'attaque' && !estSite(entite)
      && (coup.infiltrationAnnoncee ?? source?.infiltration)
      && ficheCapacitesEntite(source)?.gelEnInfiltration) blessure.gelInfiltration = true;
    // Poison imprimé ou accordé : seule une vraie blessure d'attaque
    // l'inocule, y compris en bloquant. Une Esquive, un bouclier ou le Grand
    // Voile ont déjà écarté ce coup avant ce point; la source est conservée.
    const poison = coup.sourceType === 'attaque' ? ficheCapacitesEntite(source)?.poison : null;
    if (poison?.degats > 0 && poison?.tours > 0) {
      blessure.poison = {
        degats: poison.degats, toursRestants: poison.tours,
        sourceCarteId: source.carteId, sourceCote: coup.sourceCote, sourceCreatureId: source.id,
      };
    }
    const degradation = coup.sourceType === 'attaque' ? ficheCapacitesEntite(source)?.degradation : null;
    if (degats > 0 && degradation?.tours > 0 && !estSite(entite)) {
      blessure.degradation = {
        toursRestants: degradation.tours, sourceCarteId: source.carteId,
        sourceCote: coup.sourceCote, sourceCreatureId: source.id,
      };
    }
    if (source && !blessure.sources.some((candidate) => candidate.id === source.id)) {
      blessure.sources.push({ id: source.id, name: source.name, carteId: source.carteId, cote: coup.sourceCote, distance: Boolean(source.distance) });
      if (coup.sourceType === 'attaque') {
        blessure.attaqueSources.push({ id: source.id, name: source.name, carteId: source.carteId, cote: coup.sourceCote });
      }
    }
    if (source?.volDeVie) {
      const soin = gagnerVieDepuisCreature(duel, coup.sourceCote, source, Math.ceil(degats / 2));
      if (soin) duel.log.push(`Vol de vie : ${source.name} rend ${soin} PV à son camp.`);
    }
    blessures.set(cle, blessure);
  }

  const mortes = [];
  const furieuses = [];
  for (const blessure of blessures.values()) {
    const { entite, montant, cote } = blessure;
    // Le bouclier n'encaisse plus les coups : il ne tombe que devant un sort
    // (ciblé via `rpgLancerMagie`, ou de zone via `paradeZoneBloque`, qui a
    // déjà écarté ces créatures de la vague). Tous les dégâts de combat
    // cumulés atteignent donc les PV tels quels.
    const recus = montant;
    const absorbesArmure = absorberDegatsArmure(entite, recus);
    const degatsReels = Math.max(0, recus - absorbesArmure);
    entite.pv -= recus;
    entite.def = Math.min(entite.def, Math.max(0, entite.pv));
    if (entite.pv > 0) declencherBonusBlessureReelle(duel, entite, degatsReels);
    // Les vagues simultanées empruntent le moteur du combat : enregistrer
    // leurs impacts d'effet, mais pas les attaques ordinaires.
    for (const effet of blessure.effetsVisuels ?? []) {
      journaliserBlessure(duel, cote, entite, { ...effet, absorbes: 0, mortelle: entite.pv <= 0 });
    }
    if (entite.pv > 0 && blessure.gelInfiltration) gelerEntite(duel, entite, blessure.sources[0]);
    if (entite.pv > 0 && blessure.poison) {
      // Une seconde piqûre renouvelle les deux tours, sans créer deux doses.
      inoculerPoison(duel, entite, blessure.poison, blessure.poison.sourceCarteId,
        blessure.poison.sourceCote, blessure.poison.sourceCreatureId);
    }
    if (entite.pv > 0 && degatsReels > 0 && blessure.degradation) {
      // Comme Poison : une nouvelle blessure renouvelle la durée, pas les doses.
      entite.degradation = { ...blessure.degradation };
      duel.log.push(`${entite.name} subit Dégradation pour ${entite.degradation.toursRestants} tours.`);
    }
    // Les coups ont déjà été cumulés : une créature à 0 PV meurt une seule
    // fois, quels que soient le nombre d'attaquants et de bloqueurs. Tenacité
    // ne refuse plus la mort — elle programme seulement un retour au prochain
    // tour du camp (voir `programmerRetourTenacite`).
    if (entite.pv <= 0) {
      onMort?.(entite, blessure);
      mortes.push({
        cote,
        entite,
        sourceElements: blessure.sourceElements,
        sources: blessure.sources,
        campsSourcesOr: blessure.campsSourcesOr,
        attaqueSources: blessure.attaqueSources,
        effetVisuel: blessure.effetsVisuels?.at(-1) ?? null,
      });
    } else {
      furieuses.push({ entite, recus, cote, sources: blessure.sources });
    }
  }
  // La Furie se synchronise après les blessures cumulées de l'échange : les
  // coups simultanés ne font jamais double effet, et une créature morte ne
  // s'énerve pas. Le journal reprend aussi les frappes qui n'ont pas
  // été létales : le flux ne se limite donc pas aux créatures détruites.
  for (const { entite, recus, cote, sources } of furieuses) {
    const etaitEnFurie = Boolean(entite.furieDeclenchee);
    appliquerFurie(duel, entite, recus);
    if (!etaitEnFurie && entite.furieDeclenchee) onFurie?.(entite, cote);
    if (recus > 0 && sources?.length) {
      duel.combatFeed = duel.combatFeed ?? [];
      duel.combatFeed.push({
        id: `${entite.id}:hit:${duel.log.length}`,
        type: 'hit',
        amount: recus,
        victim: { id: entite.id, name: entite.name, carteId: entite.carteId, cote },
        killers: sources,
      });
      duel.combatFeed = duel.combatFeed.slice(-12);
    }
  }

  // Les victimes de ce combat (le Brûlot embrase son tueur : seules les
  // créatures qui ont survécu à l'échange peuvent être embrasées).
  const mortsIds = new Set(mortes.map((mort) => mort.entite.id));
  // Photographier toutes les positions avant le premier retrait simultané.
  for (const mort of mortes) mort.sourceEffet = sourceEffetDepuisPresence(duel, mort.cote, mort.entite);
  // Retire d’abord toutes les victimes : une capacité de destruction ne peut
  // donc empêcher l’autre combattant d’infliger les dégâts déjà calculés.
  for (const mort of mortes) {
    const camp = duel[mort.cote];
    // La Prime lit la victime avant que sa mort n'ouvre sa cale et n'éteigne
    // un éventuel Butin conditionnel.
    mort.donnePrime = estProieDuChasseur(mort.entite);
    indemniserPerteDistance(duel, mort.cote, mort.entite, mort.campsSourcesOr.find((source) => source !== mort.cote),
      mort.sources.find((source) => source.cote !== mort.cote && source.distance));
    // Un capteur qui meurt en combat rend sa cale — et la détenue revient EN
    // JEU, avec ses statistiques de prise.
    ouvrirCale(duel, mort.cote, mort.entite, { enJeu: true });
    // MOBA combat deaths must pay Cargaison just like other death paths.
    if (duel.moba) declencherCargaison(duel, mort.cote, mort.entite, true);
    journaliserDestruction(duel, mort.entite, mort.sourceElements);
    if (mort.effetVisuel) journaliserMortParEffet(duel, mort.cote, mort.entite, mort.effetVisuel.elements, mort.effetVisuel.sourceCarteId);
    mort.declencherArme = armeDePorteurMort(duel, mort.cote, mort.entite);
    camp.creatures = camp.creatures.filter((candidate) => candidate.id !== mort.entite.id);
    const exilee = placerCarteMorte(duel, mort.cote, mort.entite);
    detacherArmes(duel, mort.cote, mort.entite);
    duel.log.push(duel.moba && mort.entite.jeton ? `${mort.entite.name} est détruite et cesse d’exister.` : `${mort.entite.name} ${exilee ? 'meurt et est exilée.' : 'est détruite et rejoint le cimetière.'}`);
    // Une créature tenace tombe comme les autres : sa renaissance est promise
    // au prochain tour de son camp, comme pour une blessure isolée.
    programmerRetourTenacite(duel, mort.cote, mort.entite);
    duel.combatFeed = duel.combatFeed ?? [];
    duel.combatFeed.push({
      id: `${mort.entite.id}:${duel.log.length}`,
      type: 'death',
      victim: { id: mort.entite.id, name: mort.entite.name, carteId: mort.entite.carteId, cote: mort.cote },
      killers: mort.sources ?? [],
    });
    duel.combatFeed = duel.combatFeed.slice(-12);
  }
  // Une mise à mort simultanée peut avoir plusieurs sources de dégâts. La
  // Nature sauvage de chaque porteuse qui a contribué à la mise à mort se
  // résout après le retrait de toutes les victimes : une source tuée dans le
  // même échange ne peut donc pas grandir.
  for (const mort of mortes) {
    for (const source of mort.sources ?? []) {
      croissanceNatureSauvageApresMeurtre(duel, source, mort.entite);
    }
  }
  for (const mort of mortes) {
    if (duel.moba?.winner) break;
    if (!estSite(mort.entite)) declencherMortAlliee(duel, mort.cote, mort.entite);
    if (duel.moba?.winner) break;
    mort.declencherArme?.();
    if (duel.moba?.winner) break;
    const carte = ficheCapacitesEntite(mort.entite);
    if (carte?.destruction) {
      const tueur = carte.destruction.type === 'degats-tueur'
        ? (mort.sources ?? []).find((source) => !mortsIds.has(source.id) && duel[source.cote]?.creatures.some((e) => e.id === source.id))
        : null;
      mort.effetTueurSuspendu = Boolean(declencherCapaciteDestruction(duel, mort.cote, carte, mort.entite.carteId, mort.sourceEffet, false, tueur)?.interrompu);
    }
    if (!duel.moba?.winner) declencherHarakiri(duel, mort.cote, mort.entite);
  }
  // Prime du Chasseur d'Ocracoke : seul un tueur qui a porté des blessures
  // d'attaque et une victime pirate qualifiée font piocher.
  for (const mort of mortes) {
    if (duel.moba?.winner) break;
    if (!mort.donnePrime) continue;
    for (const source of mort.attaqueSources ?? []) {
      if (!ficheCapacitesEntite(source)?.primeChasseur) continue;
      const pioche = rpgPiocher(duel, source.cote);
      duel.log.push(`Prime : ${source.name} détruit ${mort.entite.name}${pioche ? ' — son contrôleur pioche une carte' : ''}.`);
    }
  }
  // Après retrait simultané des mortes, seule une source encore en jeu
  // peut subir l'explosion dirigée contre la créature qui l'a tué.
  for (const mort of mortes) {
    if (duel.moba?.winner) break;
    const carte = ficheCapacitesEntite(mort.entite);
    if (carte?.destruction?.type !== 'degats-tueur' || mort.effetTueurSuspendu) continue;
    const source = (mort.sources ?? []).find((s) => !mortsIds.has(s.id)
      && duel[s.cote]?.creatures.some((e) => e.id === s.id));
    if (source) embraserTueur(duel, mort.cote, carte, source, mort.sourceEffet);
  }
  if (!duel.moba?.winner) { rafraichirAuras(duel); rpgActionsEtat(duel); }
  return esquivesContre;
}

function embraserTueur(duel, cote, carte, source, presenceMorte = null) {
  const cible = duel[source.cote]?.creatures.find((e) => e.id === source.id);
  const amount = Math.max(0, Number(carte?.destruction?.amount) || 0);
  if (!cible || !amount || (Number.isInteger(presenceMorte?.emplacement)
    && !cibleEffetCreatureAccessible(duel, cote, presenceMorte, source.cote, cible)) || rpgEstProtegee(cible, cardColors(carte))
    || rpgEstProtegeeDesSorts(cible, cardColors(carte), 'effet-creature')
    || paradeZoneBloque(duel, cible, 'effet-creature', source.cote, cote, cardColors(carte))) return;
  const dernierEtat = { ...cible };
  duel.log.push(`${carte.name} embrase ${cible.name} : ${amount} dégâts.`);
  const blessure = rpgBlesserCreature(duel, source.cote, cible.id, amount, cardColors(carte), null, 'effet-creature', carte.id, null, cote);
  if (source.cote === autre(cote) && blessure.ok && !blessure.protegee && !blessure.bouclierLumiere && !blessure.degatsPrevenus)
    riposterSurEffet(duel, cote, { cible: 'creature' }, cible.id, null, 'effet-creature', dernierEtat);
}

/** Dégâts infligés à la créature que la carte combat, s’il y a lieu. */
function degatsCreatureCombattue(carte, quand) {
  if (carte?.combat?.type !== 'degats-creature-combattue') return 0;
  const moments = Array.isArray(carte.combat.quand) ? carte.combat.quand : [carte.combat.quand];
  if (carte.combat.quand && !moments.includes(quand)
    && !(moments.includes('attaque') && quand === 'attaque-bloquee')) return 0;
  return Math.max(0, Number(carte.combat.amount) || 0);
}

/** Effet de blocage déclaré par une carte. Le renvoi de la Tour des Flots
 * attend la fin des blessures normales ; la Tour de Neige ne gèle qu'à son arrivée.
 */
function resoudreCapaciteBlocage(duel, coteBloqueur, bloqueurId, attaquantId, apresBlessures = false, bloqueurSnapshot = null) {
  const bloqueur = duel[coteBloqueur]?.creatures.find((e) => e.id === bloqueurId) ?? bloqueurSnapshot;
  const attaquant = duel[autre(coteBloqueur)]?.creatures.find((e) => e.id === attaquantId);
  const combat = bloqueur && ficheCapacitesEntite(bloqueur)?.combat;
  if (!combat || estEtourdie(bloqueur) || combat.quand !== 'blocage' || !attaquant) return;
  if (combat.type === 'gel' && !apresBlessures) {
    gelerEntite(duel, attaquant, { cote: coteBloqueur, id: bloqueurId });
    duel.log.push(`${attaquant.name} est gelée par ${bloqueur.name}.`);
  } else if (combat.type === 'retour-main' && apresBlessures) {
    // MOBA's audited Cavalier must respect the target's opposing shield. The
    // classic duel keeps its existing blocking path unchanged.
    if (duel.moba && ['le-cavalier-de-vapeur', 'tour-des-flots'].includes(bloqueur.carteId)
      && !rpgEstProtegee(attaquant, cardColors(ficheCapacitesEntite(bloqueur)))
      && paradeZoneBloque(duel, attaquant, 'capacite', autre(coteBloqueur), coteBloqueur)) return;
    if (renvoyerEnMain(duel, autre(coteBloqueur), attaquant, cardColors(ficheCapacitesEntite(bloqueur)), 'capacite')) {
      if (duel.moba) mobaRetirer(duel.moba, autre(coteBloqueur), attaquant.id);
      duel.log.push(`${bloqueur.name} renvoie ${attaquant.name} dans la main de son propriétaire après les blessures de combat.`);
    }
  }
}

/** Prépare les dégâts des capacités « quand cette créature attaque ou bloque ».
 *  Ils se résolvent avant les blessures normales du combat. Le déclenché de
 *  l'arme portée (`declenche.sur === 'combat'`) frapperait par le même
 *  chemin, mais sous la couleur de l'arme, pas de la créature. `quand` évite
 *  qu'un effet réservé au blocage (la Tour de Braise) ne parte en attaque. */
function ajouterDegatsCapaciteAvantCombat(coups, coteSource, carteSource, cible, entiteSource = null, quand = 'attaque') {
  if (!cible || estEtourdie(entiteSource)) return;
  // La créature qui porte la capacité est nommée comme source de la blessure :
  // si l'échange tue une créature (le Brûlot), son effet de mort sait qui l'a
  // détruite, même quand les dégâts sont partis avant les coups normaux.
  const source = entiteSource ? { sourceCote: coteSource, sourceId: entiteSource.id } : {};
  const amount = degatsCreatureCombattue(carteSource, quand);
  if (amount > 0) {
    coups.push({
      cote: autre(coteSource),
      entiteId: cible.id,
      amount,
      avantCombat: true,
      sourceElement: cardColors(carteSource),
      sourceType: carteSource.combat.sourceType ?? 'capacite',
      ...source,
    });
  }
  const carteArme = armeCarteDe(entiteSource);
  const declenche = carteArme?.declenche;
  if (declenche?.sur === 'combat' && declenche.effet?.type === 'degats') {
    const degatsArme = Math.max(0, Number(declenche.effet.amount) || 0);
    if (degatsArme > 0) {
      coups.push({
        cote: autre(coteSource),
        entiteId: cible.id,
        amount: degatsArme,
        avantCombat: true,
        sourceElement: cardColors(carteArme),
        sourceType: 'capacite', sourceCreature: false,
        ...source,
      });
    }
  }
}

/**
 * Seconde vague d’un sort déclaré avec `echo` (le Nuage de cendres) : les
 * dégâts immédiats sont déjà tombés, l’écho est inscrit chez la victime et
 * retombe **au début du prochain tour de son lanceur** (`resoudreEchos`),
 * quand l’autre camp a joué le sien. La promesse est écrite même si le nuage
 * ne couvre personne sur le moment : c’est le tour adverse qui décidera de ce
 * qu’il y aura à brûler — si la table est restée vide à son heure, l’écho se
 * dissipe et le journal le dit.
 */
function differerEcho(duel, cote, adv, effet, sourceElement, sourceType, sourceCarteId) {
  const echo = effet?.echo;
  if (!echo) return;
  const amount = Math.max(0, Number(echo.amount ?? effet.amount) || 0);
  if (amount <= 0) return;
  const cible = echo.cible ?? (effet.cible === 'sorcier' ? 'sorcier' : 'toutes-creatures');
  const promesses = (duel[adv].degatsEchos ??= []);
  promesses.push({
    amount,
    cible,
    // Nombre de tours du lanceur à attendre : chaque fois qu’il reprend la
    // main, la promesse perd un tour (voir `resoudreEchos`).
    toursRestants: Math.max(1, Math.floor(Number(echo.tours) || 1)),
    coteSource: cote,
    sourceElement,
    sourceType,
    carteId: sourceCarteId ?? null,
  });
  const nomSource = (duelCardById(sourceCarteId) ?? magieById(sourceCarteId))?.name ?? 'Le sort';
  duel.log.push(`${nomSource} diffère ${amount} dégâts : ils tomberont au début de ${cote === 'joueur' ? 'votre' : 'son'} prochain tour.`);
}

/** Fait retomber les échos dus au camp dont le tour commence : un tour de
 *  moins pour ses promesses, et les dégâts tombent sur le camp qui les a
 *  reçues en promesse. Un écho n’attend que son lanceur : il retombe après le
 *  tour adverse, quand l’autre camp a eu la main (voir `rpgFinDeTour`). */
function resoudreEchos(duel) {
  const lanceur = duel.tour;
  for (const cote of ['joueur', 'sorcier']) {
    const camp = duel[cote];
    const echos = camp.degatsEchos ?? [];
    if (!echos.length) continue;
    camp.degatsEchos = [];
    for (const echo of echos) {
      // L’autre camp vient de jouer son tour : la promesse attend celui de son
      // lanceur. Une promesse sans lanceur consigné (état ancien) retombe tout
      // de suite, comme avant.
      if (echo.coteSource && echo.coteSource !== lanceur) {
        camp.degatsEchos.push(echo);
        continue;
      }
      const toursRestants = Math.max(0, Math.floor(Number(echo.toursRestants) || 0) - 1);
      if (toursRestants > 0) {
        camp.degatsEchos.push({ ...echo, toursRestants });
        continue;
      }
      const nomSource = (duelCardById(echo.carteId) ?? magieById(echo.carteId))?.name ?? 'Le sort';
      if (echo.cible === 'sorcier') {
        rpgInfligerSorcier(duel, cote, echo.amount);
        duel.log.push(`L’écho de ${nomSource} retombe sur le sorcier (${echo.amount}).`);
        continue;
      }
      const cibles = [...camp.creatures];
      if (!cibles.length) {
        duel.log.push(`L’écho de ${nomSource} se dissipe : plus rien à brûler sur la table.`);
        continue;
      }
      duel.log.push(`L’écho de ${nomSource} retombe sur la table : ${echo.amount} dégâts.`);
      const touchees = [];
      for (const cible of cibles) {
        if (duel.moba?.winner) break;
        // L'écho est la seconde vague d'un sort : une parade neuve l'encaisse
        // comme la vague initiale et tombe à sa place.
        if (paradeZoneBloque(duel, cible, echo.sourceType, cote, echo.coteSource, echo.sourceElement)) continue;
        const dernierEtat = { ...cible };
        const blessure = rpgBlesserCreature(duel, cote, cible.id, echo.amount, echo.sourceElement, null, echo.sourceType, echo.carteId, null, echo.coteSource ?? null);
        // La protection écarte totalement l'écho ; l'Esquive, elle, n'éteint
        // pas la Contre-attaque que la vague peut réveiller.
        if (!blessure.protegee && !blessure.bouclierLumiere) touchees.push({ camp: cote, entiteId: cible.id, dernierEtat });
      }
      if (duel.moba?.winner) return;
      ripostesDeZone(duel, echo.coteSource, null, echo.sourceType, touchees);
      if (duel.moba?.winner) return;
    }
  }
}

/** Efface les bonus « jusqu’à la fin du tour » **joués pendant le tour qui se
 *  termine** — `tourFerme` : le tour de celui qui a lancé le sort, pas celui du
 *  camp renforcé. Un sort de réponse meurt donc avec l’échange qui
 *  l’a vu partir, et une créature déjà sortie de table n’a rien à récupérer :
 *  son bonus est né et mort avec elle. Quand un bonus de défense positif
 *  expire, les PV actuels sont limités au nouveau maximum, sans retirer une
 *  seconde fois les blessures déjà subies. */
// MOBA keeps the captured presence off-board rather than discarding it.
// Timed effects must still expire while it is held, or a later release would
// resurrect a temporary buff, freeze, or end-of-turn keyword indefinitely.
function prisonnieresMoba(duel, cote) {
  if (!duel.moba) return [];
  return duel[autre(cote)].creatures.map((capteur) => capteur.enCale?.entite).filter(Boolean);
}
function annulerBonusTemporaires(duel, tourFerme) {
  for (const cote of ['joueur', 'sorcier']) {
    const camp = duel[cote];
    const carnet = camp.bonusTemporaires ?? [];
    if (!carnet.length) continue;
    const restants = [];
    const effaces = [];
    for (const entry of carnet) {
      if (entry.tour && entry.tour !== tourFerme) {
        restants.push(entry);
        continue;
      }
      // Un renfort « fin du prochain tour » traverse aussi le tour adverse.
      if (entry.finsDeTourRestantes > 1) {
        entry.finsDeTourRestantes -= 1;
        restants.push(entry);
        continue;
      }
      const entite = camp.creatures.find((candidate) => candidate.id === entry.entiteId)
        ?? prisonnieresMoba(duel, cote).find((candidate) => candidate.id === entry.entiteId);
      if (!entite) continue;
      entite.atk = Math.max(0, entite.atk - (entry.atk ?? 0));
      const bonusDefense = entry.def ?? 0;
      entite.pvMax = Math.max(0, (entite.pvMax ?? 0) - bonusDefense);
      // Une défense temporaire ne devient pas un soin gratuit à l’expiration
      // pour les Vikings : retirer le renfort conserve leurs blessures.
      entite.pv = bonusDefense > 0
        ? Math.min(plafondSoinCreature(entite, entite.pvMax), cardHasPrintedType(entite.carteId, 'Viking')
          ? Math.max(1, entite.pv - (entry.pvDelta ?? bonusDefense)) : entite.pv)
        : Math.max(0, entite.pv - (entry.pvDelta ?? bonusDefense));
      if (Object.hasOwn(entry, 'defDelta')) {
        const variationDefense = entry.defDelta ?? bonusDefense;
        entite.def = variationDefense < 0
          ? Math.min(Math.max(0, entite.pv), Math.max(0, entite.def - variationDefense))
          : Math.min(entite.def, Math.max(0, entite.pv));
      } else {
        entite.def = Math.min(entite.def, Math.max(0, entite.pv));
      }
      if (duel.moba && !camp.creatures.includes(entite)) { entite.pvMax = Math.max(1, entite.pvMax); entite.pv = Math.max(1, entite.pv); entite.def = Math.max(1, entite.def); }
      // Le Tribut prêté par l'Offrande de lin repart avec le renfort.
      if (entry.tribut) entite.tribut = Math.max(0, (entite.tribut ?? 0) - entry.tribut);
      // L'Overkill prêté par le Mur de boucliers repart aussi, sans éteindre
      // celui de la carte ni celui d'une arme encore tenue.
      if (entry.overkill) {
        entite.overkillTemporaire = Math.max(
          0,
          (entite.overkillTemporaire ?? entry.overkill) - entry.overkill,
        );
        entite.overkill = Boolean(rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.overkill ?? ficheCapacitesEntite(entite)?.overkill)
          || Boolean(armeCarteDe(entite)?.donne?.overkill)
          || entite.overkillTemporaire > 0
          // L'Overkill prêté par la Furie (le Maître du marteau) ne part pas
          // avec le renfort temporaire d'un sort.
          || Boolean(gainsFurieActifs(duel, entite)?.overkill);
      }
      if (entry.envol) {
        entite.envolTemporaire = Math.max(0, (entite.envolTemporaire ?? 0) - entry.envol);
        entite.envol = entite.envolTemporaire > 0 || Boolean(ficheCapacitesEntite(entite)?.envol || rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.envol)
          || Boolean(armeCarteDe(entite)?.donne?.envol) || Boolean(gainsFurieActifs(duel, entite)?.envol);
      }
      if (entry.poison) delete entite.poisonAccorde;
      if (entry.volDeVie) {
        entite.volDeVieTemporaire = Math.max(0, (entite.volDeVieTemporaire ?? 0) - entry.volDeVie);
        recalculerVolDeVie(entite);
      }
      if (entry.coupRapide) {
        entite.coupRapideTemporaire = Math.max(
          0,
          (entite.coupRapideTemporaire ?? entry.coupRapide) - entry.coupRapide,
        );
        entite.coupRapide = Boolean(ficheCapacitesEntite(entite)?.coupRapide)
          || Boolean(armeCarteDe(entite)?.donne?.coupRapide)
          || entite.coupRapideTemporaire > 0;
      }
      if (entry.coupCritique) {
        entite.coupCritiqueTemporaire = Math.max(0, Math.round(
          ((entite.coupCritiqueTemporaire ?? entry.coupCritique) - entry.coupCritique) * 1e12,
        ) / 1e12);
        recalculerCoupCritique(entite);
      }
      // Le bouclier prêté par le Rempart repart avec le tour — s'il n'a pas
      // été consommé. Celui d'une arme encore tenue reste : il ne vient pas
      // du sort.
      if (entry.bouclier) {
        if (entite.bouclier > 0 && !entite.arme?.bouclier && !entite.bouclierDefenseAjoute) {
          entite.bouclier = 0;
          entite.bouclierEpuise = false;
        }
        entite.bouclierDuSort = false;
      }
      effaces.push(entite.name);
    }
    camp.bonusTemporaires = restants;
    if (!effaces.length) continue;
    duel.log.push(`Le renfort s’évapore (${effaces.join(', ')}).`);
    if (camp.creatures.some((entite) => !(entite.pv > 0))) rpgActionsEtat(duel);
  }
}

/** L'Infiltration accordée pour un tour (le ralliement de Tin Hinan) ne dure
 *  que le tour qui l'a vue naître : à la fin du tour, chaque créature
 *  redevient bloquable — sauf source permanente : l'Infiltration imprimée ou
 *  celle de l'arme portée (le Takouba) survit au changement de tour. Les
 *  statistiques gagnées, elles, restent acquises. Un compteur explicite
 *  prolonge l’Infiltration accordée jusqu’au prochain tour de son contrôleur ;
 *  une attaque ou une activation la consomme toujours immédiatement. */
function annulerInfiltrations(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of [...duel[cote].creatures, ...prisonnieresMoba(duel, cote)]) {
      if (duel.tour === cote && entite.infiltrationToursRestants > 0) entite.infiltrationToursRestants -= 1;
      entite.infiltrationTour = (entite.infiltrationToursRestants ?? 0) > 0;
      entite.rapiditeAccordee = false;
      entite.infiltration = entite.infiltrationTour || (Boolean(ficheCapacitesEntite(entite)?.infiltration || rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.infiltration) && !entite.infiltrationImprimeeConsommee)
        || (Boolean(armeCarteDe(entite)?.donne?.infiltration) && !entite.arme?.infiltrationConsommee);
    }
  }
}

/**
 * Gèle une créature (la Poigne de givre, le Verglas) : ni attaque ni blocage
 * jusqu'à la fin du **prochain tour de son contrôleur** — si le gel tombe
 * pendant le tour du contrôleur, il couvre donc le tour en cours et le
 * suivant ; sinon, le prochain tour du contrôleur. `gelToursRestants` compte
 * les tours du contrôleur qui restent à couvrir, décomptés à `rpgFinDeTour`.
 */
/** `source` : `{ cote, id }` de la créature qui gèle ; sinon, le sort vient du
 * sorcier d'en face. Le signal ne sert qu'au dessin du souffle. */
function gelerEntite(duel, entite, source = null) {
  const proprietaire = duel.joueur.creatures.some((candidate) => candidate.id === entite.id)
    ? 'joueur' : 'sorcier';
  entite.gelToursRestants = duel.tour === proprietaire ? 2 : 1;
  journaliserAnimationCombat(duel, { type: 'gel', cote: proprietaire, entiteId: entite.id,
    source: source?.id ? { type: 'creature', cote: source.cote, entiteId: source.id }
      : { type: 'sorcier', cote: source?.cote ?? autre(proprietaire) } });
  duel.log.push(`${entite.name} est gelée : ni attaque ni blocage jusqu’à la fin de son prochain tour.`);
}

// Chaque source de gel tente indépendamment de geler l'adversaire avant les blessures.
function gelerAdversaireDePorteur(duel, porteur, cible) {
  if (!porteur || estEtourdie(porteur) || !cible) return;
  const carte = ficheCapacitesEntite(porteur);
  const arme = armeCarteDe(porteur);
  const sources = [];
  if (carte?.gelCombatChance) sources.push({ source: carte, chance: carte.gelCombatChance });
  if (porteur.gelCombatChanceSite > 0) sources.push({ source: carte, chance: porteur.gelCombatChanceSite });
  if (arme?.porteurAvantDegats?.type === 'gel') sources.push({ source: arme, chance: arme.porteurAvantDegats.chance });
  const affaiblissement = arme?.porteurAvantDegats;
  if (affaiblissement?.type === 'affaiblissement'
      && (hasardParDuel.get(duel) ?? Math.random)() < affaiblissement.chance
      && !rpgEstProtegee(cible, cardColors(arme)) && !rpgEstProtegeeDesSorts(cible, cardColors(arme), 'capacite')) {
    if (cible.bouclier > 0) {
      briserBouclier(cible);
      duel.log.push(`Le bouclier de ${cible.name} bloque l’affaiblissement de ${arme.name} et tombe.`);
    } else {
      const variation = -Math.min(1, Math.max(0, cible.atk));
      if (variation) {
        cible.atk += variation;
        const coteCible = duel.joueur.creatures.includes(cible) ? 'joueur' : 'sorcier';
        (duel[coteCible].bonusTemporaires ??= []).push({ entiteId: cible.id, atk: variation, def: 0, tour: duel.tour });
        journaliserEffetNefaste(duel, coteCible, cible);
        duel.log.push(`${arme.name} affaiblit ${cible.name} : −1 ATQ jusqu’à la fin du tour.`);
      }
    }
  }
  for (const { source, chance } of sources) {
    if ((hasardParDuel.get(duel) ?? Math.random)() >= chance) continue;
    if (rpgEstProtegee(cible, cardColors(source)) || rpgEstProtegeeDesSorts(cible, cardColors(source), 'capacite')) continue;
    if (cible.bouclier > 0) {
      briserBouclier(cible);
      duel.log.push(`Le bouclier de ${cible.name} bloque le gel de ${source.name} et tombe.`);
      continue;
    }
    gelerEntite(duel, cible, { cote: duel.joueur.creatures.some((e) => e.id === porteur.id) ? 'joueur' : 'sorcier', id: porteur.id });
  }
}

/**
 * Durée, en tours du contrôleur, d'un interdit « jusqu'à la fin de son
 * prochain tour » (le venin de la Vipère, la lune de Bakunawa) : la même
 * horloge que le gel — 2 si son tour est en cours, 1 sinon.
 */
function dureeJusquAuProchainTour(duel, entite) {
  const proprietaire = duel.joueur.creatures.some((candidate) => candidate.id === entite.id)
    ? 'joueur' : 'sorcier';
  return duel.tour === proprietaire ? 2 : 1;
}

/**
 * Butin (le set Sable) : quand une créature dotée du mot-clé touche le
 * sorcier adverse directement en combat, son contrôleur gagne 1 or.
 * Même chemin que les déclencheurs d’armes : les bilans de
 * combat disent qui a frappé le sorcier et pour combien.
 */
function declencherButins(duel, cote, bilans) {
  let declenche = false;
  for (const bilan of bilans) {
    if (!(bilan.sorcier > 0) || bilan.direct === false) continue;
    const entite = duel[cote].creatures.find((candidate) => candidate.id === bilan.id)
      ?? (duel.moba ? bilan.sourceExileeParConquete : null);
    const carte = entite ? rpgCarteEvolution(ficheCapacitesEntite(entite), entite) : null;
    if (!(entite?.butin ?? Boolean(carte?.butin))) continue;
    gagnerOr(duel, cote, 1, `Butin — ${entite.name}`, origineGainOr(duel, cote, entite));
    declenche = true;
  }
  return declenche;
}

/**
 * Tribut (le set Ténèbres) : quand une créature dotée du mot-clé touche le
 * sorcier adverse, il perd N PV et son contrôleur en gagne N — même chemin
 * que le Butin : les bilans de combat disent qui a frappé le sorcier et pour
 * combien. Jamais écrit en « dégâts » : la Braise garde les dégâts nus.
 */
function declencherTributs(duel, cote, bilans, surTransfertMoba = null) {
  let declenche = false;
  for (const bilan of bilans) {
    // Le transfert est réservé au contact direct réellement payé : un
    // excédent d'Overkill ou un coup contre une créature ne suffit pas.
    if (!bilan.direct || !(bilan.sorcier > 0)) continue;
    const entite = duel[cote].creatures.find((candidate) => candidate.id === bilan.id);
    const montant = entite && !estNeutraliseeEnCombat(entite) && !entite.overkill && bilan.tributDeclare?.paye
      ? Math.max(0, Number(bilan.tributDeclare.montant) || 0) : 0;
    if (!(montant > 0)) continue;
    if (duel.moba) {
      const voies = mobaVoiesCombat(duel.moba, entite.mobaLane);
      let effectue = false;
      for (const voie of voies) {
        const transfert = transfertVieMoba(duel, cote, voie, montant);
        if (!transfert.ok) continue;
        effectue = true;
        surTransfertMoba?.(transfert, entite);
      }
      if (!effectue) continue;
    } else transfertVie(duel, cote, montant);
    // Le journal des Tributs retient la créature : le fil de sable de la table
    // part de son emplacement réel, là où le journal des transferts, lui, ne
    // connaît que le camp qui reçoit la vie.
    journaliserTribut(duel, cote, entite.id, montant);
    duel.log.push(`Tribut : ${entite.name} touche le sorcier — ${
      cote === 'joueur' ? `le sorcier perd ${montant} PV, vous en gagnez ${montant}`
        : `vous perdez ${montant} PV, le sorcier en gagne ${montant}`}.`);
    declenche = true;
    if (duel.moba?.winner) break;
  }
  return declenche;
}

/** Le Tribut ne renforce que la frappe directe contre le sorcier, jamais un
 * échange contre une créature ou une riposte de bloqueur. La valeur reste
 * temporaire : l’ATQ imprimée de l’entité n’est pas modifiée. */
function bonusTributPourFrappeDirecte(entite) {
  return estNeutraliseeEnCombat(entite) || entite?.overkill
    ? 0 : Math.max(0, Number(entite?.tribut) || 0);
}

/** Paie le Tribut immédiatement après la validation d'une attaque directe.
 * L'état renvoyé est figé dans la déclaration : une réponse ne peut ni refaire
 * payer le Tribut ni réactiver un Tribut resté impayé. */
export function rpgPayerTributDirect(duel, cote, entite, voie = null) {
  const montant = bonusTributPourFrappeDirecte(entite);
  const resultat = { montant, paye: false };
  if (!(montant > 0)) return resultat;

  let paye = false;
  if (duel?.moba) {
    const paiement = mobaPayerPrix(duel.moba, cote, voie, montant);
    paye = Boolean(paiement.ok);
    if (paye) resultat.voie = voie;
  } else {
    const camp = duel?.[cote];
    if (Number(camp?.pv) > montant) {
      camp.pv -= montant;
      paye = true;
    }
  }
  if (paye) {
    resultat.paye = true;
    rpgNoterPrixPv(duel, cote, montant);
    duel.log?.push(`Tribut : ${cote === 'joueur' ? 'vous payez' : 'le sorcier paie'} ${montant} PV${duel.moba ? ` de la voie ${voie}` : ''} pour activer celui de ${entite?.name ?? 'la créature'}.`);
  } else {
    duel.log?.push(`Tribut : ${entite?.name ?? 'la créature'} ne s'active pas — il faut plus de ${montant} PV${duel.moba ? ` sur la voie ${voie}` : ''} pour le payer.`);
  }
  return resultat;
}

/** Annule un paiement préparatoire lorsque la déclaration n'atteint finalement
 * pas le sorcier (blocage, redirection vers une créature ou attaque annulée). */
export function rpgRembourserTributDirect(duel, cote, entite, tributDeclare, voie = null, cause = 'l’attaque n’a pas atteint le sorcier') {
  if (!tributDeclare?.paye) return false;
  const montant = Math.max(0, Number(tributDeclare.montant) || 0);
  if (!(montant > 0)) return false;

  if (duel?.moba) {
    const laneId = tributDeclare.voie ?? voie
      ?? (entite?.mobaLane ? mobaVoieCombat(duel.moba, cote, entite.mobaLane) : null);
    const lane = mobaVoie(duel.moba, laneId);
    if (!lane?.hp || !Number.isFinite(lane.hp[cote])) return false;
    const remboursement = mobaSoigner(duel.moba, cote, laneId, montant);
    // Un effet de réponse peut fermer la voie avant l'annulation de l'attaque.
    // La restitution d'un prix n'est pas un soin de jeu : elle restaure alors
    // directement les PV qui avaient été prélevés à la déclaration.
    if (!remboursement.ok) lane.hp[cote] += montant;
  } else {
    const camp = duel?.[cote];
    if (!camp) return false;
    camp.pv = (Number(camp.pv) || 0) + montant;
  }

  const camp = duel?.[cote];
  if (camp) camp.prixPvPayes = Math.max(0, (Number(camp.prixPvPayes) || 0) - montant);
  tributDeclare.paye = false;
  tributDeclare.rembourse = true;
  duel.log?.push(`Tribut : ${entite?.name ?? 'la créature'} récupère ${montant} PV, car ${cause}.`);
  return true;
}

/* ── La cale des corsaires (set Lettres de Marque, doc 18) ────────────────────
   L'Abordage prend la créature vaincue en cale au lieu de la détruire ; la
   cale la détient face visible (une seule place par capteur) ; il n'y a pas
   de rachat : la détenue ne revient qu'en **faisant quitter la table au
   capteur** — détruit (elle revient en jeu), exilé ou renvoyé en main (elle
   revient en main). */

/** Met à jour le bonus qui n'existe que tant que la cale est occupée. */
function synchroniserCaleComble(entite) {
  if (!entite) return;
  const carte = ficheCapacitesEntite(entite);
  const voulu = entite.enCale ? Math.max(0, Number(carte?.caleComble?.atk) || 0) : 0;
  const delta = voulu - Math.max(0, Number(entite.caleCombleBonusAtk) || 0);
  entite.atk = Math.max(0, (Number(entite.atk) || 0) + delta);
  entite.caleCombleBonusAtk = voulu;
  entite.butin = Boolean(carte?.butin || (entite.enCale && carte?.caleComble?.butin));
}

/**
 * Le seuil de prise de l'Abordage (set Lettres de Marque) : le coût de la
 * carte captrice − 1 — une créature qui coûte 5 prend tout ce qui coûte 4 ou
 * moins. L'imprimé (`carte.abordage`, déjà au barème) prime ; sans imprimé,
 * les sceaux du camp étendent le même barème aux créatures qui arrivent :
 * `camp.abordageDesArrivees` (la Lettre de marque, tout le tour) ou
 * `camp.prochaineArriveeAbordage` (le Pilote de la Carreira, la seule
 * prochaine créature jouée). `prochaineOfferte` est l'instantané du sceau du
 * Pilote **au début de la pose** : il arme la créature en train d'accoster
 * sans que le Pilote puisse s'armer lui-même à sa propre arrivée. Renvoie
 * `null` quand la carte n'accoste pas.
 */
function seuilAbordage(
  carte,
  camp,
  prochaineOfferte = Boolean(camp?.prochaineArriveeAbordage),
  // Le Lien du Chasseur : la lettre qu'il scelle ouvre un coût de plus. Le
  // seuil passe au coût **plein** — la prochaine créature prend ce qu'elle
  // coûte elle-même, là où toutes les autres lettres s'arrêtent à coût − 1.
  //
  // Ce drapeau est lu en **instantané**, comme `prochaineOfferte` : le sceau
  // est consommé par la pose, avant que la prise ne soit tirée. Le relire
  // sur le camp à ce moment-là donnerait toujours `false`, et la lettre du
  // Chasseur retomberait au barème ordinaire.
  seuilPlein = Boolean(camp?.prochaineArriveeAbordageSeuilPlein) && prochaineOfferte,
) {
  if (carte?.kind === 'site') return null;
  if (Number.isFinite(carte?.abordage)) return carte.abordage;
  // Pas de contrôle de `kind` ici : les fiches des sets n'en portent pas
  // toutes (seules les magies et les armes l'impriment), et la fonction ne
  // sert que pour des créatures posées par `rpgJouerCreature`.
  if ((camp?.abordageDesArrivees || prochaineOfferte) && carte?.kind !== 'magie' && carte?.kind !== 'arme') {
    const cout = Math.max(0, Number(carte.cost) || 0);
    return seuilPlein ? cout : Math.max(0, cout - 1);
  }
  return null;
}

/**
 * Une créature est prisable en cale : pas une figure légendaire (on les tue,
 * on ne les vend pas), pas une tenace (on ne prend pas ce qui reviendra), pas
 * protégée contre la couleur de la source, et de coût ≤ seuil. Les jetons de
 * créature sont prisables depuis n’importe quel seuil d’abordage.
 */
export function rpgPriseEnCaleLegale(victime, couleurs, seuil) {
  if (!victime) return false;
  const carte = ficheCapacitesEntite(victime);
  if (!carte || carte.kind === 'hero') return false;
  if (!victime.silence && carte.insaisissable) return false;
  if (victime.tenaciteDisponible) return false;
  if (rpgEstProtegee(victime, couleurs)) return false;
  // Le surcoût d’un Grappin porté compte : une créature équipée vaut son
  // coût augmenté face au seuil de prise.
  return rpgCoutEntite(victime) <= seuil;
}

/**
 * La prize que l'IA (ou la pose sans désignation) tire de la table : la
 * créature légale au meilleur butin — le coût d'abord, la menace ensuite.
 */
function meilleurePriseAbordage(duel, coteVictime, couleurs, seuil, accessible = () => true) {
  return duel[coteVictime].creatures
    .filter((victime) => accessible(victime) && rpgPriseEnCaleLegale(victime, couleurs, seuil))
    .map((victime) => ({
      victime,
      score: rpgCoutEntite(victime) * 10 + (victime.atk ?? 0) + (victime.pv ?? 0),
    }))
    .sort((a, b) => b.score - a.score)[0]?.victime ?? null;
}

/**
 * La créature adverse vaincue quitte la table par la cale du capteur. Elle
 * libère sa case, perd tout (ses armes tombent au cimetière, comme un mort)
 * et ne déclenche RIEN — ni journal des destructions, ni Harakiri, ni capacité
 * de mort, ni quêtes. Sa propre cale, si elle en tenait une, s'ouvre d'abord :
 * quitter la table ouvre toujours.
 */
// Une créature capturée peut revenir comme la même présence : retirer les
// bonus des armes-sorts et leur armure restante avant de les détacher, comme
// Brise-lame, afin qu'une arme au cimetière ne renforce plus son ancien porteur.
function retirerBonusArmesPourCale(entite) {
  let atk = 0, def = 0;
  for (const id of entite.armes ?? []) {
    const effet = ancienneArmeAttachee(id)?.effet;
    atk += Number(effet?.atk) || 0;
    def += Number(effet?.def) || 0;
    const lien = entite.lienArmesBonus?.[id];
    if (lien) { atk += lien.atk ?? 0; def += lien.def ?? 0; delete entite.lienArmesBonus[id]; }
  }
  const armure = (entite.armuresMagiques ?? []).reduce((total, item) => total + (Number(item.restant) || 0), 0);
  entite.armuresMagiques = [];
  entite.atk = Math.max(0, entite.atk - atk);
  entite.pvMax = Math.max(1, (entite.pvMax ?? entite.def) - def);
  entite.def = Math.max(1, entite.def - armure - Math.min(0, def));
  entite.pv = Math.max(1, Math.min(entite.pv - armure - Math.min(0, def), entite.pvMax));
  entite.def = Math.min(entite.def, entite.pv);
}

function prendreEnCale(duel, capteur, victime, sourceSnapshot = null, coteVictime = null) {
  if (!capteur || capteur.enCale) return false;
  // Une figure légendaire ne se vend pas, la Tenacité refuse la cale comme
  // elle refuse la mort, et l'insaisissable (La Barbe Noire) glisse toujours
  // entre les grappins (garde pour les appels directs du moteur : la
  // désignation de l'arrivée a déjà filtré tout cela).
  if (ficheCapacitesEntite(victime)?.kind === 'hero') return false;
  if (ficheCapacitesEntite(victime)?.insaisissable) return false;
  if (victime?.tenaciteDisponible) return false;
  const coteCapteur = duel.joueur.creatures.some((candidate) => candidate.id === capteur.id)
    ? 'joueur' : 'sorcier';
  const coteVictimeEffective = coteVictime ?? autre(coteCapteur);
  ouvrirCale(duel, coteVictimeEffective, victime);
  // Les mots-clés donnés tant que la créature est en jeu ne suivent pas
  // sa présence hors du champ, même si la cale la restitue plus tard.
  delete victime.defenseurAccorde;
  capteur.enCale = {
    carteId: victime.carteId,
    name: victime.name,
    // La présence elle-même, telle qu'elle était au moment du crochet. Elle
    // revient EN JEU si le capteur meurt (voir `ouvrirCale`) : sa fiche est
    // relue par la cale, sa mémoire de table (attaque, défense, PV, auras
    // déjà comptées, marques) reste intacte — c'est un retour, pas une
    // nouvelle arrivée.
    entite: victime,
  };
  synchroniserCaleComble(capteur);
  duel[coteVictimeEffective].creatures = duel[coteVictimeEffective].creatures
    .filter((candidate) => candidate.id !== victime.id);
  if (duel.moba) mobaRetirer(duel.moba, coteVictimeEffective, victime.id);
  retirerBonusArmesPourCale(victime);
  detacherArmes(duel, coteVictimeEffective, victime);
  terminerSilenceNouvellePresence(duel, victime);
  // Une prise conserve la présence pour son retour : l'arme tombe au cimetière
  // sans laisser ses bonus de stats ou son surcoût attachés au prisonnier.
  if (victime.arme) retirerArme(duel, coteVictimeEffective, victime);
  else armeAuCimetiere(duel, coteVictimeEffective, victime);
  victime.coupRapide = Boolean(ficheCapacitesEntite(victime)?.coupRapide) || (victime.coupRapideTemporaire ?? 0) > 0;
  recalculerVolDeVie(victime); recalculerCoupCritique(victime); recalculerEsquive(victime);
  journaliserPriseEnCale(duel, capteur, coteCapteur, victime, coteVictimeEffective);
  duel.log.push(`${capteur.name} prend ${victime.name} en cale — détenue, pas détruite.`);
  duel.combatFeed = duel.combatFeed ?? [];
  duel.combatFeed.push({
    id: `${victime.id}:prise:${duel.log.length}`,
    type: 'prise',
    victim: { id: victime.id, name: victime.name, carteId: victime.carteId, cote: coteVictimeEffective },
    killers: [sourceSnapshot ?? { id: capteur.id, name: capteur.name, carteId: capteur.carteId, cote: coteCapteur }],
  });
  duel.combatFeed = duel.combatFeed.slice(-12);
  // La Cargaison paie aussi à la prise : le convoi est assuré contre la capture.
  declencherCargaison(duel, coteVictimeEffective, victime);
  // Le Grappin d'abordage (`priseEnCale`) : chaque prise vaut son pesant de soins.
  const carteArme = armeCarteDe(capteur);
  if (carteArme?.priseEnCale) {
    appliquer(duel, coteCapteur, carteArme.priseEnCale, null, capteur.id,
      cardColors(carteArme), 'capacite', carteArme.id);
  }
  // Le Négociant encaisse sa commission à chaque prise, des deux côtés de la mer.
  declencherPrises(duel);
  return true;
}

/**
 * La cale d'un capteur s'ouvre à sa sortie de table — destruction, sacrifice,
 * renvoi en main, exil, capture — et jamais autrement : la cale ne se vide pas
 * d'elle-même.
 *
 * Deux issues, selon la façon dont le capteur quitte la table :
 * - **il est détruit ou sacrifié** (`enJeu: true`) : le
 *   prisonnier revient **en jeu**, sur le champ de bataille de son
 *   propriétaire, avec l'attaque et la défense qu'il avait avant la prise. Ce
 *   n'est pas une arrivée : aucun effet d'arrivée ne se déclenche. Comme la
 *   renaissance de Tenacité, il revient avec le mal d'invocation : il ne
 *   peut attaquer avant son prochain tour que s’il a Rapidité ;
 * - **il est renvoyé, exilé ou capturé** (capture par un
 *   autre corsaire) : le prisonnier retourne dans la **main** de son
 *   propriétaire.
 *
 * Le retour en jeu exige une place libre sur le champ (mode sans terrains) :
 * s'il n'y en a pas, la carte part en main — la cale ne se referme jamais.
 */
function ouvrirCale(duel, cote, entite, { enJeu = false } = {}) {
  const cale = entite?.enCale;
  if (!cale) return false;
  entite.enCale = null;
  synchroniserCaleComble(entite);
  const coteProprietaire = autre(cote);
  const camp = duel[coteProprietaire];
  const prisonniere = cale.entite;
  // Permanent assignment survives capture. Restore the original slot if
  // free, otherwise another slot in that same active lane; never relocate to
  // a different lane. A full/inactive lane falls back to the owner's hand.
  const voieOrigine = duel.moba && prisonniere ? mobaVoie(duel.moba, prisonniere.mobaLane) : null;
  const slots = voieOrigine?.active && !duel.moba.winner ? voieOrigine.slots[coteProprietaire] : null;
  const offset = { left: 0, center: 2, right: 3 }[voieOrigine?.id];
  const ancienSlot = slots && Number.isInteger(prisonniere.emplacement) ? prisonniere.emplacement - offset : -1;
  const slotMoba = slots ? (slots[ancienSlot] === null ? ancienSlot : slots.indexOf(null)) : -1;
  const prefere = duel.moba ? offset + slotMoba : prisonniere?.emplacement;
  if (enJeu && prisonniere && placesLibresChamp(duel, coteProprietaire) > 0 && (!duel.moba || slotMoba >= 0)
    && (!lignesActives(duel) || duel.moba || emplacementRenfort(duel, coteProprietaire, null, cardById(prisonniere.carteId)))
    // Choisir avant de remettre la détenue sur le champ : son ancienne case
    // ne doit pas masquer une créature qui l’occupe désormais.
    && (duel.modeMana !== RPG_MODE_MANA_ESSAI || placerDansEmplacement(duel, coteProprietaire, prisonniere, prefere))) {
    // La détenue reprend sa présence : ses statistiques sont celles de la
    // prise, ses auras déjà comptées dans ses chiffres (`auraSableBonus` et
    // consorts), donc `rafraichirAuras` ne les comptera pas deux fois. Seul
    // l'engagement se remet à neuf, mais ce retour est une nouvelle arrivée.
    prisonniere.malInvocation = true;
    prisonniere.rapiditeAccordee = false;
    prisonniere.ready = true;
    prisonniere.attaquee = false;
    // La cale a retiré la créature du jeu : son retour ouvre une nouvelle
    // présence, même si ses statistiques et son identifiant sont conservés.
    prisonniere.activationUtiliseeMatch = false;
    prisonniere.activationUtiliseeCeTour = false;
    prisonniere.activationUtilisee = false;
    delete prisonniere.activationRechargeToursRestants;
    prisonniere.activationArmeUtilisee = false;
    delete prisonniere.activationArmeRechargeToursRestants;
    prisonniere.aActiveEffetCeTour = false;
    prisonniere.reponseEngagee = false;
    prisonniere.contrePrepare = false;
    // Une ancienne avancée ne déplace pas le retour dans le camp adverse.
    delete prisonniere.campPose;
    delete prisonniere.avancee;
    delete prisonniere.caseChoisie;
    camp.creatures.push(prisonniere);
    if (duel.moba && !mobaPlacer(duel.moba, coteProprietaire, voieOrigine.id, slotMoba, prisonniere.id).ok) throw new Error('Retour de cale MOBA incohérent');
    duel.log.push(`La cale de ${entite.name} s’ouvre : ${cale.name} revient en jeu avec ${prisonniere.atk}/${prisonniere.def} — sa prise, pas une arrivée.`);
    return true;
  }
  if (prisonniere?.jeton) {
    duel.log.push(`La cale de ${entite.name} s’ouvre : ${cale.name} cesse d’exister.`);
    return true;
  }
  renvoyerCarteAvecRemboursement(duel, coteProprietaire, cale.carteId);
  duel.log.push(`La cale de ${entite.name} s’ouvre : ${cale.name} retourne ${estCarteAscension(cale.carteId) ? 'dans sa réserve d’Ascension' : 'dans la main de son propriétaire'}.`);
  return true;
}

/**
 * Cargaison N : quand la créature meurt OU est prise en cale, son propriétaire
 * pioche N cartes — l'assurance du convoi. Même chemin de pioche que le
 * Kraken (`pioche`), jamais écrit en dégâts (règle de direction §11).
 */
function declencherCargaison(duel, coteProprietaire, entite, mort = false) {
  const carte = ficheCapacitesEntite(entite);
  const n = Math.max(0, Number(carte?.cargaison) || 0);
  if (!n) return false;
  if (mort) journaliserFlashCarte(duel, coteProprietaire, entite.id, entite.carteId, 'destruction');
  appliquer(duel, coteProprietaire, { type: 'pioche', amount: n },
    null, null, cardColors(carte), 'capacite', carte.id);
  duel.log.push(`Cargaison : ${entite.name} paie son assurance — ${
    coteProprietaire === 'joueur' ? 'vous piochez' : 'le sorcier pioche'} ${n} carte${n > 1 ? 's' : ''}.`);
  return true;
}

/** Le déclencheur `prise` (le Négociant) : chaque fois qu'une créature est
 *  prise en cale — par qui que ce soit —, le contrôleur de chaque Négociant
 *  en jeu pioche une carte : la commission se paie des deux côtés de la mer. */
function declencherPrises(duel) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of duel[cote].creatures) {
      const carte = ficheCapacitesEntite(entite);
      const n = Math.max(0, Number(carte?.declenchePrise) || 0);
      if (!n) continue;
      appliquer(duel, cote, { type: 'pioche', amount: n },
        null, null, cardColors(carte), 'capacite', carte.id);
      duel.log.push(`Prise : ${entite.name} encaisse sa commission — ${
        cote === 'joueur' ? 'vous piochez' : 'le sorcier pioche'} ${n} carte${n > 1 ? 's' : ''}.`);
    }
  }
}

/**
 * Le cœur pesé : le camp cible PERD `montant` PV (jamais des « dégâts » —
 * règle de direction §11), le camp source les GAGNE en entier : la vie peut
 * dépasser 25, le maximum suit le gain (`rpgGagnerVie`). La perte peut
 * éteindre un sorcier : `rpgVainqueur` lit les PV comme après le combat.
 */
function transfertVie(duel, coteSource, montant, sourceCarteId = null) {
  const n = Math.max(0, Number(montant) || 0);
  if (!n) return { perdu: 0, gagne: 0 };
  const perdant = duel[autre(coteSource)];
  perdant.pv -= n;
  // La vie perdue par le cœur pesé est un dégât infligé : elle compte pour
  // la quête « le sorcier saigne ».
  perdant.degatsRecus = (perdant.degatsRecus ?? 0) + n;
  const gagne = rpgGagnerVie(duel, coteSource, n);
  // Le journal reste hors de l'état JSON : la balance des Heures de la table
  // s'y allume, sans alourdir la partie sérialisée.
  journaliserTransfert(duel, coteSource, n, sourceCarteId);
  return { perdu: n, gagne };
}

/**
 * Qui tient Boualem ? Un camp humain désigne lui-même la nouvelle cible du
 * contresort ; l'IA (et le sorcier d'un duel solo) choisit seule. En PvP, les
 * deux sièges sont humains : chacun répond de son côté (`duel.pvp`).
 */
function controleurHumain(duel, cote) {
  return cote === 'joueur' || Boolean(duel.pvp);
}

/**
 * Les créatures qui peuvent recevoir l'effet contré : celles du camp qui joue
 * Boualem — jamais Boualem lui-même, jamais un mort, jamais une créature
 * protégée contre la couleur de la source. C'est la liste EXACTE dans laquelle
 * le contrôleur de Boualem a le droit de choisir.
 */
function ciblesContresortBoualem(duel, defenseur, cibleId, sourceElement, sourceType = null, effet = null, combattantId = null, sourceActivation = null, sourceCote = null, sourceEffet = null, ciblageActivation = false, cibleUniqueActivation = false) {
  const effetCible = effet ?? cardById(sourceActivation?.carteId)?.activation?.effet ?? null;
  return ['joueur', 'sorcier'].flatMap((camp) => duel[camp].creatures
    .filter((entite) => {
      const cibleUniqueAdverse = ciblageActivation && cibleUniqueActivation
        && sourceCote && camp === autre(sourceCote);
      return entite.id !== cibleId && entite.id !== combattantId && entite.pv > 0
        && (sourceType !== 'magie' || rpgCibleSortVisible(entite))
        && (!(ciblageActivation || sourceActivation) || rpgCibleActivationVisible(entite))
        && cibleActivationRespecteRestrictions(entite, effetCible)
        && (!effetCible?.adversaireSeulement || camp !== sourceCote)
        && (!sourceActivation || cibleUniqueAdverse || (effetCible?.colonneSource
          ? (!effetCible.adversaireSeulement || camp !== sourceCote)
            && rpgDansColonneSource(duel, sourceActivation, sourceCote, entite, camp)
          : cibleDegatsActivationAccessible(duel, sourceCote, sourceActivation, camp, entite)))
        && (!(ciblageActivation || effetCible?.colonneSource || effetCible?.type === 'destruction-cible')
          || cibleRespecteCoutMax({ effet: effetCible }, entite))
        && (!sourceEffet || cibleEffetCreatureAccessible(duel, sourceCote, sourceEffet, camp, entite))
        && (cibleUniqueAdverse || !duel.moba
          || mobaPartageVoie(duel.moba, entite.mobaLane, duel[defenseur].creatures.find((e) => e.id === cibleId)?.mobaLane))
        && !(ciblageActivation && siteProtege(entite)
          && (effetCible?.choixDegats || ['destruction-cible', 'exil', 'retour-main', 'renvoi-main', 'debuff'].includes(effetCible?.type)))
        && !(effetCible?.type === 'destruction-cible'
          && (siteProtege(entite) || !cibleRespecteCoutMax({ effet: effetCible }, entite)))
        && !rpgEstProtegee(entite, sourceElement)
        && !rpgEstProtegeeDesSorts(entite, sourceElement, sourceType);
    })
    .map((entite) => ({ entite, camp })));
}

/** Applique un effet de capacité (arrivée / destruction). `sauf` exclut
 *  l’entité source quand l’effet ne doit pas se viser elle-même. */
/** Une entrée spéciale conserve les vrais coûts/types de sa carte. Les cases
 * sont revérifiées avant chaque retrait de zone ; un champ plein ne mange
 * ni la carte de main/pioche, ni la suivante d'un renfort multiple. */
function emplacementRenfort(duel, cote, voiePreferee = null, carte = null) {
  if (!placesLibresChamp(duel, cote)) return null;
  if (!duel.moba) {
    if (lignesActives(duel) && carte) {
      const emplacement = casesPoseOuvertes(duel, cote, [], cardById(carte.id ?? carte.carteId ?? carte) ?? carte)[0];
      return emplacement === undefined ? null : { emplacement };
    }
    return {};
  }
  const reservee = reservationsInvocation.get(duel[cote]);
  const voies = [...duel.moba.lanes].sort((a, b) => Number(b.id === voiePreferee) - Number(a.id === voiePreferee));
  for (const voie of voies) {
    if (!mobaVoieJouable(duel.moba, cote, voie.id)) continue;
    const offset = { left: 0, center: 2, right: 3 }[voie.id];
    const slot = voie.slots[cote].findIndex((id, i) => id === null && offset + i !== reservee);
    if (slot >= 0) return { voie, slot, emplacement: offset + slot };
  }
  return null;
}

// La réanimation partage le sélecteur de renfort, tout en conservant ses
// règles et validations propres (notamment la case choisie en MOBA).
function effetPourChoixRenfort(source, origine, effetResolue = null) {
  const effet = effetResolue ?? (origine === 'activation' ? source?.activation?.effet
    : origine === 'destruction' ? source?.destruction
      : origine === 'site' ? (source?.site?.effets ?? []).find(item => item.type === 'reanimation')
        : ['renfort-choisi', 'reanimation'].includes(source?.effet?.type) ? source.effet : source?.arrivee);
  return effet?.type === 'reanimation'
    ? { ...effet, type: 'renfort-choisi', zone: 'cimetiere', ascensionAutorisee: !effet.sansAscension, reanimation: true }
    : effet;
}
function candidatsReanimation(duel, cote, effet) {
  return candidatsRenfortChoisi(duel[cote], { ...effet, type: 'renfort-choisi', zone: 'cimetiere', ascensionAutorisee: !effet.sansAscension })
    .filter(c => (!duel.moba || CARTES_COMBAT_AUDITEES.has(c.id))
      && (!lignesActives(duel) || duel.moba || emplacementRenfort(duel, cote, null, cardById(c.id))));
}
function placeChoixRenfort(duel, cote, attente, carte = null) {
  if (!duel.moba || !attente.emplacementMoba) return emplacementRenfort(duel, cote, attente.voiePreferee ?? null, carte);
  const { laneId, slot } = attente.emplacementMoba;
  const voie = duel.moba.lanes.find(v => v.id === laneId);
  if (!voie || !mobaVoieJouable(duel.moba, cote, laneId) || !Number.isInteger(slot)
    || slot < 0 || slot >= voie.slots[cote].length || voie.slots[cote][slot] !== null
    || !placesLibresChamp(duel, cote)) return null;
  return { voie, slot, emplacement: { left: 0, center: 2, right: 3 }[laneId] + slot };
}

/** Choix d'une carte de créature, sans exigence de case libre : ces effets
 * déplacent une carte entre zones et ne sont pas des invocations. */
function candidatsChoixZone(camp, effet) {
  return (camp?.[effet.zone] ?? []).flatMap((id, index) => {
    const carte = cardById(id);
    const valide = carte && ['creature', 'hero'].includes(carte.kind) && !carte.jeton
      && (!effet.couts || effet.couts.includes(carte.cost))
      && (!effet.elements || effet.elements.some(element => cardColors(carte).includes(element)));
    return valide ? [{ id, index, admissible: true }] : [];
  });
}

/** Les entrées différées utilisent la file de choix existante : rien n'entre
 * sur le plateau et aucun effet d'arrivée ne part avant le choix de case.
 * Ces données, sans callback, survivent aux sauvegardes et aux intentions PvP. */
function placementRetourHumain(duel, cote) {
  return duel.modeMana === RPG_MODE_MANA_ESSAI && (cote === 'joueur' || duel.pvp);
}

function casesPlacementRetour(duel, cote, placement) {
  const carte = cardById(placement.entite.carteId) ?? jetonById(placement.entite.carteId);
  if (!carte || !placesLibresChamp(duel, cote)) return [];
  const reservee = reservationsInvocation.get(duel[cote]);
  if (duel.moba) {
    const offsets = { left: 0, center: 2, right: 3 };
    return duel.moba.lanes.flatMap(voie => {
      if (!mobaVoieJouable(duel.moba, cote, voie.id)
        || (placement.voies && !placement.voies.includes(voie.id))) return [];
      return voie.slots[cote].flatMap((id, slot) => id === null && offsets[voie.id] + slot !== reservee
        ? [{ index: offsets[voie.id] + slot, laneId: voie.id, slot }] : []);
    });
  }
  const indices = lignesActives(duel) ? casesPoseOuvertes(duel, cote, [], carte)
    : rpgEmplacementsChamp(duel[cote], champMax(duel), cote).flatMap((e, i) => !e && i !== reservee ? [i] : []);
  return indices.filter(i => !placement.cases || placement.cases.includes(i)).map(index => ({ index }));
}

function demanderPlacementRetour(duel, cote, entite, details = {}) {
  if (!placementRetourHumain(duel, cote)) return false;
  const placementRetour = { entite, ...details };
  if (!casesPlacementRetour(duel, cote, placementRetour).length) return false;
  (duel.renfortsChoixFiles ??= []).push({ cote, renfort: true,
    sourceCarteId: details.sourceCarteId ?? entite.carteId, placementRetour });
  rpgNoterCompteurEntites(duel);
  activerProchainRenfortChoisi(duel);
  return true;
}

function resoudrePlacementRetour(duel, cote, attente, index) {
  const p = attente.placementRetour;
  const places = casesPlacementRetour(duel, cote, p);
  if (!places.length && index === null) {
    const zone = p.origineZone ?? p.renfort?.effet.zone;
    if (zone) duel[cote][zone].push(p.entite.carteId);
    if (p.armeAttacher) duel[cote].cimetiere.push(p.armeAttacher);
    if (duel.moba) duel.mobaRechercheEnAttente = null;
    else duel.renfortChoixEnAttente = null;
    duel.log.push(`${p.entite.name} ne peut pas entrer : aucune case légale libre.`);
    activerProchainRenfortChoisi(duel); reprendreTransitionRetours(duel);
    return { ok: true, sansCreature: true };
  }
  const place = places.find(c => c.index === index);
  if (!place) return { ok: false, raison: 'emplacement' };
  // Revalidation avant toute mutation : une intention répétée ou une case
  // occupée ne peut ni écraser une présence ni rejouer l'arrivée.
  const entite = p.entite;
  const carte = cardById(entite.carteId) ?? jetonById(entite.carteId);
  if (duel.moba) {
    if (!mobaPlacer(duel.moba, cote, place.laneId, place.slot, entite.id).ok) return { ok: false, raison: 'emplacement' };
    entite.mobaLane = mobaVoieCombat(duel.moba, cote, place.laneId);
  }
  entite.emplacement = place.index;
  duel[cote].creatures.push(entite);
  if (duel.moba) duel.mobaRechercheEnAttente = null;
  else duel.renfortChoixEnAttente = null;
  if (p.renfort) return terminerRenfortPlace(duel, cote, entite, { ...p.renfort.attente, cote }, p.renfort.effet);
  if (p.cimetiere) noterSortieCimetiere(duel, cote, carte.id, 'jeu', entite.id);
  if (p.type === 'jeton') {
    projectilesActivation(duel, cote, entite.id, 'portail-jeton', [{ type: 'creature', cote, entiteId: entite.id }]);
    if (p.armeAttacher) resoudreAttachementArme(duel, cote, cardById(p.armeAttacher), entite, true);
  } else {
    journaliserArriveeCreature(duel, cote, entite, p.type ?? 'retour', p.exilEntityId);
    if (p.tenacite) journaliserAnimationCombat(duel, { type: 'retour-tenacite', cote, entiteId: entite.id });
    duel.log.push(`${entite.name} revient automatiquement sur une case libre.`);
    const decksAvant = duel.moba && p.type === 'retour-exil'
      ? ['joueur', 'sorcier'].map(side => duel[side].deck.length) : null;
    if (!preparerArriveeDeRetour(duel, cote, carte, entite)) appliquerArriveeDeRetour(duel, cote, carte, entite);
    if (decksAvant) for (const [i, side] of ['joueur', 'sorcier'].entries()) {
      const count = Math.max(0, decksAvant[i] - duel[side].deck.length);
      if (count) {
        const events = piochesRetourExilMoba.get(duel) ?? [];
        events.push({ side, cardId: carte.id, entityId: entite.id, count });
        piochesRetourExilMoba.set(duel, events);
      }
    }
    if (p.programme) {
      if (duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente) {
        if (duel.transitionRetours) duel.transitionRetours.declenche = carte.retourDeclenche ? { cote, carteId: carte.id } : null;
      } else appliquerDeclencheRetour(duel, cote, carte);
    }
  }
  rafraichirAuras(duel); rpgActionsEtat(duel);
  activerProchainRenfortChoisi(duel);
  reprendreTransitionRetours(duel);
  return { ok: true, entite };
}

/** Les cartes regardées et les choix légaux ne sortent que pour leur propriétaire. */
export function rpgCartesRenfortChoisi(duel, cote) {
  const attente = duel?.renfortChoixEnAttente ?? (duel?.mobaRechercheEnAttente?.renfort ? duel.mobaRechercheEnAttente : null);
  if (!attente || attente.cote !== cote) return [];
  if (attente.placementRetour) return casesPlacementRetour(duel, cote, attente.placementRetour)
    .map(c => ({ ...c, id: attente.placementRetour.entite.carteId, admissible: true }));
  const source = cardById(attente.sourceCarteId);
  const effet = effetPourChoixRenfort(source, attente.origine, attente.effet);
  const camp = duel[cote];
  if (!effet || !camp) return [];
  if (effet.type === 'choix-zone') return candidatsChoixZone(camp, effet);
  if (attente.recherche) return camp.deck.flatMap((id, index) =>
    carteAdmissibleRechercheDeck(id, effet)
      ? [{ id, index, admissible: true }] : []);
  const candidats = new Set((placeChoixRenfort(duel, cote, attente) ? candidatsRenfortChoisi(camp, effet) : [])
    .filter(c => (!duel.moba || CARTES_COMBAT_AUDITEES.has(c.id)) && placeChoixRenfort(duel, cote, attente, cardById(c.id))).map(c => c.index));
  const zone = camp[effet.zone] ?? [];
  const debut = effet.dessus ? Math.max(0, zone.length - effet.dessus) : 0;
  return zone.flatMap((id, index) => (effet.dessus && index >= debut) || candidats.has(index)
    ? [{ id, index, admissible: candidats.has(index) }] : []).reverse();
}

/** Résolution atomique : seul le propriétaire choisit un indice encore légal. */
export function rpgResoudreRenfortChoisi(duel, cote, index = null) {
  const attente = duel?.renfortChoixEnAttente ?? (duel?.mobaRechercheEnAttente?.renfort ? duel.mobaRechercheEnAttente : null);
  if (!attente || attente.cote !== cote) return { ok: false, raison: 'choix' };
  if (attente.placementRetour) return resoudrePlacementRetour(duel, cote, attente, index);
  const carteSource = cardById(attente.sourceCarteId);
  const effet = effetPourChoixRenfort(carteSource, attente.origine, attente.effet);
  const camp = duel[cote];
  if (effet?.type === 'choix-zone' && camp) {
    const candidats = candidatsChoixZone(camp, effet);
    const choix = candidats.find(c => c.index === index);
    if ((!choix && candidats.length) || (!candidats.length && index !== null)) return { ok: false, raison: 'cible' };
    if (choix) {
      const [id] = effet.zone === 'cimetiere' ? retirerCarteCimetiere(camp, choix.index) : camp[effet.zone].splice(choix.index, 1);
      if (effet.destination === 'main') {
        // Changement de zone, pas un renvoi depuis le champ : aucun or.
        ajouterCarteEnMainOuReserve(camp, id);
        if (!estCarteAscension(id)) noterSortieCimetiere(duel, cote, id, 'main');
      } else camp.cimetiere.push(id);
      const destination = effet.destination === 'main' && estCarteAscension(id) ? 'la réserve d’Ascension'
        : effet.destination === 'main' ? 'la main' : 'le cimetière';
      duel.log.push(`${carteSource.name} : ${cardById(id)?.name ?? id} rejoint ${destination}.`);
    } else duel.log.push(`${carteSource.name} : aucune créature admissible.`);
    if (duel.moba) duel.mobaRechercheEnAttente = null;
    else duel.renfortChoixEnAttente = null;
    activerProchainRenfortChoisi(duel);
    if (duel.moba || cote !== 'sorcier' || duel.pvp) reprendreTransitionRetours(duel);
    return { ok: true };
  }
  if (attente.recherche && effet?.type === 'recherche-deck-categories' && camp) {
    const choix = rpgCartesRenfortChoisi(duel, cote).find(c => c.index === index);
    if (!choix) return { ok: false, raison: 'cible' };
    const [id] = camp.deck.splice(index, 1);
    camp.main.push(id);
    presenter(duel, { type: 'recherche', cote, carteId: id });
    duel.renfortChoixEnAttente = null;
    duel.log.push(`${carteSource.name} trouve une carte dans son deck et l’ajoute à sa main.`);
    activerProchainRenfortChoisi(duel);
    if (cote !== 'sorcier' || duel.pvp) reprendreTransitionRetours(duel);
    return { ok: true };
  }
  if (effet?.type !== 'renfort-choisi' || !camp) return { ok: false, raison: 'choix' };
  const place = placeChoixRenfort(duel, cote, attente);
  const candidats = place ? candidatsRenfortChoisi(camp, effet).filter(c => (!duel.moba || CARTES_COMBAT_AUDITEES.has(c.id))
    && placeChoixRenfort(duel, cote, attente, cardById(c.id))) : [];
  const choix = candidats.find(c => c.index === index);
  if ((candidats.length && !choix && !(effet.facultatif && index === null)) || (!candidats.length && index !== null)) return { ok: false, raison: 'cible' };
  const zone = camp[effet.zone];
  const [id] = choix ? (effet.zone === 'cimetiere' ? retirerCarteCimetiere(camp, choix.index) : zone.splice(choix.index, 1)) : [null];
  if (effet.dessus && effet.reste === 'dessous') {
    const nombre = Math.min(effet.dessus - (choix ? 1 : 0), zone.length);
    zone.unshift(...zone.splice(zone.length - nombre, nombre));
  }
  if (effet.melanger) camp.deck = melangerDeck(camp.deck, hasardParDuel.get(duel) ?? Math.random);
  if (duel.moba) duel.mobaRechercheEnAttente = null;
  else duel.renfortChoixEnAttente = null;
  if (!id) {
    duel.log.push(`${carteSource.name} : aucune invocation supplémentaire.`);
    activerProchainRenfortChoisi(duel);
    if (duel.moba || cote !== 'sorcier' || duel.pvp) reprendreTransitionRetours(duel);
    return { ok: true, sansCreature: true };
  }
  const carte = duelCardById(id);
  const entite = creerEntiteCreature(carte, duel);
  if (!effet.reanimation || effet.renfortAscension) {
    entite.ready = true;
  }
  if (effet.ephemere) { entite.detruireFinDuTour = true; entite.detruireFinDuTourActuel = true; }
  if ((effet.reanimation || effet.zone === 'cimetiere') && !attente.emplacementMoba && demanderPlacementRetour(duel, cote, entite, {
    sourceCarteId: attente.sourceCarteId, type: 'reanimation', renfort: { attente, effet },
  })) return { ok: true, placementEnAttente: true };
  camp.creatures.push(entite);
  const placeSelection = placeChoixRenfort(duel, cote, attente, carte) ?? place;
  placerDansEmplacement(duel, cote, entite, placeSelection.emplacement ?? null);
  if (duel.moba) {
    entite.mobaLane = mobaVoieCombat(duel.moba, cote, place.voie.id);
    if (!mobaPlacer(duel.moba, cote, place.voie.id, place.slot, entite.id).ok) throw new Error('Placement de renfort MOBA incohérent');
  }
  return terminerRenfortPlace(duel, cote, entite, attente, effet);
}

function terminerRenfortPlace(duel, cote, entite, attente, effet) {
  const carte = ficheCapacitesEntite(entite);
  const id = carte.id;
  const carteSource = cardById(attente.sourceCarteId);
  if (effet.zone === 'cimetiere') noterSortieCimetiere(duel, cote, id, 'jeu', entite.id);
  // La brume ne naît qu’après le choix et le placement effectifs, jamais
  // sur la plaque du sorcier pendant que le cimetière attend sa sélection.
  if (effet.reanimation && attente.origine === 'activation') {
    projectilesActivation(duel, cote, entite.id, 'reanimation',
      [{ type: 'creature', cote, entiteId: entite.id }]);
  }
  if (!effet.reanimation && attente.origine === 'activation') {
    projectilesActivation(duel, cote, entite.id, 'portail-jeton',
      [{ type: 'creature', cote, entiteId: entite.id }]);
  }
  journaliserArriveeCreature(duel, cote, entite, 'renfort-choisi');
  duel.log.push(`${carteSource.name} invoque spécialement ${carte.name}.`);
  if (effet.bouclierRenfort) {
    appliquer(duel, cote, { type: 'bouclier', cible: 'creature-amie' }, entite.id, null, cardColors(carteSource), 'capacite', carteSource.id);
  }
  // Placer la suite avant l'arrivée : un effet déclenché par le renfort peut
  // ouvrir son propre choix ; les deux files restent sérialisables.
  if ((attente.restant ?? 1) > 1) (duel.renfortsChoixFiles ??= []).unshift({ ...attente, restant: attente.restant - 1 });
  if (!preparerArriveeDeRetour(duel, cote, carte, entite)) appliquerArriveeDeRetour(duel, cote, carte, entite);
  rafraichirAuras(duel); rpgActionsEtat(duel);
  activerProchainRenfortChoisi(duel);
  if (duel.moba || cote !== 'sorcier' || duel.pvp) reprendreTransitionRetours(duel);
  return { ok: true, entite };
}

function activerProchainRenfortChoisi(duel) {
  if (duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente || duel.arriveeEnAttente
    || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
  const attente = duel.renfortsChoixFiles?.shift();
  if (!attente) return;
  if (duel.moba) duel.mobaRechercheEnAttente = attente;
  else duel.renfortChoixEnAttente = attente;
  const { cote } = attente;
  const effet = effetPourChoixRenfort(cardById(attente.sourceCarteId), attente.origine, attente.effet);
  // Une invocation automatique garde l'ordre de la main, tout en laissant les
  // arrivées et réponses de chaque renfort se résoudre avant le suivant.
  if (attente.placementRetour) {
    // Les créatures qui reviennent prennent automatiquement la première case
    // légale. Un jeton n'arrive ici que d'une partie en ligne commencée avant
    // le placement automatique : même règle.
    const premier = rpgCartesRenfortChoisi(duel, cote)
      .filter(c => c.admissible)
      .sort((a, b) => a.index - b.index)[0];
    rpgResoudreRenfortChoisi(duel, cote, premier?.index ?? null);
    return;
  }
  if (effet?.automatique) {
    const premier = rpgCartesRenfortChoisi(duel, cote).filter(c => c.admissible).sort((a, b) => a.index - b.index)[0];
    rpgResoudreRenfortChoisi(duel, cote, premier?.index ?? null);
  } else if (!duel.moba && cote === 'sorcier' && !duel.pvp) {
    const meilleur = rpgCartesRenfortChoisi(duel, cote).filter(c => c.admissible)
      .sort((a, b) => (cardById(b.id)?.cost ?? 0) - (cardById(a.id)?.cost ?? 0))[0];
    rpgResoudreRenfortChoisi(duel, cote, meilleur?.index ?? null);
  }
}

function preparerRenfortChoisi(duel, cote, sourceCarteId, origine = 'arrivee', emplacementMoba = null, voiePreferee = null, effetResolue = null) {
  const source = cardById(sourceCarteId);
  const effet = effetPourChoixRenfort(source, origine, effetResolue);
  const attente = { cote, sourceCarteId, renfort: true, effet: structuredClone(effet), ...(emplacementMoba ? { emplacementMoba } : {}), ...(voiePreferee ? { voiePreferee } : {}), ...(['recherche-deck-categories', 'choix-zone'].includes(effet?.type) ? { recherche: true } : {}), ...(['destruction', 'activation', 'site'].includes(origine) ? { origine } : {}), restant: Math.max(1, Number(effet?.nombre) || 1) };
  (duel.renfortsChoixFiles ??= []).push(attente);
  activerProchainRenfortChoisi(duel);
}

function appliquerRenfortAscension(duel, cote, effet, sourceCarteId, sauf, options) {
  const camp = duel[cote];
  const source = cardById(sourceCarteId);
  if (!options?.activationAssociee && source?.kind === 'creature' && renfortDejaJoue(camp, sourceCarteId)) return;
  if (!options?.activationAssociee && source?.kind === 'creature') marquerRenfort(camp, sourceCarteId);
  const voiePreferee = options?.mobaLane ?? camp.creatures.find((e) => e.id === sauf)?.mobaLane;
  for (const role of effet.roles ?? []) {
    if (duel.fin?.gagnant || duel.fin?.nul || duel.moba?.winner) break;
    const choix = planRenfortAscension(camp, { ...effet, roles: [role] })[0];
    if (!choix) continue;
    if (duel.moba && !CARTES_COMBAT_AUDITEES.has(choix.id)) {
      duel.log.push('Renfort : la première carte admissible n’est pas adaptée au MOBA.');
      continue;
    }
    const place = emplacementRenfort(duel, cote, voiePreferee, cardById(choix.id));
    if (!place) continue;
    const zone = camp[effet.zone];
    const [id] = effet.zone === 'cimetiere' ? retirerCarteCimetiere(camp, choix.index) : zone.splice(choix.index, 1);
    const carte = duelCardById(id);
    const entite = creerEntiteCreature(carte, duel);
    entite.ready = true;
    if (effet.ephemere) { entite.detruireFinDuTour = true; entite.detruireFinDuTourActuel = true; }
    camp.creatures.push(entite);
    placerDansEmplacement(duel, cote, entite, place.emplacement ?? null);
    if (duel.moba) {
      entite.mobaLane = mobaVoieCombat(duel.moba, cote, place.voie.id);
      if (!mobaPlacer(duel.moba, cote, place.voie.id, place.slot, entite.id).ok) throw new Error('Placement de renfort MOBA incohérent');
    }
    if (effet.zone === 'cimetiere') noterSortieCimetiere(duel, cote, id, 'jeu', entite.id);
    journaliserArriveeCreature(duel, cote, entite, 'renfort-ascension');
    duel.log.push(`${source?.name ?? 'Renfort'} invoque spécialement ${carte.name} depuis ${effet.zone === 'deck' ? 'la pioche' : effet.zone === 'cimetiere' ? 'le cimetière' : 'la main'}.`);
    // Le renfort a sa propre arrivée : elle ne doit pas hériter de l’origine
    // « activation » de son invocateur ni contourner ses règles imprimées.
    appliquerArriveeDeRetour(duel, cote, carte, entite, options?.activationAssociee
      ? { ...options, activationAssociee: false } : options);
    rafraichirAuras(duel); rpgActionsEtat(duel);
    // Le dernier renfort peut ouvrir une désignation d'arrivée. Aucun autre
    // effet n'est autorisé à écraser cette attente.
    if (duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length) break;
  }
}

function appliquerEffet(duel, cote, effet, cibleId, sauf = null, sourceElement = null, sourceType = null, sourceCarteId = null, cibleCamp = null, options = null) {
  presenterEffet(duel, cote, sourceCarteId);
  const adv = autre(cote);
  // A creature owns its lane; a spell uses the lane chosen at cast time.
  const voieEffet = duel.moba && !effet.porteeGlobale && !options?.toutesVoies && !['porte-etendard-de-leclipse', 'scalde-des-runes'].includes(sourceCarteId) ? (estCapacite(sourceType)
    ? (options?.mobaLane ?? duel[cote].creatures.find((e) => e.id === sauf)?.mobaLane)
    : sourceType === 'magie' ? options?.mobaLane : null) : null;
  const dansVoie = (entite) => !voieEffet || mobaPartageVoie(duel.moba, entite.mobaLane, voieEffet);
  // **La zone de l'effet.** Une carte inscrite dans `RPG_ZONE_CARTES` ne
  // balaie plus la table : elle couvre la zone que le lanceur a désignée
  // (`options.zone`), ou la plus rentable pour lui quand personne n'a choisie
  // (IA, résolution automatique d'une arrivée). Tout ce qui s'y tient encaisse,
  // les créatures du lanceur comprises — la zone ne choisit pas ses victimes —
  // sauf la source elle-même hors reproduction d’un sort. Conquête utilise
  // les cinq cases physiques de ses zones sérialisées, pas la grille classique.
  const formeZoneEffet = duel.moba ? null : zoneFormeCarte(options?.zoneCarteId ?? sourceCarteId);
  // Sans zone désignée (IA, arrivée automatique, réponse), le moteur prend la
  // plus rentable : celle qui touche le plus de PV adverses, en comptant ce
  // qu'elle coûte à nos propres créatures. À montant égal, deux parties
  // identiques jouent la même zone.
  const peseeZone = (entite, campPese) => {
    const pv = Math.max(0, Number(entite.pv ?? entite.def) || 0);
    const poids = effet.exclutSoi && entite.id === sauf ? 0 : Number.isFinite(effet.amount) ? Math.min(effet.amount, pv) : 1;
    return campPese === cote ? -poids : poids;
  };
  const zoneEffet = duel.moba ? options?.zone : formeZoneEffet
    ? (zoneValide(options?.zone) ? options.zone : meilleureZone(duel, cote, formeZoneEffet, peseeZone,
      formeZoneEffet === 'rangee' ? campDeZoneImpose(effet, cote) : null))
    : null;
  // Le passage visuel du sort sur sa zone (`RpgSortZoneFx`) : toutes les
  // magies de zone, et les créatures dont l'effet de zone inflige des dégâts
  // (souffle du dragon, rafale du braisier, givre de la valkyrie…).
  if (!duel.moba && zoneEffet && (sourceType === 'magie' || effet.type === 'degats' || Number(effet.degats) > 0)) {
    journaliserAnimationCombat(duel, { type: 'sort-zone', cote, carteId: sourceCarteId, zone: { ...zoneEffet } });
  }
  const dansLaZone = (campEntite, entite) => !zoneEffet
    || ((options?.activationAssociee || entite.id !== sauf) && (duel.moba ? entiteDansZoneMoba(zoneEffet, campEntite, entite, cote)
      : entiteDansZone(zoneEffet, campEntite, entite, duel[campEntite].creatures.findIndex((autreEntite) => autreEntite.id === entite.id))));
  // Un effet relancé par le contresort de Boualem peut tomber sur une créature
  // des DEUX camps (`cibleCamp`). Par défaut, la cible est adverse.
  let campCible = cibleCamp ?? (cibleId && duel[cote].creatures.some((entite) => entite.id === cibleId) ? cote : adv);
  const cibleDirecte = cibleId && duel[campCible]?.creatures.find((entite) => entite.id === cibleId);
  if (options?.ciblageActivation && cibleDirecte && !rpgCibleActivationVisible(cibleDirecte)) return;
  // Relire les conditions de cible après une réponse/redirection, y compris
  // si la source a quitté le champ. Une activation à cible unique adverse
  // ignore seulement la colonne, jamais le coût ni les autres restrictions.
  const sourceColonne = options?.sourceActivation ?? options?.sourceArrivee ?? options?.sourceMort
    ?? (sauf ? duel[cote].creatures.find((entite) => entite.id === sauf) : null);
  if (effet.colonneSource && cibleDirecte
    && ((effet.adversaireSeulement && campCible === cote)
      || !cibleActivationRespecteRestrictions(cibleDirecte, effet)
      || !cibleRespecteCoutMax({ effet }, cibleDirecte)
      || (!options?.cibleUniqueActivation
        && !rpgDansColonneSource(duel, sourceColonne, cote, cibleDirecte, campCible)))) return;

  if (sourceType === 'magie' && cibleDirecte && !rpgSortViseUneZone({ effet }) && !rpgCibleSortVisible(cibleDirecte)) return;
  // Seules les créatures désignées par une arrivée ou une mort sont
  // soumises à la géométrie commune ; les zones et sorciers n'y passent pas.
  const sourcePresence = options?.sourceMort ?? options?.sourceArrivee
    ?? (sauf ? duel[cote].creatures.find((entite) => entite.id === sauf) : null);
  const estArriveeOuMort = sourceType === 'effet-creature' && !options?.activationAssociee
    && (options?.sourceMort || options?.sourceArrivee || (sourcePresence && duelCardById(sourceCarteId)?.arrivee === effet));
  if (estArriveeOuMort && cibleDirecte && sourcePresence && (!options?.sourceMort || Number.isInteger(sourcePresence.emplacement))
    && !cibleEffetCreatureAccessible(duel, cote, sourcePresence, campCible, cibleDirecte,
      { cibleSoi: Boolean(duelCardById(sourceCarteId)?.arrivee?.cibleSoi), colonneSource: Boolean(effet.colonneSource) })) {
    duel.log.push(`${cibleDirecte.name ?? 'La créature'} est hors de portée de ${cardById(sourceCarteId)?.name ?? 'l’effet'}.`);
    return;
  }
  // Les activations à cible unique adverse ignorent la voie pour leur cible
  // directe. Les zones et les effets d'arrivée ou de mort gardent leurs voies.
  if (duel.moba && !options?.toutesVoies && !options?.cibleUniqueActivation
    && estCapacite(sourceType) && voieEffet && cibleDirecte && !dansVoie(cibleDirecte)) return;
  const effetCible = Boolean(cibleId && (effet.cible === 'creature' || ['debuff', 'empeche-blocage', 'blocage-force'].includes(effet.type)));
  if (estCapacite(sourceType) && effetCible && effet.type !== 'degats' && cibleDirecte
    && !rpgEstProtegee(cibleDirecte, sourceElement)
    && !rpgEstProtegeeDesSorts(cibleDirecte, sourceElement, sourceType)
    && paradeZoneBloque(duel, cibleDirecte, sourceType, campCible, cote, sourceElement)) {
    for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
    return 'bloque';
  }
  // Boualem ne contre que l'effet qui le **cible vraiment** : un effet de zone,
  // un renfort de camp ou une arrivée qui crée des jetons n'a pas de cible et
  // ne doit donc jamais déclencher son contresort (le moteur ne transmet un
  // `cibleId` qu'aux effets qui en désignent une).
  if (sourceType !== 'magie' && cibleId && effet.cible && !(estCapacite(sourceType) && effet.type === 'degats'
    && campCible !== cote && rpgBouclierEstActif(cibleDirecte))) {
    const cibleBoualem = duel[adv].creatures.find((entite) => entite.id === cibleId);
    if (cibleBoualem?.carteId === 'boualem' && cibleBoualem.boualemContresortDisponible) {
      cibleBoualem.boualemContresortDisponible = false;
      const legales = ciblesContresortBoualem(duel, adv, cibleId, sourceElement, sourceType, effet, options?.activationAssociee && effet.type === 'combat' ? sauf : null, options?.sourceActivation ?? null, cote, estArriveeOuMort ? sourcePresence : null, Boolean(options?.ciblageActivation), Boolean(options?.cibleUniqueActivation));
      if (!legales.length) {
        duel.log.push('Boualem contre l’effet qui le ciblait ; aucune nouvelle cible légale, l’effet est annulé.');
        return;
      }
      // Le choix de la nouvelle cible appartient à celui qui joue Boualem —
      // jamais au lanceur du sort. Un contrôleur humain désigne donc sa
      // créature (`duel.boualemEnAttente`) ; l'IA choisit seule.
      if (controleurHumain(duel, adv)) {
        duel.boualemEnAttente = {
          cote: adv,
          sourceCote: cote,
          cibleId,
          effet,
          sauf,
          sourceElement,
          sourceType,
          sourceCarteId,
          ...(estArriveeOuMort && sourcePresence ? { sourceEffet: sourceEffetDepuisPresence(duel, cote, sourcePresence) } : {}),
          ...(options?.sourceActivation ? { sourceActivation: options.sourceActivation } : {}),
          ...((options?.activationAssociee || options?.ciblageActivation) ? { optionsActivation: { activationAssociee: Boolean(options.activationAssociee), ciblageActivation: Boolean(options.ciblageActivation), cibleUniqueActivation: Boolean(options.cibleUniqueActivation), toutesVoies: Boolean(options.toutesVoies), activationSourceId: options.activationSourceId ?? null, ...(effet.colonneSource && options.sourceActivation ? { sourceActivation: { ...options.sourceActivation } } : {}) } } : {}),
          montant: null,
          couleur: null,
        };
        duel.log.push(adv === 'joueur'
          ? 'Boualem contre l’effet qui le ciblait : choisissez la créature qui le subira — la vôtre ou celle du lanceur.'
          : 'Boualem contre l’effet qui le ciblait : son contrôleur choisit la créature qui le subira.');
        // L'effet n'est PAS résolu : il repartira quand le contrôleur de
        // Boualem aura désigné sa nouvelle cible (`rpgResoudreContresortBoualem`).
        return 'differe';
      }
      // L'IA relance de préférence sur le camp du lanceur : c'est son
      // adversaire, elle ne se punit pas elle-même s'il y a mieux à prendre.
      const choisie = legales.find(({ entite }) => entite.id === sauf)
        ?? legales.find(({ camp }) => camp === cote)
        ?? legales[0];
      duel.log.push(`Boualem contre l’effet qui le ciblait : il est relancé sur ${choisie.entite.name}.`);
      cibleId = choisie.entite.id;
      cibleCamp = choisie.camp;
      campCible = choisie.camp;
    }
  }
  // Un sort ou une capacité hostile qui désigne une créature peut être esquivé.
  // Les dégâts passent, eux, par les fonctions de blessure ci-dessous afin de
  // couvrir aussi les effets de zone sans second jet sur une cible directe.
  const viseUneCreatureAdverse = cibleId && (effet.cible === 'creature'
    // Certaines fiches de malus portent leur cible dans `cibles`, sans la
    // répéter dans l'effet ; leur cible reste toujours une créature adverse.
    || ['debuff', 'empeche-blocage'].includes(effet.type));
  if (['magie', 'capacite', 'effet-creature'].includes(sourceType) && effet.type !== 'degats'
    && !(effet.type === 'gel' && effet.degats > 0) && viseUneCreatureAdverse
    && (!estCapacite(sourceType) || campCible !== cote)
    && (!['destruction-cible', 'buff'].includes(effet.type) || campCible !== cote)) {
    const cibleEffet = duel[campCible].creatures.find((entite) => entite.id === cibleId);
    if (cibleEffet && tenterEsquive(duel, cibleEffet, sourceType)) {
      // La pioche éventuelle (Courant de retour) appartient au lanceur : elle
      // ne dépend pas de l'effet esquivé par la cible et se résout normalement.
      for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      return;
    }
  }
  switch (effet.type) {
    case 'gain-or':
      gagnerOr(duel, cote, Math.max(0, Math.floor(Number(effet.amount) || 0)), duelCardById(sourceCarteId)?.name ?? 'effet de créature', origineGainOr(duel, cote, sourcePresence));
      for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      return;
    case 'exil-temporaire': {
      const allie = duel[cote].creatures.find((entite) => entite.id === cibleId && entite.id !== sauf);
      if (allie) exilerPourFinDeTour(duel, cote, allie, sourceCarteId);
      return;
    }
    case 'renvoi-ou-destruction': {
      const victime = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (!victime || siteProtege(victime) || rpgEstProtegee(victime, sourceElement)
        || rpgEstProtegeeDesSorts(victime, sourceElement, sourceType)) return;
      if (rpgCoutEntite(victime) >= effet.coutRenvoiMin) {
        if (renvoyerEnMain(duel, adv, victime, sourceElement, sourceType)) journaliserEffetNefaste(duel, adv, victime);
      } else if (rpgCoutEntite(victime) <= effet.coutDestructionMax) {
        journaliserEffetNefaste(duel, adv, victime);
        enterrer(duel, adv, victime, sourceElement, null, sauf ? { cote, id: sauf } : null);
        duel.log.push(`${cardById(sourceCarteId)?.name ?? 'Le Traqueur'} détruit ${victime.name}.`);
        rafraichirAuras(duel);
        rpgActionsEtat(duel);
      }
      return;
    }
    case 'destruction-cible': {
      const victime = duel[campCible].creatures.find((entite) => entite.id === cibleId);
      if (!victime || siteProtege(victime) || !cibleRespecteCoutMax({ effet }, victime)
        || rpgEstProtegee(victime, sourceElement) || rpgEstProtegeeDesSorts(victime, sourceElement, sourceType)) return;
      const nom = victime.name;
      // Les destructions ciblées des sorts et de leurs capacités transférées
      // indemnisent la victime ; les dégâts mortels et les zones ne le font pas. Le coût imprimé
      // ne tient compte ni des armes ni du prix effectivement payé.
      const remboursement = (sourceType === 'magie' || options?.activationAssociee) && !victime.jeton && !estSite(victime)
        ? Math.floor(coutOr(ficheCapacitesEntite(victime)) / 2) : 0;
      const origineOr = remboursement ? origineGainOr(duel, campCible, victime) : null;
      journaliserEffetNefaste(duel, campCible, victime);
      enterrer(duel, campCible, victime, sourceElement, null, estCapacite(sourceType) && sauf ? { cote, id: sauf } : null);
      if (!duel[campCible].creatures.includes(victime)) {
        if (remboursement) gagnerOr(duel, campCible, remboursement, `destruction ciblée de ${nom}`, origineOr);
        // Le camp est retenu avant la mort : c’est le contrôleur de la victime,
        // jamais automatiquement le lanceur du sort, qui reçoit les cartes.
        for (let i = 0; i < (effet.piocheControleur ?? 0); i += 1) rpgPiocher(duel, campCible);
      }
      duel.log.push(`${cardById(sourceCarteId)?.name ?? 'Le sort'} détruit ${nom}.`);
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      return;
    }
    case 'destruction-totale': {
      // Les morts sont retirés ensemble, avant leurs déclenchements : les
      // jetons et les réanimations produits ensuite échappent à cette vague.
      const declenchements = [];
      const victimes = [];
      // Les survivantes que la vague a tout de même atteintes : une créature
      // qui a esquivé reste en jeu et peut réveiller sa Contre-attaque.
      const touchees = [];
      for (const camp of [cote, adv]) {
        for (const entite of duel[camp].creatures) {
          if (!dansVoie(entite) || !dansLaZone(camp, entite) || (effet.blessee && (estSite(entite) || !(entite.pv < plafondSoinCreature(entite))))) continue;
          if (rpgEstProtegee(entite, sourceElement)
            || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) continue;
          // La parade encaisse la vague : la créature n'est pas atteinte et
          // ne riposte pas, comme devant un sort ciblé bloqué.
          if (paradeZoneBloque(duel, entite, sourceType, camp, cote, sourceElement)) continue;
          if (tenterEsquive(duel, entite, sourceType)) {
            touchees.push({ camp, entiteId: entite.id });
            continue;
          }
          victimes.push({ camp, entite });
          touchees.push({ camp, entiteId: entite.id, dernierEtat: { ...entite } });
        }
      }
      for (const { camp, entite } of victimes) {
        journaliserEffetNefaste(duel, camp, entite);
        enterrer(duel, camp, entite, sourceElement, declenchements);
      }
      for (const declencher of declenchements) {
        if (duel.moba?.winner) break;
        declencher();
      }
      if (duel.moba?.winner) return;
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, touchees);
      return;
    }
    case 'destruction-coutmax': {
      // Détruit toutes les créatures dont le coût en mana est <= effet.coutMax.
      // Sans borne, la vague prend les deux camps sauf sa source (Celui qui
      // juge) ; `cible: 'creatures-adverses'` la borne au camp adverse — la
      // Neige noire ne brise pas les siens. Les morts sont retirées ensemble,
      // avant leurs déclenchements : les jetons et réanimations produits
      // ensuite échappent à cette vague.
      // Une zone couvre les deux camps : c'est elle qui décide, plus la fiche.
      const camps = zoneEffet ? [cote, adv]
        : effet.cible === 'creatures-adverses' ? [adv] : [cote, adv];
      const declenchements = [];
      const victimes = [];
      const epargnees = [];
      // Toutes les créatures atteintes, y compris celles qui sont détruites,
      // peuvent riposter si elles portent Contre-attaque.
      const touchees = [];
      for (const camp of camps) {
        for (const entite of duel[camp].creatures) {
          if (!dansVoie(entite)) continue;
          if (!dansLaZone(camp, entite)) continue;
          // Une créature qui reproduit un sort appartient elle aussi à la zone.
          if (entite.id === sauf && !options?.activationAssociee) continue;
          // La protection de couleur et le Serpent du monde écartent la vague.
          if (rpgEstProtegee(entite, sourceElement)
            || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) continue;
          if (rpgCoutEntite(entite) > effet.coutMax && !effet.gel) continue;
          // La parade anti-sort épargne sa porteuse et tombe : elle n'entre
          // ni dans les victimes, ni dans les survivantes gelées ensuite.
          if (paradeZoneBloque(duel, entite, sourceType, camp, cote, sourceElement)) continue;
          // Un effet esquivé est annulé EN ENTIER sur cette créature : ni
          // destruction, ni gel — un seul jet, comme pour les dégâts de zone.
          // L'Esquive n'éteint pas sa Contre-attaque pour autant.
          if (tenterEsquive(duel, entite, sourceType)) {
            touchees.push({ camp, entiteId: entite.id });
            continue;
          }
          if (rpgCoutEntite(entite) <= effet.coutMax) {
            victimes.push({ camp, entite });
            touchees.push({ camp, entiteId: entite.id, dernierEtat: { ...entite } });
          } else {
            epargnees.push({ camp, entite });
            touchees.push({ camp, entiteId: entite.id });
          }
        }
      }
      for (const { camp, entite } of victimes) {
        journaliserEffetNefaste(duel, camp, entite);
        enterrer(duel, camp, entite, sourceElement, declenchements);
      }
      for (const declencher of declenchements) {
        if (duel.moba?.winner) break;
        declencher();
      }
      if (duel.moba?.winner) return;
      // Le gel tombe sur ce qui **reste** : une créature brisée n'a plus rien
      // à figer. Il suit la même vague, donc les mêmes protections.
      if (effet.gel) {
        for (const { entite } of epargnees) gelerEntite(duel, entite, { cote });
      }
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, touchees);
      return;
    }
    case 'exil': {
      for (const campCible of [adv, cote]) {
        const victime = duel[campCible].creatures.find((entite) => entite.id === cibleId);
        if (!victime || victime.id === sauf) continue;
        if ((effet.adversaireSeulement && campCible === cote)
          || !cibleActivationRespecteRestrictions(victime, effet)) return;
        if (rpgEstProtegee(victime, sourceElement) || rpgEstProtegeeDesSorts(victime, sourceElement, sourceType)) return;
        // `coutMax` (le Père des corbeaux) et `coutMin` (Susanoo) : la cible
        // doit respecter le seuil de coût déclaré — sinon elle est illégale.
        if (!cibleRespecteCoutMax({ arrivee: effet }, victime)) return;
        journaliserEffetNefaste(duel, campCible, victime);
        duel[campCible].creatures = duel[campCible].creatures.filter((entite) => entite.id !== victime.id);
        // Toute sortie de table ouvre la cale (set Lettres de Marque) : même
        // retirée de la partie, la créature rend son prisonnier.
        ouvrirCale(duel, campCible, victime);
        detacherArmes(duel, campCible, victime);
        armeAuCimetiere(duel, campCible, victime);
        // L'exil est une sortie de table à part entière, jamais une mort :
        // la page ouvre son trou noir au lieu du fantôme de destruction.
        journaliserExil(duel, campCible, victime, sourceCarteId);
        if (!victime.jeton) {
          duel[campCible].exil ??= [];
          duel[campCible].exil.push(victime.carteId);
        }
        duel.log.push(`${victime.name} est retirée de la partie.`);
        rafraichirAuras(duel);
        return;
      }
      return;
    }
    case 'equiper-arme': {
      // Une arrivée crée son équipement : aucun prélèvement en main, dans
      // le deck ou dans l'or. L'attachement reste celui d'une vraie arme,
      // avec remplacement, perte des bonus et cimetière ordinaires.
      const porteur = duel[cote].creatures.find((entite) => entite.id === sauf);
      const arme = armeById(effet.armeId);
      if (!porteur || !(porteur.pv > 0) || !arme || equipementRetire(arme.id)
        || !rpgArmeCompatible(arme, porteur)) return;
      resoudreAttachementArme(duel, cote, arme, porteur);
      return;
    }
    case 'arme': {
      const porteur = duel[cote].creatures.find((entite) => entite.id === cibleId);
      if (!porteur || cardById(porteur.carteId)?.kind === 'site' || rpgEstProtegee(porteur, sourceElement)
        || rpgEstProtegeeDesSorts(porteur, sourceElement, sourceType)) return;
      porteur.armes ??= [];
      porteur.armes.push(sourceCarteId);
      if ((Number(effet.def) || 0) > 0) {
        (porteur.armuresMagiques ??= []).push({ carteId: sourceCarteId, max: effet.def, restant: effet.def });
      }
      if (effet.volDeVie) recalculerVolDeVie(porteur);
      porteur.atk += effet.atk ?? 0;
      porteur.pvMax += effet.def ?? 0;
      porteur.pv += effet.def ?? 0;
      porteur.def += effet.def ?? 0;
      if (effet.coupRapide) porteur.coupRapide = true;
      // Le critique de l'arme s'ajoute à celui du porteur (8 % + 8 % = 16 %,
      // multiplicateur le plus fort) au lieu de l'écraser.
      if (effet.coupCritique) recalculerCoupCritique(porteur);
      // Une arme-sort peut prêter l'Esquive (`donne.esquive`) : elle s'ajoute
      // à celle du porteur, elle ne la remplace pas.
      if (cardById(sourceCarteId)?.donne?.esquive) recalculerEsquive(porteur);
      duel.log.push(`${(cardById(sourceCarteId)?.name ?? 'Une arme')} s’attache à ${porteur.name} : ${effet.atk >= 0 ? '+' : ''}${effet.atk}/${effet.def},${effet.coupCritique ? ' Coup critique.' : ''}`);
      return;
    }
    case 'payer-vie-pioche': {
      // Effet obligatoire d'arrivée, distinct du Prix : il peut être mortel.
      const montant = Math.max(0, Number(effet.amount) || 0);
      if (duel.moba) {
        const laneId = options?.mobaLane ?? duel[cote].creatures.find((entite) => entite.id === sauf)?.mobaLane;
        // Le centre rallié compte pour chacune de ses voies latérales ;
        // calculer les voies du payeur avant toute conquête.
        for (const voie of mobaVoiesCombat(duel.moba, laneId)) {
          if (duel.moba.winner) break;
          mobaPerdreVieAdverse(duel, autre(cote), voie, montant);
        }
      } else {
        duel[cote].pv = Math.max(0, duel[cote].pv - montant);
      }
      duel.log.push(`${cardById(sourceCarteId)?.name ?? 'La créature'} : ${cote === 'joueur' ? 'vous payez' : 'le sorcier paie'} ${montant} PV.`);
      for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      return;
    }
    case 'souffle-drain': {
      const montant = Math.max(0, Number(effet.amount) || 0);
      if (duel.moba) {
        const voieSource = options?.mobaLane ?? duel[cote].creatures.find(e => e.id === sauf)?.mobaLane;
        for (const laneId of mobaVoiesCombat(duel.moba, voieSource)) {
          // Soigner avant la fermeture éventuelle de la voie garde les deux
          // parties de l'effet, même si le souffle remporte la conquête.
          const soin = mobaSoigner(duel.moba, cote, laneId, montant);
          const degats = mobaPerdreVieAdverse(duel, cote, laneId, montant);
          if (degats.ok) journaliserDegatsCapaciteMoba(duel, { ...degats, laneId, targetSide: adv, cardId: sourceCarteId, entityId: sauf });
          if (soin.ok && soin.healing > 0) {
            const events = soinsCreatureMoba.get(duel) ?? [];
            events.push({ side: cote, laneId, healing: soin.healing, cardId: sourceCarteId, entityId: sauf });
            soinsCreatureMoba.set(duel, events);
          }
        }
      } else {
        rpgInfligerSorcier(duel, adv, montant);
        rpgGagnerVie(duel, cote, montant);
      }
      duel.log.push(`${cardById(sourceCarteId)?.name} inflige ${montant} dégâts à l’adversaire et fait gagner ${montant} PV à son contrôleur.`);
      return;
    }
    case 'transfert': {
      // Le cœur pesé (set Ténèbres) : le camp adverse perd des PV, le camp
      // source en gagne — le transfert, jamais des « dégâts ». `pioche` en
      // chaîne porte la Grande Pesée.
      const montant = Math.max(0, Number(effet.amount) || 0);
      if (!montant) return;
      if (duel.moba) {
        const laneId = options?.mobaLane ?? duel[cote].creatures.find((entite) => entite.id === sauf)?.mobaLane;
        const voies = estCapacite(sourceType) ? mobaVoiesCombat(duel.moba, laneId) : [laneId];
        let effectue = false;
        for (const voie of voies) {
          const transfert = transfertVieMoba(duel, cote, voie, montant);
          if (!transfert.ok) continue;
          effectue = true;
          if (options?.surTransfertMoba) options.surTransfertMoba(transfert);
          else if (estCapacite(sourceType)) {
            journaliserDegatsCapaciteMoba(duel, { ...transfert, targetSide: adv, cardId: sourceCarteId, entityId: sauf, transfert: true });
            const events = soinsCreatureMoba.get(duel) ?? [];
            events.push({ side: cote, laneId: voie, healing: transfert.healing, cardId: sourceCarteId, entityId: sauf, transfert: true });
            soinsCreatureMoba.set(duel, events);
          }
          duel.log.push(`Transfert : la voie adverse perd ${transfert.damage} PV et la voie alliée récupère ${transfert.healing} PV.`);
        }
        if (!effectue) return;
      } else {
        transfertVie(duel, cote, montant, sourceCarteId);
        duel.log.push(`Transfert : ${adv === 'joueur' ? 'le joueur' : 'le sorcier'} perd ${montant} PV, ${cote === 'joueur' ? `vous en gagnez ${montant}` : `le sorcier en gagne ${montant}`}.`);
      }
      if (!duel.moba?.winner) for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      return;
    }
    case 'defausse-adverse': {
      // Nom effacé : UNE carte, choisie par la victime — elle garde sa
      // meilleure. Le sorcier tranche aussitôt (l'IA épargne son épargne),
      // le joueur reçoit l'écran de défausse (`defausseEnAttente`).
      const camp = duel[adv];
      if (!camp.main.length) return;
      const source = sourceCarteId ? (cardById(sourceCarteId)?.name ?? 'Nom effacé') : 'Nom effacé';
      if (adv === 'joueur') {
        // Deux « Nom effacé » dans la même fenêtre se cumulent : chacun prend
        // sa carte, l'attente s'allonge au lieu de s'écraser.
        ouvrirDefausseEnAttente(duel, 'joueur', 1, sourceCarteId, 'effet');
        duel.log.push(`${source} : une carte de votre main part au cimetière (choisissez laquelle).`);
        return;
      }
      rpgDefausserCarte(duel, 'sorcier');
      return;
    }
    case 'defaussePaquet': {
      // Les feuillets : le dessus du paquet adverse part au cimetière —
      // la fatigue (1, 2, 3… PV) fera le reste du travail.
      const nombre = Math.max(0, Number(effet.amount) || 0);
      const camp = duel[adv];
      if (!nombre || !camp.deck.length) return;
      const partie = camp.deck.splice(Math.max(0, camp.deck.length - nombre), nombre);
      camp.cimetiere.push(...partie);
      const noms = partie.map((id) => cardById(id)?.name ?? id).join(', ');
      duel.log.push(`${partie.length} carte${partie.length > 1 ? 's' : ''} du paquet adverse au cimetière : ${noms}.`);
      return;
    }
    case 'exil-cimetiere-adverse': {
      const cimetiereAdv = duel[adv].cimetiere ?? [];
      const indicesCreatures = [];
      for (let i = 0; i < cimetiereAdv.length; i += 1) {
        const carte = cardById(cimetiereAdv[i]);
        if (carte?.kind === 'creature') indicesCreatures.push(i);
      }
      if (indicesCreatures.length === 0) {
        duel.log.push(`Aucune créature dans le cimetière adverse à exiler.`);
        return;
      }
      const choixIdx = indicesCreatures[Math.floor((duel.rng?.() ?? Math.random()) * indicesCreatures.length)];
      const [exileeId] = retirerCarteCimetiere(duel[adv], choixIdx);
      duel[adv].exil ??= [];
      duel[adv].exil.push(exileeId);
      const nomExilee = cardById(exileeId)?.name ?? exileeId;
      duel.log.push(`${nomExilee} est exilée du cimetière adverse.`);
      return;
    }
    case 'combat-cible': {
      const sourceEntite = duel[cote].creatures.find((e) => e.id === sauf);
      const cibleEntite = duel[adv].creatures.find((e) => e.id === cibleId);
      if (!sourceEntite || !cibleEntite) return;
      if (rpgEstProtegee(cibleEntite, sourceElement) || rpgEstProtegeeDesSorts(cibleEntite, sourceElement, sourceType)) return;
      const degatsSource = estEtourdie(sourceEntite) ? 0 : Math.max(0, sourceEntite.atk ?? 0);
      const degatsCible = estEtourdie(cibleEntite) ? 0 : Math.max(0, cibleEntite.atk ?? 0);
      cibleEntite.def = Math.max(0, (cibleEntite.def ?? 0) - degatsSource);
      sourceEntite.def = Math.max(0, (sourceEntite.def ?? 0) - degatsCible);
      duel.log.push(`${sourceEntite.name} affronte ${cibleEntite.name} (${degatsSource} vs ${degatsCible} dégâts).`);
      if (cibleEntite.def <= 0) detruireCreature(duel, adv, cibleEntite, sourceCarteId);
      if (sourceEntite.def <= 0) detruireCreature(duel, cote, sourceEntite, cibleEntite.carteId);
      rafraichirAuras(duel);
      return;
    }
    case 'pioche': {
      const nombre = Math.max(0, Math.floor(Number(effet.amount ?? 1) || 0));
      if (!effet.tribu) {
        for (let i = 0; i < nombre; i += 1) rpgPiocher(duel, cote);
        return;
      }
      // La Valkyrie au corbeau : le hasard choisit parmi les cartes du type
      // demandé encore dans le deck, pas parmi tout le paquet.
      let piochees = 0;
      for (let i = 0; i < nombre; i += 1) {
        if (!piocherCarteDeType(duel, cote, effet.tribu)) break;
        piochees += 1;
      }
      const source = cardById(sourceCarteId)?.name ?? 'La capacité';
      const label = resonanceGroupLabel(effet.tribu);
      duel.log.push(piochees
        ? `${source} : ${piochees} carte${piochees > 1 ? 's' : ''} de type ${label} tirée${piochees > 1 ? 's' : ''} au hasard du deck rejoint${piochees > 1 ? 'ent' : ''} la main.`
        : `${source} ne trouve aucune carte de type ${label} dans le deck.`);
      return;
    }
    case 'pioche-defausse': {
      const pioche = Math.max(0, Number(effet.pioche ?? effet.amount) || 0);
      const aDefausser = Math.max(0, Number(effet.defausse) || 0);
      for (let i = 0; i < pioche; i += 1) rpgPiocher(duel, cote);
      if (aDefausser <= 0 || !duel[cote].main.length) return;
      if (cote === 'sorcier' && (!duel.pvp || duel.moba)) {
        for (let i = 0; i < aDefausser && duel[cote].main.length; i += 1) {
          rpgDefausserCarte(duel, cote);
        }
        return;
      }
      if (cibleId !== null && cibleId !== undefined
        && (typeof cibleId === 'number' || duel[cote].main.includes(cibleId))) {
        rpgDefausserCarte(duel, cote, cibleId);
        // Cette défausse immédiate compte pour une de celles de l'effet ; les
        // suivantes s'ajoutent à la fenêtre déjà ouverte (autre Butin, autre
        // Masque du guetteur…) au lieu de l'écraser.
        ouvrirDefausseEnAttente(duel, cote, aDefausser - 1, sourceCarteId);
        return;
      }
      // Plusieurs déclencheurs dans la même fenêtre (deux Butins, un Butin et
      // le Masque…) : les défausses se CUMULENT, une par effet.
      ouvrirDefausseEnAttente(duel, cote, aDefausser, sourceCarteId);
      return;
    }
    case 'retour-main': {
      // Renvoi en main (« bounce » / Rebond) : la cible quitte la table pour la
      // main de son propriétaire. `creature` vise le camp adverse (ou une
      // créature alliée explicitement désignée hors `sauf`), `creature-amie` le
      // camp du lanceur, `toutes-autres` la table entière hors la source (la
      // vague du Léviathan). `pioche` fait piocher le lanceur après le renvoi.
      if (effet.cible === 'toutes-autres') {
        // Vague du Léviathan : les renvoyées quittent la table et ne ripostent pas (elles ne sont plus dans le camp). Seule
        // une créature qui reste en jeu tout en ayant été atteinte — une Esquive
        // réussie face à un sort ou une capacité — peut réveiller
        // sa Contre-attaque. Les protégées (`renvoyerEnMain` refuse) et les
        // parades ne sont pas atteintes et ne ripostent pas.
        const touchees = [];
        for (const campCible of [cote, adv]) {
          for (const entite of [...duel[campCible].creatures]) {
            if (!dansVoie(entite) || !dansLaZone(campCible, entite) || (entite.id === sauf && !options?.activationAssociee) || estSite(entite) || rpgEstProtegee(entite, sourceElement)
              || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)
              || (effet.exclutType && cardHasPrintedType(entite.carteId, effet.exclutType))
              || paradeZoneBloque(duel, entite, sourceType, campCible, cote, sourceElement)) continue;
            if (tenterEsquive(duel, entite, sourceType)) {
              touchees.push({ camp: campCible, entiteId: entite.id });
              continue;
            }
            if (renvoyerEnMain(duel, campCible, entite, sourceElement, sourceType)) journaliserEffetNefaste(duel, campCible, entite);
          }
        }
        ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, touchees);
      } else if (effet.cible === 'creature-amie') {
        const cibles = duel[cote].creatures.filter((entite) => entite.id === cibleId);
        for (const cible of cibles) {
          renvoyerEnMain(duel, cote, cible, sourceElement, sourceType);
        }
      } else {
        const enFace = duel[adv].creatures.find((entite) => entite.id === cibleId);
        const chezSoi = duel[cote].creatures.find((entite) => entite.id === cibleId && entite.id !== sauf);
        if (enFace) {
          if (renvoyerEnMain(duel, adv, enFace, sourceElement, sourceType)) journaliserEffetNefaste(duel, adv, enFace);
        } else if (chezSoi) {
          renvoyerEnMain(duel, cote, chezSoi, sourceElement, sourceType);
        }
      }
      for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      return;
    }
    case 'retour-apres-tours': {
      const carteSource = duelCardById(sourceCarteId);
      if (!carteSource) return;
      const tours = Math.max(1, Math.floor(Number(effet.tours) || 1));
      const camp = duel[cote];
      camp.retoursProgrammes ??= [];
      const affectation = duel.moba?.assignments.find((entry) => entry.side === cote && entry.entityId === sauf);
      // En MOBA un retour sans voie d'origine ne peut pas être placé sûrement.
      if (duel.moba && !affectation) return;
      camp.retoursProgrammes.push({ carteId: sourceCarteId, toursRestants: tours,
        ...(affectation ? { mobaLane: affectation.laneId, mobaSourceId: sauf } : {}) });
      duel.log.push(`${carteSource.name} reviendra en jeu après ${tours} tour${tours === 1 ? '' : 's'}.`);
      return;
    }
    case 'sable':
      // La production de mana n'a plus d'effet.
      return;
    case 'regarder-dessus': {
      // La Boussole du Hoggar : le désert se lit, il ne se pioche pas. On
      // regarde la première carte du deck (le sommet est la FIN du tableau :
      // `rpgPiocher` le tire d'un `pop`) ; un terrain part en main révélé,
      // tout le reste reste en place et n'est nommé nulle part — l'adversaire
      // n'apprend que ce qu'on veut bien lui montrer.
      const camp = duel[cote];
      const source = cardById(sourceCarteId);
      if (!camp.deck.length) {
        duel.log.push(`${source?.name ?? 'La capacité'} scrute un deck vide.`);
        return;
      }
      const carteDessusId = camp.deck[camp.deck.length - 1];
      const carteDessus = cardById(carteDessusId);
      const estTerrain = carteDessus?.kind === 'terrain' || Boolean(terrainById(carteDessusId));
      if (estTerrain) {
        camp.deck.pop();
        camp.main.push(carteDessusId);
        duel.log.push(`${source?.name ?? 'La capacité'} révèle ${carteDessus?.name ?? 'un terrain'} : il rejoint la main.`);
        return;
      }
      duel.log.push(`${source?.name ?? 'La capacité'} scrute la première carte du deck : ce n’est pas un terrain, elle reste en place.`);
      return;
    }
    case 'compteurs-arme': {
      // La Jitte d’Amayas : les compteurs vivent sur l'arme elle-même
      // (`entite.arme.compteurs`), pas sur la créature — le porteur peut
      // mourir, tomber au cimetière avec ses compteurs, rien ne suit.
      const porteur = duel[cote].creatures.find((entite) => entite.id === sauf);
      if (!porteur?.arme) return;
      const nombre = Math.max(0, Math.floor(Number(effet.amount) || 1));
      porteur.arme.compteurs = Math.max(0, (porteur.arme.compteurs ?? 0) + nombre);
      const carte = armeById(porteur.arme.carteId);
      duel.log.push(`${carte?.name ?? 'L’arme'} gagne ${nombre} compteur${nombre > 1 ? 's' : ''} de sable (${porteur.arme.compteurs} au total).`);
      return;
    }
    case 'soin': {
      // La vie monte de la totalité du soin : elle peut dépasser 25, et le
      // maximum suit (la réserve de vie s'élargit).
      if (duel.moba) {
        if (typeof options?.resoudreSoinSorcier === 'function') options.resoudreSoinSorcier({ cote, amount: effet.amount ?? 0, sourceCarteId });
        else if (options?.mobaLane) mobaSoigner(duel.moba, cote, options.mobaLane, effet.amount ?? 0);
      } else {
        rpgGagnerVie(duel, cote, effet.amount ?? 0);
      }
      return;
    }
    case 'soin-creatures': {
      const montant = Math.max(0, Number(effet.amount) || 0);
      const soins = [];
      // Un soin CIBLÉ (`cible: 'creature-amie'`, l'arrivée de la Völva) ne
      // panse qu'une créature : celle que la table a désignée. Sans
      // désignation — une réanimation, un retour de Tenacité —, c'est la
      // créature qui porte l'effet qui se soigne, jamais toute la rangée.
      const admissibleAuSoin = (entite) => dansLaZone(cote, entite)
        && (!effet.exclutSites || !estSite(entite));
      const visee = effet.cible === 'creature-amie'
        ? duel[cote].creatures.find((entite) => entite.id === (cibleId ?? sauf) && admissibleAuSoin(entite))
        : null;
      const beneficiaires = effet.cible === 'creature-amie'
        ? (visee ? [visee] : [])
        : duel[cote].creatures.filter(entite => dansVoie(entite) && admissibleAuSoin(entite));
      for (const entite of beneficiaires) {
        const pvAvant = Number(entite.pv) || 0;
        // Un état restauré ou construit par un scénario peut avoir perdu son
        // plafond : il se relit alors sur la défense actuelle ou imprimée,
        // plutôt que de laisser le soin se perdre dans un `NaN`.
        const plafondDeclare = Number(entite.pvMax);
        const plafond = Number.isFinite(plafondDeclare)
          ? plafondDeclare
          : Math.max(
            pvAvant,
            Number(entite.def) || 0,
            Number(ficheCapacitesEntite(entite)?.def) || 0,
          );
        entite.pvMax = plafond;
        // Brûlée, elle ne peut pas être soignée : la flamme boit tout soin.
        if (!entite.brulure) entite.pv = Math.min(plafondSoinCreature(entite, plafond), pvAvant + montant);
        entite.def = Math.min(plafond, Math.max(Number(entite.def) || 0, entite.pv));
        const gagne = entite.pv - pvAvant;
        if (gagne > 0) {
          journaliserSoin(duel, cote, gagne, entite.id);
          soins.push(`${entite.name} +${gagne}`);
        }
        // Le soin peut refermer la blessure qui tenait la Furie allumée.
        synchroniserFurieEntite(duel, entite);
        // L'effet secondaire reste valable même à pleine vie ou sous Brûlure.
        // Il attend le prochain tour du contrôleur, sans retirer la garde
        // pendant le tour adverse qui le précède.
        if (effet.perdDefenseurProchainTour) {
          entite.defenseurSuspenduProchainTour = true;
          duel.log.push(`${entite.name} perdra Défenseur pendant son prochain tour.`);
        }
        if (effet.fauchageProchainTour) {
          entite.fauchageAccordeProchainTour = true;
          duel.log.push(`${entite.name} gagnera Fauchage pendant son prochain tour.`);
        }
        if (effet.volDeVieProchainTour) {
          entite.volDeVieAccordeProchainTour = true;
          duel.log.push(`${entite.name} gagnera Vol de vie pendant son prochain tour.`);
        }
        if (effet.envolProchainTour) {
          entite.envolAccordeProchainTour = true;
          duel.log.push(`${entite.name} gagnera Envol pendant son prochain tour.`);
        }
        const bonusDefProchainTour = Math.max(0, Number(effet.bonusDefProchainTour) || 0);
        if (bonusDefProchainTour) {
          entite.bonusDefAccordeProchainTour = (entite.bonusDefAccordeProchainTour ?? 0) + bonusDefProchainTour;
          duel.log.push(`${entite.name} gagnera +${bonusDefProchainTour} DEF pendant son prochain tour.`);
        }
      }
      if (soins.length) {
        const source = sourceCarteId ? cardById(sourceCarteId)?.name : null;
        duel.log.push(`${source ?? 'Soin'} : ${soins.join(', ')}.`);
      } else if (visee && effet.cible === 'creature-amie') {
        // Une plaie déjà refermée n'est pas une erreur : la cible était
        // légale, elle n'avait simplement plus rien à reprendre. Le journal le
        // dit, pour que le clic ne paraisse pas perdu.
        duel.log.push(`${visee.name} n’a plus de blessure à refermer.`);
      }
      // `etJoueur` (Yamina) : le même soin s'étend au sorcier du camp —
      // les créatures d'abord, puis leur maître.
      if ((effet.etJoueur ?? 0) > 0) {
        if (duel.moba && typeof options?.resoudreSoinSorcier === 'function') {
          options.resoudreSoinSorcier({ cote, amount: effet.etJoueur, sourceCarteId });
        } else {
          const pvAvant = duel[cote].pv;
          duel[cote].pv = Math.min(duel[cote].pvMax, duel[cote].pv + effet.etJoueur);
          journaliserSoin(duel, cote, duel[cote].pv - pvAvant);
        }
      }
      return;
    }
    case 'bouclier-lumiere': {
      const entite = duel[cote].creatures.find((candidate) => candidate.id === sauf);
      if (entite) {
        entite.bouclierLumiere = true;
        entite.bouclierEpuise = false;
      }
      return;
    }
    case 'bouclier': {
      if (effet.cible === 'creature-amie' || effet.cible === 'soi') {
        // Sans autre allié (ou lors d’une réanimation), la Veilleuse retombe
        // sur sa propre entité : son arrivée ne se perd jamais. Salem, lui,
        // déclare `cible: 'soi'` : sa parade ne peut jamais être détournée
        // vers un autre allié, même si un `cibleId` traîne. Une seule parade
        // par créature : `amount` ne s'additionne plus, il réarme la
        // protection contre le prochain sort adverse.
        const visee = effet.cible === 'soi' ? sauf : (cibleId ?? sauf);
        const entite = duel[cote].creatures.find((e) => e.id === visee);
        if (entite && !entite.silence && !rpgEstProtegee(entite, sourceElement)
          && !rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) {
          entite.bouclier = 1;
          entite.bouclierDefenseAjoute = false;
          if (effet.donneDefenseur && !estSite(entite)) {
            entite.defenseurAccorde = true;
            duel.log.push(`${entite.name} gagne Défenseur tant qu’elle reste en jeu.`);
          }
          // Certains boucliers renforcent aussi durablement la même cible.
          const couleurs = cardColors(ficheCapacitesEntite(entite));
          const bonusCouleur = couleurs.reduce((somme, couleur) => ({
            atk: somme.atk + Math.max(0, Number(effet.bonusSelonCouleur?.[couleur]?.atk) || 0),
            def: somme.def + Math.max(0, Number(effet.bonusSelonCouleur?.[couleur]?.def) || 0),
          }), { atk: 0, def: 0 });
          if (bonusCouleur.atk) entite.atk += bonusCouleur.atk;
          const bonusDef = Math.max(0, Number(effet.bonusDef) || 0) + bonusCouleur.def;
          if (bonusDef) {
            entite.pvMax = (entite.pvMax ?? entite.def) + bonusDef;
            entite.def += bonusDef;
            entite.pv += bonusDef;
          }
          if (entite.arme?.bouclier) entite.arme.bouclier = 0;
          entite.bouclierEpuise = false;
        }
      } else {
        // La réserve du sorcier, elle, reste une armure de dégâts (pacte de
        // la Tour oubliée) : elle continue d'additionner les points.
        duel[cote].bouclier = (duel[cote].bouclier ?? 0) + (effet.amount ?? 0);
      }
      return;
    }
    case 'abordage-automatique': {
      const capteur = duel[cote].creatures.find((entite) => entite.id === sauf && entite.pv > 0);
      if (!capteur || capteur.enCale || duel.moba?.winner) return;
      const couleurs = cardColors(ficheCapacitesEntite(capteur));
      // Déclenchement de niveau, pas une activation : même portée et mêmes
      // exclusions que l'Abordage d'arrivée, choix automatique de la prise.
      const victime = meilleurePriseAbordage(duel, adv, couleurs, effet.seuil, (candidate) =>
        candidate.pv > 0 && !estSite(candidate)
        && cibleEffetCreatureAccessible(duel, cote, capteur, adv, candidate)
        && (!duel.moba || (mobaPartageVoie(duel.moba, capteur.mobaLane, candidate.mobaLane)
          && duel.moba.lanes.some((voie) => mobaVoieJouable(duel.moba, adv, voie.id) && voie.slots[adv].includes(candidate.id)))));
      if (victime) prendreEnCale(duel, capteur, victime, null, adv);
      return;
    }
    case 'jetons': {
      // Créatures-jetons : l'effet fait naître une ou plusieurs créatures de
      // modèle (`jetonById`), sans carte en main ni sable payé. Elles entrent
      // en jeu comme n'importe quelle créature — mal d'invocation, effet d'arrivée et auras du camp s'appliquent à leur tour,
      // `rpgJouerCreature` finissant par `rafraichirAuras`.
      const modele = jetonById(effet.jeton);
      if (!modele) return;
      const nombre = effet.remplirChamp
        ? Math.max(0, champMax(duel) - nombreCorps(duel, duel[cote]))
        : Math.max(0, Math.floor(Number(effet.nombre) || 1));
      if (!nombre || duel.moba?.winner) return;
      const source = duel[cote].creatures.find((entite) => entite.id === sauf);
      let crees = 0;
      // Personne ne choisit la case : les jetons prennent aussitôt une case libre
      // légale, pour le joueur, en ligne et pour l'IA. Une vague de morts retire
      // ses victimes avant leurs effets : libérer d'abord leurs cases de voie.
      if (duel.moba) for (const camp of ['joueur', 'sorcier']) {
        const vivants = new Set(duel[camp].creatures.map((entite) => entite.id));
        for (const voie of duel.moba.lanes) {
          for (const id of [...voie.slots[camp]]) if (id && !vivants.has(id)) mobaRetirer(duel.moba, camp, id);
        }
      }
      if (effet.prioriteGaucheDroite
        && (duel.moba || duel.modeMana === RPG_MODE_MANA_ESSAI || lignesActives(duel))) {
        // Priorité aux deux côtés, puis aux autres cases légales disponibles.
        // Aucun déplacement ni écrasement des créatures présentes. Le Duel
        // classique sans grille conserve l'ordre de pose et son champ non plafonné.
        const maximum = duel.moba ? 5 : champMax(duel);
        const cases = rpgEmplacementsChamp(duel[cote], maximum, cote);
        const origine = source && (Number.isInteger(source.emplacement) ? source.emplacement : cases.indexOf(source));
        const reservee = reservationsInvocation.get(duel[cote]);
        const offsets = { left: 0, center: 2, right: 3 };
        const classiquesLibres = !duel.moba && lignesActives(duel) ? casesPoseOuvertes(duel, cote, [], modele) : null;
        const voisins = [origine - 1, origine + 1].filter(index => duel.moba
          || Math.floor(index / RPG_LIGNES_CASES) === Math.floor(origine / RPG_LIGNES_CASES));
        const priorites = [...new Set([...voisins, ...Array.from({ length: maximum }, (_, i) => i)])];
        for (const index of priorites) {
          if (crees >= nombre) break;
          if (!source || !Number.isInteger(origine) || origine < 0 || index < 0 || index >= maximum || index === reservee || cases[index]) continue;
          if (classiquesLibres && !classiquesLibres.includes(index)) continue;
          const voie = duel.moba?.lanes.find(v => index >= offsets[v.id] && index < offsets[v.id] + v.slots[cote].length);
          const slot = voie ? index - offsets[voie.id] : null;
          if (duel.moba && (!voie || !mobaVoieJouable(duel.moba, cote, voie.id) || voie.slots[cote][slot] !== null)) continue;
          const jeton = creerEntiteCreature(modele, duel);
          jeton.emplacement = index;
          if (voie) {
            jeton.mobaLane = mobaVoieCombat(duel.moba, cote, voie.id);
            if (!mobaPlacer(duel.moba, cote, voie.id, slot, jeton.id).ok) throw new Error('Placement adjacent MOBA incohérent');
          }
          duel[cote].creatures.push(jeton);
          cases[index] = jeton;
          projectilesActivation(duel, cote, jeton.id, 'portail-jeton', [{ type: 'creature', cote, entiteId: jeton.id }]);
          crees += 1;
        }
      } else if (duel.moba) {
        // Une arme vivante jouée sans porteur n'a pas encore de source :
        // sa case explicitement choisie détermine alors la voie du jeton.
        const sourceLane = options?.mobaLane ?? source?.mobaLane ?? options?.mobaPlacementJeton?.laneId;
        // A central source can use either shared flank, but creates only its
        // printed number of tokens. Prefer the physical origin when available.
        const voies = sourceLane ? duel.moba.lanes.filter((v) => mobaVoieJouable(duel.moba, cote, v.id)
          && (v.id === sourceLane || mobaPartageVoie(duel.moba, v.id, sourceLane)))
          .sort((a, b) => Number(b.id === sourceLane) - Number(a.id === sourceLane)) : [];
        const offsets = { left: 0, center: 2, right: 3 };
        for (let i = 0; i < nombre; i += 1) {
          const placement = i === 0 ? options?.mobaPlacementJeton : null;
          // A departing sacrifice must not steal the summon's reserved slot.
          const reservee = reservationsInvocation.get(duel[cote]);
          const libre = (v, index) => v.slots[cote][index] === null && offsets[v.id] + index !== reservee;
          const voie = placement ? voies.find((v) => v.id === placement.laneId
            && Number.isInteger(placement.slot) && libre(v, placement.slot))
            : voies.find((v) => v.slots[cote].some((_, index) => libre(v, index)));
          if (!voie) break;
          const slot = placement ? placement.slot : voie.slots[cote].findIndex((_, index) => libre(voie, index));
          const jeton = creerEntiteCreature(modele, duel);
          if (effet.ephemere) jeton.detruireFinDuTour = true;
          jeton.mobaLane = mobaVoieCombat(duel.moba, cote, voie.id);
          jeton.emplacement = offsets[voie.id] + slot;
          if (!mobaPlacer(duel.moba, cote, voie.id, slot, jeton.id).ok) throw new Error('Placement MOBA du jeton incohérent');
          duel[cote].creatures.push(jeton);
          projectilesActivation(duel, cote, jeton.id, 'portail-jeton', [{ type: 'creature', cote, entiteId: jeton.id }]);
          crees += 1;
        }
      } else {
        // Classic fixed-field cap and placement are unchanged.
        for (let i = 0; i < nombre; i += 1) {
          if (!placesLibresChamp(duel, cote) || (lignesActives(duel) && !emplacementRenfort(duel, cote, null, modele))) break;
          const jeton = creerEntiteCreature(modele, duel);
          if (effet.ephemere) jeton.detruireFinDuTour = true;
          duel[cote].creatures.push(jeton);
          placerDansEmplacement(duel, cote, jeton);
          projectilesActivation(duel, cote, jeton.id, 'portail-jeton', [{ type: 'creature', cote, entiteId: jeton.id }]);
          crees += 1;
        }
      }
      if (!crees) {
        duel.log.push(`Le champ est plein : les ${(modele.pluriel ?? modele.name).toLowerCase()} ne peuvent pas entrer.`);
        return;
      }
      const nom = crees > 1 ? (modele.pluriel ?? modele.name) : modele.name;
      duel.log.push(`${source?.name ?? 'L’effet'} crée ${crees} ${nom.toLowerCase()} ${modele.atk}/${modele.def} sans coût${effet.ephemere ? ', détruit à la fin du tour' : ''}.`);
      if (crees < nombre) {
        const restants = nombre - crees;
        duel.log.push(`Le champ est plein : ${restants} ${(modele.pluriel ?? modele.name).toLowerCase()} de plus ne peu${restants > 1 ? 'vent' : 't'} pas entrer.`);
      }
      return;
    }
    case 'poison': {
      const touchees = [];
      for (const cible of [...duel[adv].creatures]) {
        if (estSite(cible) || !(cible.pv > 0) || !dansVoie(cible)
          || rpgEstProtegee(cible, sourceElement) || rpgEstProtegeeDesSorts(cible, sourceElement, sourceType)
          || paradeZoneBloque(duel, cible, sourceType, adv, cote, sourceElement)
          || tenterEsquive(duel, cible, sourceType)) continue;
        if (inoculerPoison(duel, cible, effet, sourceCarteId, cote,
          estCapacite(sourceType) && sauf ? sauf : null)) touchees.push({ camp: adv, entiteId: cible.id });
      }
      ripostesDeZone(duel, cote, sauf, sourceType, touchees);
      return;
    }
    case 'buff': {
      // Un bonus déclaré avec `tours` est un bonus « jusqu’à la fin du tour » :
      // il est accordé comme les autres, puis noté dans le carnet du camp avec
      // le tour qui le voit naître, pour être effacé à `rpgFinDeTour` de CE
      // tour-là (voir `annulerBonusTemporaires`). Le Rempart de dunes tient donc
      // pour l’échange en cours, pas au-delà.
      //
      // `cible: 'creatures-adverses'` (l’Embuscade) inverse le camp visé : le
      // maléfice frappe la table adverse, et `minimum` (plancher 1 pour
      // l’Embuscade) empêche les statistiques de descendre sous ce seuil — une
      // créature amputée survit, jamais tuée par le débuff seul. `blocageForce`
      // marque aussi les créatures touchées : elles devront bloquer.
      const temporaire = Number(effet.tours) > 0;
      const contreAdversaire = effet.cible === 'creatures-adverses';
      const cibleUnique = ['creature', 'creature-amie'].includes(effet.cible);
      const coteBuff = contreAdversaire ? adv : (cibleUnique ? campCible : cote);
      const campCibleBuff = duel[coteBuff];
      const carnet = (campCibleBuff.bonusTemporaires ??= []);
      const plancher = Number.isFinite(effet.minimum) ? effet.minimum : 0;
      let forces = 0;
      // `cible: 'porteur'` : le bonus ne vise que la créature désignée par
      // `sauf` — un mode de la Jitte d’Amayas grandit le porteur seul, pas le
      // camp entier. Toutes les autres buffs campent sur le camp et
      // s'excluent elles-mêmes (`sauf`).
      const horsSort = (entite) => contreAdversaire
        && (rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)
          || paradeZoneBloque(duel, entite, sourceType, adv, cote, sourceElement));
      // Les Esquives réussies d'un malus de zone : le débuff ne les marque
      // pas, mais l'Esquive n'éteint pas leur Contre-attaque.
      const esquivees = new Set();
      // Une zone couvre les deux camps : l'Embuscade qui tombe sur une zone
      // où se tiennent nos créatures les affaiblit aussi.
      const creaturesBuff = zoneEffet
        ? [cote, adv].flatMap((nomCamp) => duel[nomCamp].creatures.map((entite) => ({ entite, campBuff: nomCamp })))
        : campCibleBuff.creatures.map((entite) => ({ entite, campBuff: coteBuff }));
      const deltaAttaqueBuff = Number(effet.atk) || 0;
      const deltaDefenseBuff = Number(effet.def) || 0;
      const buffPorteUnMalus = !duel.moba && (deltaAttaqueBuff < 0 || deltaDefenseBuff < 0);
      const ciblesBuff = effet.cible === 'porteur'
        ? campCibleBuff.creatures.filter((entite) => entite.id === sauf
          && (!entite.silence || buffPorteUnMalus) && !rpgEstProtegee(entite, sourceElement))
        : creaturesBuff.filter(({ entite, campBuff }) => {
          if (cibleUnique && entite.id !== cibleId) return false;
          if (!dansVoie(entite)) return false;
          if (zoneEffet && !dansLaZone(campBuff, entite)) return false;
          if ((entite.silence && !buffPorteUnMalus) || (!effet.inclutSource && entite.id === sauf)
            || (effet.exclutSites && estSite(entite))
            || (estSite(entite) && !(rpgSiteEveille(entite) && cibleId === entite.id))
            || (!(effet.ignoreProtectionAlliee && !contreAdversaire) && rpgEstProtegee(entite, sourceElement))) return false;
          if (effet.typeSeulement && !cardHasPrintedType(entite.carteId, effet.typeSeulement)) return false;
          // Le Grand Débarquement ne renforce que les cales pleines : une
          // créature sans prise à bord ne débarque personne.
          if (effet.caleOccupeeSeulement && !entite.enCale) return false;
          if (horsSort(entite)) return false;
          if (contreAdversaire && ['magie', 'capacite', 'effet-creature'].includes(sourceType)
            && tenterEsquive(duel, entite, sourceType)) {
            esquivees.add(entite.id);
            return false;
          }
          return true;
        }).map(({ entite }) => entite);
      // `tribut` (l'Offrande de lin) : le renfort porte aussi le mot-clé —
      // chaque créature touchée gagne Tribut X, rendu avec le bonus quand le
      const bonusTribut = Math.max(0, Number(effet.tribut) || 0);
      const bonusOverkill = effet.overkill ? 1 : 0;
      const bonusCoupRapide = effet.coupRapide ? 1 : 0;
      const bonusCoupCritique = temporaire ? Math.max(0, Number(effet.coupCritique) || 0) : 0;
      // `bouclier` (le Rempart de dunes sous les Ailes d'or) : le sort pose la
      // parade anti-sort sur chaque créature touchée, comme le ferait une arme.
      // Le bouclier est binaire dans ce jeu ; il ne s'empile pas.
      const bonusBouclier = effet.bouclier ? 1 : 0;
      for (const entite of ciblesBuff) {
        const silenciee = Boolean(entite.silence);
        const bonusAttaque = silenciee ? Math.min(0, deltaAttaqueBuff) : (effet.atk ?? 0);
        const bonusDefense = silenciee ? Math.min(0, deltaDefenseBuff) : (effet.def ?? 0);
        // Les composantes négatives restent actives sous Silence ; tous les
        // mots-clés et renforcements positifs de l'effet restent neutralisés.
        const tributAccorde = silenciee ? 0 : bonusTribut;
        const overkillAccorde = silenciee ? 0 : bonusOverkill;
        const coupRapideAccorde = silenciee ? 0 : bonusCoupRapide;
        const coupCritiqueAccorde = silenciee ? 0 : bonusCoupCritique;
        const bouclierAccorde = silenciee ? 0 : bonusBouclier;
        const envolAccorde = !silenciee && Boolean(effet.envol);
        const volDeVieAccorde = !silenciee && Boolean(effet.volDeVie);
        const rapiditeAccordee = !silenciee && Boolean(effet.rapidite)
          && !entite.rapidite && !entite.rapiditeAccordee;
        const atkAvant = entite.atk;
        const pvMaxAvant = entite.pvMax ?? entite.def;
        const defAvant = entite.def;
        const pvAvant = entite.pv;
        entite.atk = Math.max(plancher, entite.atk + bonusAttaque);
        entite.pvMax = Math.max(plancher, (entite.pvMax ?? entite.def) + bonusDefense);
        entite.def = Math.max(plancher, entite.def + bonusDefense);
        entite.pv = Math.max(plancher, entite.pv + bonusDefense);
        if (tributAccorde) entite.tribut = (entite.tribut ?? 0) + tributAccorde;
        if (envolAccorde) {
          entite.envol = true;
          if (temporaire) entite.envolTemporaire = (entite.envolTemporaire ?? 0) + 1;
        }
        if (volDeVieAccorde) {
          entite.volDeVie = true;
          if (temporaire) entite.volDeVieTemporaire = (entite.volDeVieTemporaire ?? 0) + 1;
        }
        if (rapiditeAccordee) {
          entite.rapiditeAccordee = true;
          duel.log.push(`${entite.name} gagne Rapidité jusqu’à la fin du tour.`);
        }
        if (overkillAccorde) {
          entite.overkill = true;
          if (temporaire) entite.overkillTemporaire = (entite.overkillTemporaire ?? 0) + overkillAccorde;
        }
        if (coupRapideAccorde) {
          entite.coupRapide = true;
          if (temporaire) entite.coupRapideTemporaire = (entite.coupRapideTemporaire ?? 0) + coupRapideAccorde;
        }
        if (coupCritiqueAccorde) {
          entite.coupCritiqueTemporaire = (entite.coupCritiqueTemporaire ?? 0) + coupCritiqueAccorde;
          recalculerCoupCritique(entite);
        }
        if (bouclierAccorde && !(entite.bouclier > 0)) {
          entite.bouclier = 1;
          entite.bouclierEpuise = false;
          entite.bouclierDuSort = true;
        }
        if (effet.infiltration && !silenciee) {
          entite.infiltration = true;
          entite.infiltrationTour = true;
          entite.infiltrationToursRestants = effet.jusquaFinProchainTour
            ? (duel.tour === coteBuff ? 2 : 1) : 0;
        }
        if (temporaire) carnet.push({ entiteId: entite.id,
          ...(effet.jusquaFinProchainTour ? { finsDeTourRestantes: duel.tour === coteBuff ? 2 : 1 } : {}),
          atk: entite.atk - atkAvant, def: entite.pvMax - pvMaxAvant,
          ...(!duel.moba && silenciee ? { defDelta: entite.def - defAvant } : {}),
          pvDelta: entite.pv - pvAvant, tribut: tributAccorde,
          overkill: overkillAccorde, coupRapide: coupRapideAccorde,
          coupCritique: coupCritiqueAccorde, bouclier: bouclierAccorde, envol: envolAccorde ? 1 : 0, volDeVie: volDeVieAccorde ? 1 : 0,
          tour: effet.jusquaFinProchainTour ? coteBuff : (duel.moba && sourceCarteId === 'porte-etendard-de-leclipse' ? autre(cote) : duel.tour) });
        // Un malus qui ronge jusqu'à l'os tue sa victime (la Lame de verre) —
        // et la mort est attribuée à la couleur de la source, pour le journal.
        if (!(entite.pv > 0) && plancher <= 0) {
          enterrer(duel, contreAdversaire ? adv : cote, entite, sourceElement ? [sourceElement] : []);
          continue;
        }
        if (effet.blocageForce) {
          entite.blocageForce = { par: cote, portee: effet.blocageForce === 'tour' ? 'tour' : 'attaque' };
          forces += 1;
        }
      }
      if (forces) {
        duel.log.push(`${forces} créature${forces > 1 ? 's adverses doivent' : ' adverse doit'} bloquer si ${forces > 1 ? 'elles le peuvent' : 'elle le peut'} ${effet.blocageForce === 'tour' ? 'ce tour' : 'lors de votre prochaine attaque'}.`);
      }
      // Les cales pleines du Grand Débarquement se lisent au journal : qui
      // détient une prise débarque en force, les autres regardent.
      if (effet.caleOccupeeSeulement) {
        duel.log.push(ciblesBuff.length
          ? `Les cales pleines débarquent : ${ciblesBuff.map((entite) => entite.name).join(', ')} gagne${ciblesBuff.length > 1 ? 'nt' : ''} +${effet.atk ?? 0}/+${effet.def ?? 0}${bonusOverkill ? ' et Overkill' : ''}${temporaire ? ' jusqu’à la fin du tour' : ''}.`
          : 'Aucune cale n’est occupée : personne ne débarque.');
      }
      // Un buff peut armer aussi les arrivées : jusqu'à la fin du tour,
      // chaque créature que le camp pose accoste en prenant (seuil
      // coût − 1, le même barème que l'imprimé — voir `seuilAbordage`).
      if (effet.arriveesAbordage) {
        duel[cote].abordageDesArrivees = true;
        duel.log.push('Jusqu’à la fin du tour, les créatures qui arrivent en jeu ont Abordage.');
      }
      // Le malus de zone adverse (l'Embuscade) réveille les Contre-attaques
      // des créatures atteintes, celles qui ont esquivé comprises.
      if (contreAdversaire && ['magie', 'capacite', 'effet-creature'].includes(sourceType)) {
        const touchees = [
          ...ciblesBuff.map((entite) => ({ camp: adv, entiteId: entite.id })),
          ...[...esquivees].map((entiteId) => ({ camp: adv, entiteId })),
        ];
        ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, touchees);
      }
      return;
    }
    case 'brouillard': {
      // Le Grand Voile blanc : aucun dégât de combat ce tour, des deux côtés.
      // Le voile meurt avec le tour en cours (voir `rpgFinDeTour`).
      if (duel.moba && voieEffet) {
        (duel.brouillardCombatVoies ??= []).push(voieEffet);
      } else duel.brouillardCombat = true;
      duel.log.push('Un grand voile blanc couvre le champ : aucun dégât de combat ce tour.');
      return;
    }
    case 'blocage-force': {
      // L’Appât de la meute : la créature adverse ciblée doit bloquer si elle
      // le peut lors de la prochaine attaque du lanceur (le marqueur est
      // dépensé par cette attaque, voir `rpgLancerAttaque`).
      const entite = duel[campCible].creatures.find((candidate) => candidate.id === cibleId);
      if (!entite || rpgEstProtegee(entite, sourceElement)
        || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) return;
      entite.blocageForce = { par: cote, portee: effet.portee === 'tour' ? 'tour' : 'attaque' };
      duel.log.push(`${entite.name} devra bloquer si elle le peut lors de votre prochaine attaque.`);
      return;
    }
    case 'infiltration': {
      // Le ralliement de Tin Hinan : les créatures du camp passent incognito
      // jusqu'à la fin du tour (Infiltration : impossibles à bloquer).
      // `cible: 'autres-allies'` — la version validée de la matriarche : elle
      // ouvre la route POUR LES SIENS, elle ne gagne rien elle-même, et le
      // boost de stats a disparu (`atk`/`def` restent disponibles pour
      // d'autres cartes). Le passe-droit s'efface à `rpgFinDeTour` (voir
      // `annulerInfiltrations`).
      const source = duel[cote].creatures.find((entite) => entite.id === sauf);
      if (source?.silence) return;
      const bonusAttaque = effet.atk ?? 0;
      const bonusDefense = effet.def ?? 0;
      const ouvreLaRoute = effet.cible === 'autres-allies';
      for (const entite of duel[cote].creatures) {
        if (entite.silence || !dansVoie(entite)) continue;
        if (ouvreLaRoute && entite.id === sauf) continue;
        if (rpgEstProtegee(entite, sourceElement)
          || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) continue;
        entite.atk += bonusAttaque;
        entite.pvMax = (entite.pvMax ?? entite.def) + bonusDefense;
        entite.def += bonusDefense;
        entite.pv += bonusDefense;
        entite.infiltration = true;
        entite.infiltrationTour = true; // passe-droit du tour : voir `annulerInfiltrations`
      }
      duel.log.push(`Infiltration : ${source?.name ?? 'l’effet'} ouvre la route — ${ouvreLaRoute ? 'ses autres créatures' : 'ses créatures'} gagnent Infiltration ce tour.`);
      return;
    }
    case 'combat': {
      const combattant = duel[cote].creatures.find((entite) => entite.id === sauf);
      const cible = duel[campCible].creatures.find((entite) => entite.id === cibleId);
      if (!combattant || !cible) return;
      duel.log.push(`${combattant.name} se bat contre ${cible.name} (${combattant.atk} / ${cible.atk}).`);
      gelerAdversaireDePorteur(duel, combattant, cible);
      gelerAdversaireDePorteur(duel, cible, combattant);
      if (tenterRenvoiSphere(duel, cote, combattant, campCible, cible)
        || tenterRenvoiSphere(duel, campCible, cible, cote, combattant)) return;
      // Photographier les deux champions avant les dégâts : ils peuvent tous
      // deux quitter le plateau pendant la résolution. L'événement suit la
      // même file que le flash d'activation et reste sérialisable en PvP.
      if (sourceCarteId === 'defi-du-jarl'
        || (sourceCarteId === 'jarl-au-marteau-de-guerre' && options?.activationAssociee)) {
        const portrait = (entite) => ({ carteId: entite.carteId, nom: entite.name,
          furie: Boolean(entite.furieDeclenchee) });
        journaliserFlashCarte(duel, cote, combattant.id, sourceCarteId, 'defi-jarl', {
          combattants: [portrait(combattant), portrait(cible)],
        });
      }
      appliquerDegatsDeCombatSimultanes(duel, [
        {
          cote: campCible,
          entiteId: cible.id,
          amount: estNeutraliseeEnCombat(combattant) ? 0 : combattant.atk,
          sourceElement,
          sourceType: sourceType === 'effet-creature' ? sourceType : 'capacite', sourceCreature: estCapacite(sourceType), effetSourceCote: cote,
          // Le duel de créatures nomme ses deux combattants : le mort sait
          // laquelle l'a détruit (le Brûlot embrase son tueur).
          sourceCote: cote,
          sourceId: combattant.id,
        },
        {
          cote,
          entiteId: combattant.id,
          amount: estNeutraliseeEnCombat(cible) ? 0 : cible.atk,
          sourceElement: cardColors(ficheCapacitesEntite(cible)),
          sourceType: 'capacite', sourceCreature: estCapacite(sourceType), effetSourceCote: cote,
          sourceCote: campCible,
          sourceId: cible.id,
        },
      ]);
      rpgActionsEtat(duel);
      croissanceApresCombat(duel, [[cote, combattant, cible], [campCible, cible, combattant]]);
      if (effet.orSiSurvit > 0 && combattant.pv > 0
        && duel[cote].creatures.some(e => e.id === combattant.id)) {
        gagnerOr(duel, cote, effet.orSiSurvit, combattant.name, origineGainOr(duel, cote, combattant));
      }
      return;
    }
    case 'detruire-terrain-aleatoire': {
      const terrainsAdverses = duel[adv].terrains;
      const source = duel[cote].creatures.find((entite) => entite.id === sauf);
      if (!terrainsAdverses.length) {
        duel.log.push(`${source?.name ?? 'La capacité'} arrive, mais aucun terrain adverse n’est à détruire.`);
        return;
      }
      const index = Math.floor(Math.random() * terrainsAdverses.length);
      const [terrainDetruit] = terrainsAdverses.splice(index, 1);
      duel[adv].cimetiere.push(terrainDetruit.carteId);
      journaliserDestruction(duel, { id: terrainDetruit.id }, sourceElement);
      const carteTerrain = terrainById(terrainDetruit.carteId);
      duel.log.push(`${source?.name ?? 'La capacité'} détruit le terrain adverse ${carteTerrain?.name ?? terrainDetruit.carteId}.`);
      return;
    }
    case 'detruire-site-legendaire': {
      const source = duel[cote].creatures.find((entite) => entite.id === sauf);
      const idx = duel[adv].creatures.findIndex((entite) => {
        const carte = cardById(entite.carteId);
        return carte?.kind === 'site' && carte.typeLine?.toLowerCase().includes('légendaire')
          && (!cibleId || entite.id === cibleId);
      });
      if (idx === -1) {
        duel.log.push(`${source?.name ?? 'La capacité'} arrive, mais aucun site légendaire adverse n’est en jeu.`);
        return;
      }
      const [siteDetruit] = duel[adv].creatures.splice(idx, 1);
      duel[adv].cimetiere.push(siteDetruit.carteId);
      journaliserDestruction(duel, { id: siteDetruit.id }, sourceElement);
      duel.log.push(`${source?.name ?? 'La capacité'} détruit le site légendaire ${siteDetruit.name}.`);
      return;
    }
    case 'degats': {
      if (effet.zoneAttaqueSource) {
        // Photographie de la zone : une Contre-attaque peut abattre le
        // rempart à 1 DEF, sans interrompre les autres impacts de sa vague.
        const source = options?.sourceActivation ?? duel[cote].creatures.find(e => e.id === sauf);
        const atteintes = duel[adv].creatures.filter(e => !estSite(e) && !e.distance
          && cibleDegatsActivationAccessible(duel, cote, source, adv, e, effet)
          && !rpgEstProtegee(e, sourceElement) && !rpgEstProtegeeDesSorts(e, sourceElement, sourceType)
          && !paradeZoneBloque(duel, e, sourceType, adv, cote, sourceElement))
          .map(e => ({ entiteId: e.id, dernierEtat: { ...e } }));
        appliquerDegatsDeCombatSimultanes(duel, atteintes.map(({ entiteId }) => ({
          cote: adv, entiteId, amount: effet.amount, sourceElement, sourceType, sourceCarteId,
          sourceCote: cote, sourceId: sauf, effetSourceCote: cote,
        })));
        ripostesDeZone(duel, cote, sauf, sourceType, atteintes.map(e => ({ ...e, camp: adv })));
        return;
      }
      if (effet.degatsAdjacents && cibleId) {
        const cible = duel[campCible]?.creatures.find(e => e.id === cibleId);
        if (!cible || siteProtege(cible)) return;
        // Photographier la zone avant les décès : même si la cible ou le
        // porteur meurt, tous les voisins présents reçoivent la même vague.
        const voisins = [cote, adv].flatMap(camp => duel[camp].creatures
          .filter(e => e.id !== cible.id && !estSite(e) && (duel.moba
            ? mobaPartageVoie(duel.moba, cible.mobaLane, e.mobaLane)
            : distanceEntreCreatures(cible, campCible, e, camp) === 1))
          .map(e => ({ camp, entite: e })));
        const coups = [{ camp: campCible, entite: cible, amount: effet.amount },
          ...voisins.map(v => ({ ...v, amount: effet.degatsAdjacents }))];
        if (sourceCarteId === 'marteau-du-tonnerre') journaliserAnimationCombat(duel, { type: 'foudre-activation',
          sourceCarteId, epicentre: cible.id, cibles: coups.map(({ entite }) => entite.id) });
        appliquerDegatsDeCombatSimultanes(duel, coups.map(({ camp, entite, amount }) => ({
          cote: camp, entiteId: entite.id, amount, sourceElement, sourceType,
          sourceCarteId, sourceCote: cote, effetSourceCote: cote,
        })));
        return;
      }
      if (effet.peutCritique) {
        const sourceEntite = duel[cote].creatures.find((entite) => entite.id === sauf);
        const crit = rpgCritiqueEffectif(duel, sourceEntite) ?? cardById(sourceCarteId)?.coupCritique;
        if (crit && (hasardParDuel.get(duel) ?? Math.random)() < (crit.chance ?? RPG_COUP_CRITIQUE_CHANCE)) {
          const fois = crit.fois ?? 2;
          effet = { ...effet, amount: (effet.amount ?? 0) * fois };
          duel.log.push(`Coup critique ! Les dégâts sont multipliés par ${fois}.`);
        }
      }
      // Remember the source lane before the wave: deaths and retaliation may
      // remove the source before its separate damage to the opposing lane.
      const voieSourceMoba = duel.moba && estCapacite(sourceType)
        ? duel[cote].creatures.find((entite) => entite.id === sauf)?.mobaLane : null;
      if (effet.cible === 'toutes-creatures' && Number.isFinite(effet.amountSiBlessee)) {
        // Photographier les PV avant la vague : les blessures de cette même
        // arrivée ne rendent pas une créature éligible au montant augmenté.
        const atteintes = duel[adv].creatures
          .filter((entite) => !estSite(entite) && !rpgEstProtegee(entite, sourceElement)
            && !rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)
            && dansVoie(entite) && dansLaZone(adv, entite)
            && !paradeZoneBloque(duel, entite, sourceType, adv, cote, sourceElement))
          .map((entite) => ({
            entiteId: entite.id, dernierEtat: { ...entite },
            amount: entite.pv < (entite.pvMax ?? entite.def) ? effet.amountSiBlessee : effet.amount,
          }));
        appliquerDegatsDeCombatSimultanes(duel, atteintes.map(({ entiteId, amount }) => ({
          cote: adv, entiteId, amount, sourceElement, sourceType, sourceCarteId, sourceCote: cote,
          sourceId: sauf, effetSourceCote: cote,
        })));
        ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, atteintes.map(({ entiteId, dernierEtat }) => ({ camp: adv, entiteId, dernierEtat })));
        return;
      }
      if (effet.cible === 'toutes-autres') {
        if (sourceCarteId === 'tempete-de-foudre-et-de-givre' && sourceType === 'magie') {
          // Le signal est sérialisé pour le PvP et vise les cases présentes avant
          // la vague, même si un bouclier ou une esquive intercepte les dégâts.
          journaliserAnimationCombat(duel, {
            type: 'tempete-foudre', sourceCarteId,
            cibles: [cote, adv].flatMap((camp) => duel[camp].creatures
              .filter((entite) => !estSite(entite) && dansVoie(entite) && dansLaZone(camp, entite)).map((entite) => entite.id)),
          });
        }
        // Photographie des deux champs : la source est épargnée et les jetons
        // créés par les morts ne subissent pas la vague qui les a fait naître.
        // Une parade d'une créature adverse encaisse la vague à sa place et
        // tombe ; les créatures du camp du lanceur ne réveillent pas la leur.
        const atteintes = [cote, adv].flatMap((camp) => duel[camp].creatures
          .filter((entite) => (options?.activationAssociee || entite.id !== sauf)
            && dansVoie(entite) && dansLaZone(camp, entite) && !estSite(entite)
            && !rpgEstProtegee(entite, sourceElement)
            && !rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)
            && !paradeZoneBloque(duel, entite, sourceType, camp, cote, sourceElement))
          .map((entite) => ({ camp, entiteId: entite.id, dernierEtat: { ...entite } })));
        const coups = atteintes.map(({ camp, entiteId }) => ({
          cote: camp, entiteId, amount: effet.amount ?? 0, sourceElement, sourceType, sourceCarteId, effetSourceCote: cote,
        }));
        appliquerDegatsDeCombatSimultanes(duel, coups);
        // Les Contre-attaques des créatures atteintes frappent le lanceur : un sort
        // va au visage du sorcier, une capacité à sa créature source.
        ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, atteintes.filter(({ dernierEtat }) =>
          !(sourceType === 'effet-creature' && dernierEtat.bouclierLumiere)));
        return;
      }
      if (effet.cible === 'sorcier') {
        if (duel.moba && typeof options?.resoudreDegatsSorcier === 'function') {
          options.resoudreDegatsSorcier({ cote: adv, amount: effet.amount ?? 0, sourceCarteId });
        } else {
          rpgInfligerSorcier(duel, adv, effet.amount ?? 0);
        }
        if (duel.moba?.winner) return;
        differerEcho(duel, cote, adv, effet, sourceElement, sourceType, sourceCarteId);
        return;
      }
      // La plupart des vagues « toutes-creatures » sont hostiles. Ifrit
      // al-Ahmar déclarait explicitement `inclutAllies` : sa vague balaie les
      // deux camps sans s'épargner. La Valkyrie des glaces ajoute
      // `exclutSoi` : le vent froid prend les deux camps, mais jamais la
      // Valkyrie elle-même (son id est passé via `sauf`).
      const cibleSecondaire = effet.choixDegats && sauf
        ? duel[adv].creatures.find((entite) => entite.id === sauf && entite.id !== cibleId)
        : null;
      let cibles = effet.cible === 'toutes-creatures'
        ? (effet.inclutAllies
          ? [cote, adv]
            .flatMap((camp) => duel[camp].creatures.map((entite) => ({ entite, camp })))
            .filter(({ entite }) => !(effet.exclutSoi && entite.id === sauf))
          : duel[adv].creatures.map((entite) => ({ entite, camp: adv })))
        .filter(({ entite, camp }) => (!effet.exclutSites || !estSite(entite))
          && dansVoie(entite) && dansLaZone(camp, entite)
          && (!effet.colonneSource || rpgDansColonneSource(duel, options?.sourceActivation, cote, entite, camp)))
        : duel[campCible].creatures.filter((entite) => entite.id === cibleId || entite.id === cibleSecondaire?.id)
          .map((entite) => ({ entite, camp: campCible }));
      // MOBA's Oni reserves explicit targets before any impact. Never let
      // the classic automatic completion substitute another creature.
      const ciblesOniMoba = duel.moba && sourceCarteId === 'oni-de-la-fournaise'
        && Array.isArray(options?.ciblesOniMoba) ? options.ciblesOniMoba : null;
      if (ciblesOniMoba) cibles = ciblesOniMoba.map((id) => duel[adv].creatures.find((entity) => entity.id === id))
        .filter((entite) => entite && (!estArriveeOuMort || !sourcePresence || cibleEffetCreatureAccessible(duel, cote, sourcePresence, adv, entite, { colonneSource: Boolean(effet.colonneSource) })))
        .map((entite) => ({ entite, camp: adv }));
      // Le mode « deux cibles » a son propre montant (`secondAmount`, 2 par
      // défaut) : le Lien du Feux de kitsune le porte à 3, sans toucher au
      // coup unique — les deux nombres du sort se règlent séparément.
      const amountParCible = effet.choixDegats && cibleSecondaire
        ? Math.max(0, Number(effet.secondAmount ?? 2) || 0)
        : (effet.amount ?? 0);
      // Oni de la fournaise : `nombre: 2` inflige 3 dégâts à deux créatures
      // (ou à une seule s’il n’y en a qu’une). Le joueur désigne la première ;
      // la seconde est choisie automatiquement parmi les créatures adverses
      // restantes — la plus menaçante d’abord, à défaut une au hasard. Si
      // l’arrivée est résolue sans cible (IA automatique), on pioche jusqu’à
      // `nombre` cibles adverses au hasard.
      if (!ciblesOniMoba && Number.isFinite(effet.nombre) && effet.nombre > 1 && effet.cible === 'creature') {
        const deja = new Set(cibles.map(({ entite }) => entite.id));
        const besoin = Math.max(0, Math.floor(effet.nombre) - cibles.length);
        if (besoin > 0) {
          const voieCible = voieEffet ?? cibles[0]?.entite.mobaLane;
          const restantes = duel[adv].creatures.filter((entite) => !deja.has(entite.id)
            && (!estArriveeOuMort || !sourcePresence || cibleEffetCreatureAccessible(duel, cote, sourcePresence, adv, entite, { colonneSource: Boolean(effet.colonneSource) }))
            && (!duel.moba || (voieCible && mobaPartageVoie(duel.moba, entite.mobaLane, voieCible))));
          // Si aucune cible initiale (résolution automatique sans désignation),
          // on complète jusqu’à `nombre` avec les adversaires disponibles.
          const aCompleter = cibles.length === 0 ? Math.floor(effet.nombre) : besoin;
          // Tri par menace (approximation simple : atk + def) pour la seconde
          // cible, comme le ferait l’IA pour la première.
          restantes.sort((a, b) => (b.atk + b.def) - (a.atk + a.def));
          for (let i = 0; i < Math.min(aCompleter, restantes.length); i += 1) {
            cibles.push({ entite: restantes[i], camp: adv });
          }
        }
      }
      // `gelChance` et `etourdissementChance` : chaque survivante touchée
      // tire son propre jet, avec le même hasard que le duel.
      const rngGel = hasardParDuel.get(duel) ?? Math.random;
      const estUneZone = rpgSortViseUneZone({ effet });
      // Les entités que la vague atteint vraiment (hors parade et protection,
      // esquive comprise) : chacune peut réveiller une Contre-attaque.
      const toucheesParLaVague = [];
      const candidatesPoison = [];
      for (const { entite: cible, camp: campCible } of cibles) {
        if (duel.moba?.winner) break;
        // La parade anti-sort encaisse toute la vague sur sa porteuse : ni
        // dégât, ni gel associé, et la parade tombe. Les autres cibles sont
        // frappées normalement.
        if (rpgEstProtegee(cible, sourceElement) || rpgEstProtegeeDesSorts(cible, sourceElement, sourceType)
          || paradeZoneBloque(duel, cible, sourceType, campCible, cote, sourceElement)) continue;
        const dernierEtat = { ...cible };
        // Une vague qui blesse aussi les alliés est hostile à ses victimes ;
        // seul le prix d'un équipement allié échappe volontairement au jet.
        const amountTire = effet.amountMax > amountParCible
          ? amountParCible + Math.floor(rngGel() * (effet.amountMax - amountParCible + 1)) : amountParCible;
        const blessure = rpgBlesserCreature(duel, campCible, cible.id, amountTire, sourceElement, null, sourceType, sourceCarteId, estCapacite(sourceType) && sauf ? { cote, id: sauf } : null,
          estCapacite(sourceType) && campCible === cote ? null : cote, options?.projectileSource ?? null);
        // La protection de couleur ou le Serpent du monde écartent la vague :
        // la créature n'est pas atteinte et ne riposte pas.
        if (!blessure.ok || blessure.protegee || blessure.bouclierLumiere) continue;
        if (estUneZone) toucheesParLaVague.push({ camp: campCible, entiteId: cible.id, dernierEtat });
        // Les cibles supplémentaires d'un effet ciblé (Oni, Feux de kitsune)
        // ripostent aussi. La première est déjà traitée par `appliquer`.
        else if (cible.id !== cibleId && campCible === adv && ['magie', 'capacite', 'effet-creature'].includes(sourceType)) {
          const defenseur = duel[campCible].creatures.find((entite) => entite.id === cible.id) ?? dernierEtat;
          riposteDeContreAttaque(duel, defenseur, sourceRiposteEffet(duel, cote, sourceType, sauf ?? options?.projectileSource?.id));
        }
        // Un effet esquivé est annulé en entier sur cette créature : ni dégât,
        // ni gel ni poison associé. Les autres cibles font leur propre jet —
        // mais l'Esquive n'éteint pas la Contre-attaque, déjà enregistrée.
        if (blessure.esquive || !(blessure.recus > 0)) continue;
        if (effet.poison?.degats > 0 && effet.poison?.tours > 0) {
          candidatesPoison.push({ camp: campCible, entiteId: cible.id });
        }
        // Le gel (`gel`) accompagne les dégâts — la Poigne de givre, le
        // Verglas. La créature tuée n'a rien à figer ; la survivante ne
        // rejoindra ni l'attaque ni le blocage avant la fin de son prochain tour.
        if (effet.gel || effet.gelChance) {
          const survivante = duel[campCible].creatures.find((entite) => entite.id === cible.id);
          if (!survivante) continue;
          if (rpgEstProtegeeDesSorts(survivante, sourceElement, sourceType)) continue;
          if (rpgEstProtegee(survivante, sourceElement)) continue;
          if (effet.gel || rngGel() < effet.gelChance) {
            gelerEntite(duel, survivante, { cote, id: options?.projectileSource?.id });
          } else {
            duel.log.push(`${survivante.name} secoue le givre : le gel ne prend pas.`);
          }
        }
        const chanceEtourdissement = Math.min(1, Math.max(0, Number(effet.etourdissementChance) || 0));
        if (chanceEtourdissement > 0) {
          const survivante = duel[campCible].creatures.find((entite) => entite.id === cible.id);
          if (!survivante) continue;
          if (rpgEstProtegeeDesSorts(survivante, sourceElement, sourceType)
            || rpgEstProtegee(survivante, sourceElement)) continue;
          if (rngGel() < chanceEtourdissement) etourdirEntite(duel, campCible, survivante);
          else duel.log.push(`${survivante.name} échappe à l’étourdissement.`);
        }
      }
      if (duel.moba?.winner) return;
      // Une affliction composée ne se pose qu'après toute la vague de dégâts :
      // seuls les impacts non esquivés, protégés ou mortels empoisonnent les
      // créatures encore présentes sur le champ.
      for (const { camp: campPoison, entiteId } of candidatesPoison) {
        const survivante = duel[campPoison].creatures.find((entite) => entite.id === entiteId && entite.pv > 0);
        if (!survivante) continue;
        inoculerPoison(duel, survivante, effet.poison, sourceCarteId, cote,
          estCapacite(sourceType) && sauf ? sauf : null);
      }
      // `etSorcier` : le feu se propage jusqu'au sorcier adverse (le Braisier
      // du souk) — le même effet frappe la table, puis le visage.
      if (effet.etSorcier) {
        if (duel.moba) {
          if (typeof options?.resoudreDegatsSorcier === 'function') {
            options.resoudreDegatsSorcier({ cote: adv, amount: effet.etSorcier, sourceCarteId });
          } else if (voieSourceMoba) {
            mobaPerdreVieAdverse(duel, cote, voieSourceMoba, effet.etSorcier);
          }
        } else rpgInfligerSorcier(duel, adv, effet.etSorcier);
      }
      if (duel.moba?.winner) return;
      // Une zone qui atteint des Contre-attaques les réveille : les sorts
      // ciblés, eux, ripostent déjà via `riposterSurEffet` dans `appliquer`.
      if (estUneZone) {
        ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType, toucheesParLaVague);
      }
      if (duel.moba?.winner) return;
      differerEcho(duel, cote, adv, effet, sourceElement, sourceType, sourceCarteId);
      return;
    }
    case 'magie-gratuite': {
      // Le Kraken : son contrôleur PEUT lancer un sort de réponse ou une
      // sorcellerie de sa main. Le Prix en PV reste dû. Côté joueur, le jeton d'attente
      // `duel.magieGratuite` reste ouvert jusqu'au lancement — ou s'éteint
      // avec le tour. Côté sorcier, l'IA lance aussitôt son meilleur sort
      // jouable, cible choisie par ses heuristiques.
      if (cote === 'sorcier') {
        duel.magieGratuite = { cote, carteId: sourceCarteId };
        const candidates = duel.sorcier.main
          .map((id) => magieById(id))
          .filter((magie) => magie && magie.effet?.type !== 'contresort');
        for (const magie of candidates) {
          const cible = choisirCibleAutoIA(duel, cote, magie);
          if (rpgLancerMagie(duel, cote, magie.id, cible).ok) break;
        }
        duel.magieGratuite = null;
        return;
      }
      duel.magieGratuite = { cote, carteId: sourceCarteId };
      duel.log.push(`${cardById(sourceCarteId)?.name ?? 'Le Kraken'} : vous pouvez lancer un sort de votre main.`);
      return;
    }
    case 'etourdissement': {
      if (effet.zoneAttaqueSource) {
        // La vague n'a pas de cible désignée : Infiltration et Boualem ne
        // l'évitent pas. La zone se lit à la résolution, depuis la source
        // annoncée si elle a quitté le champ pendant une réponse.
        const source = options?.sourceActivation ?? duel[cote].creatures.find(e => e.id === sauf);
        const atteintes = duel[adv].creatures.filter(e => !estSite(e) && !e.distance && e.pv > 0
          && cibleDegatsActivationAccessible(duel, cote, source, adv, e, effet));
        const touchees = [];
        for (const cible of atteintes) {
          if (rpgEstProtegee(cible, sourceElement)
            || rpgEstProtegeeDesSorts(cible, sourceElement, sourceType)
            || paradeZoneBloque(duel, cible, sourceType, adv, cote, sourceElement)) continue;
          touchees.push({ camp: adv, entiteId: cible.id });
          if (!tenterEsquive(duel, cible, sourceType)) etourdirEntite(duel, adv, cible);
        }
        // Une cible étourdie ne peut plus répondre ; une Contre-attaque qui
        // a esquivé conserve sa riposte, après toute la vague.
        ripostesDeZone(duel, cote, sauf, sourceType, touchees);
        return;
      }
      const cible = duel[campCible].creatures.find(e => e.id === cibleId);
      // Protection, parade et esquive sont déjà résolues par le chemin ciblé.
      if (!cible || rpgEstProtegee(cible, sourceElement)
        || rpgEstProtegeeDesSorts(cible, sourceElement, sourceType)) return;
      etourdirEntite(duel, campCible, cible);
      return;
    }
    case 'gel': {
      // Le gel **sans blessure** fige les créatures adverses — ni attaque ni
      // blocage jusqu'à la fin de leur prochain tour. La protection contre la
      // couleur de la source fait écran au gel exactement comme elle ferait
      // écran aux dégâts. Le Géant des banquises y ajoute `degats` : son
      // souffle mord d'abord (1 dégât à chaque cible), et seules les
      // survivantes sont gelées — les mortes ne rejoignent pas la liste.
      const zoneGel = effet.cible === 'toutes-creatures';
      const cibles = zoneGel
        ? duel[adv].creatures.filter((entite) => (!effet.exclutSites || !estSite(entite)) && dansVoie(entite) && dansLaZone(adv, entite)
          && !rpgEstProtegee(entite, sourceElement)
          && !rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)
          && !paradeZoneBloque(duel, entite, sourceType, adv, cote, sourceElement))
        : duel[campCible].creatures.filter((entite) => entite.id === cibleId
          && (!Number.isFinite(effet.coutMax) || rpgCoutEntite(entite) <= effet.coutMax)
          && !rpgEstProtegee(entite, sourceElement)
          && !rpgEstProtegeeDesSorts(entite, sourceElement, sourceType));
      const aGeler = [];
      // Les atteintes de la vague de gel (esquive comprise) : chacune peut
      // réveiller une Contre-attaque même si sa porteuse est détruite.
      const touchees = [];
      for (const cible of cibles) {
        if (duel.moba?.winner) break;
        const dernierEtat = { ...cible };
        if (zoneGel && !(effet.degats > 0) && tenterEsquive(duel, cible, sourceType)) {
          touchees.push(cible);
          continue;
        }
        if (Number.isFinite(effet.degats) && effet.degats > 0) {
          const blessure = rpgBlesserCreature(duel, adv, cible.id, effet.degats,
            sourceElement, null, sourceType, sourceCarteId, null, cote);
          if (blessure.protegee || blessure.bouclierLumiere) continue;
          if (blessure.esquive || !duel[adv].creatures.some((entite) => entite.id === cible.id)) {
            touchees.push(dernierEtat);
            continue;
          }
        }
        // La cible a pu mourir sous la morsure du souffle : on ne gèle que
        // ce qui tient encore debout.
        if (duel[adv].creatures.some((entite) => entite.id === cible.id)) {
          aGeler.push(cible);
          touchees.push(cible);
        }
      }
      if (duel.moba?.winner) return;
      for (const cible of aGeler) gelerEntite(duel, cible, { cote, id: options?.projectileSource?.id });
      // Le gel de zone réveille les Contre-attaques des créatures atteintes,
      // y compris celles qui sont tombées sous les dégâts. Le gel ciblé passe par `riposterSurEffet`.
      if (zoneGel) {
        ripostesDeZone(duel, cote, sauf ?? options?.projectileSource?.id, sourceType,
          touchees.map((entite) => ({ camp: adv, entiteId: entite.id, dernierEtat: entite })));
      }
      return;
    }
    case 'recyclage': {
      // Cimetière → main : le Faussoyeur renvoie les créatures et le
      // Scribe n'importe quelle carte de la
      // Liste (`cible` : 'magie-cimetiere' | 'creature-cimetiere' |
      // 'carte-cimetiere'). La DERNIÈRE entrée qui convient part en main —
      // la dépouille la plus fraîche. La source qui vient de mourir ne se
      // renvoie jamais elle-même : la Liste survit à ceux qui la tiennent,
      // pas à eux-mêmes.
      const camp = duel[cote];
      if (effet.renfortUneFois) {
        if (renfortDejaJoue(camp, sourceCarteId)) return;
        marquerRenfort(camp, sourceCarteId);
      }
      const convient = {
        'magie-cimetiere': (id) => {
          const carte = magieById(id);
          return Boolean(carte) && (!effet.exclureArmes || !carteEstArme(carte));
        },
        'creature-cimetiere': (id) => {
          const carteAuCimetiere = duelCardById(id);
          return Boolean(carteAuCimetiere) && !magieById(id) && !armeById(id)
            && !['terrain', 'site'].includes(carteAuCimetiere.kind)
            && (!effet.elements || effet.elements.some(element => cardColors(carteAuCimetiere).includes(element)))
            && (!Number.isFinite(effet.coutMax) || (Number.isFinite(carteAuCimetiere.cost) && carteAuCimetiere.cost <= effet.coutMax));
        },
        'carte-cimetiere': (id) => {
          if (!cardById(id)) return false;
          if (!effet.types?.length) return true;
          return (effet.types.includes('arme') && (Boolean(armeById(id)) || magieById(id)?.effet?.type === 'arme'))
            || (effet.types.includes('magie') && Boolean(magieById(id)));
        },
      }[effet.cible ?? 'carte-cimetiere'] ?? ((id) => Boolean(cardById(id)));
      // À l'arrivée le Convoi est sur le terrain : une autre copie au
      // cimetière reste admissible. L'exclusion ne vise que la source morte.
      const fin = !effet.renfortUneFois && sourceCarteId && camp.cimetiere[camp.cimetiere.length - 1] === sourceCarteId
        ? camp.cimetiere.length - 1
        : camp.cimetiere.length;
      let index = -1;
      for (let i = fin - 1; i >= 0; i -= 1) {
        if (convient(camp.cimetiere[i])) { index = i; break; }
      }
      const source = sauf ? duel[cote].creatures.find((entite) => entite.id === sauf) : null;
      const nomSource = source?.name ?? duelCardById(sourceCarteId)?.name ?? 'La capacité';
      if (index < 0) {
        duel.log.push(`${nomSource} : rien à renvoyer du cimetière.`);
        return;
      }
      const [carteRenvoyee] = retirerCarteCimetiere(camp, index);
      ajouterCarteEnMainOuReserve(duel[cote], carteRenvoyee);
      if (!estCarteAscension(carteRenvoyee)) noterSortieCimetiere(duel, cote, carteRenvoyee, 'main');
      duel.log.push(`${nomSource} renvoie ${cardById(carteRenvoyee)?.name ?? carteRenvoyee} du cimetière ${estCarteAscension(carteRenvoyee) ? 'à la réserve d’Ascension' : 'en main'}.`);
      return;
    }
    case 'choix-zone': {
      // Sans cible, l'arrivée se dissipe sans ouvrir de dialogue vide.
      if (!candidatsChoixZone(duel[cote], effet).length) {
        duel.log.push(`${cardById(sourceCarteId)?.name ?? 'La capacité'} : aucune créature admissible.`);
        return;
      }
      preparerRenfortChoisi(duel, cote, sourceCarteId);
      return;
    }
    case 'renfort-choisi': {
      const source = cardById(sourceCarteId);
      if (source?.kind === 'creature' && sourceCarteId === 'gardienne-des-sables-ensevelis') {
        if (renfortDejaJoue(duel[cote], sourceCarteId)) return;
        marquerRenfort(duel[cote], sourceCarteId);
      }
      preparerRenfortChoisi(duel, cote, sourceCarteId, options?.activationAssociee ? 'activation' : 'arrivee', null,
        duel.moba ? duel[cote].creatures.find(e => e.id === sauf)?.mobaLane ?? options?.mobaLane ?? null : null, effet);
      return;
    }
    case 'renfort-ascension': {
      appliquerRenfortAscension(duel, cote, effet, sourceCarteId, sauf, options);
      return;
    }
    case 'reanimation': {
      const candidats = candidatsReanimation(duel, cote, effet);
      if (effet.mortesCeTour) effet = { ...effet, mortsEligibles: (duel[cote].mortsCeTour ?? [])
        .filter(m => candidats.some(c => c.index === m.index)).map(m => m.entiteId),
        ...(effet.toutes ? { nombre: candidats.length } : {}) };
      // Les humains choisissent la carte après la résolution de l'effet ;
      // l'IA utilise la même liste et résout son choix automatiquement.
      if (!candidatsReanimation(duel, cote, effet).length) {
        duel.log.push(`${cardById(sourceCarteId)?.name ?? 'Le site'} : aucune créature admissible dans le cimetière.`);
        return;
      }
      preparerRenfortChoisi(duel, cote, sourceCarteId, options?.activationAssociee ? 'activation'
        : (sourceType === 'capacite' && cardById(sourceCarteId)?.kind === 'site' ? 'site' : 'arrivee'), options?.reanimationMoba ?? null,
        duel.moba ? duel[cote].creatures.find(e => e.id === sauf)?.mobaLane ?? options?.mobaLane ?? null : null, effet);
      return;
    }
    case 'heures': {
      // Le Guetteur du beffroi : un compte à rebours d'Heures posé sur lui.
      // `resoudreHeures` le décompte au début de chaque tour du contrôleur et
      // résout `effetFinal` à la sonnerie (le dernier compteur retiré).
      const entite = duel[cote].creatures.find((candidate) => candidate.id === sauf);
      if (!entite) return;
      const compteurs = Math.max(1, Math.floor(Number(effet.compteurs) || 2));
      entite.heures = { restants: compteurs, effet: effet.effetFinal ?? null };
      duel.log.push(`${entite.name} commence à compter : ${compteurs} heures.`);
      return;
    }
    case 'silence': {
      const cible = duel[campCible]?.creatures.find((entite) => entite.id === cibleId);
      if (!cible || estSite(cible) || cible.silence || rpgEstProtegee(cible, sourceElement)
        || rpgEstProtegeeDesSorts(cible, sourceElement, sourceType)) return;
      const coteCible = duel.joueur.creatures.includes(cible) ? 'joueur' : 'sorcier';
      appliquerSilenceCreature(duel, coteCible, cible);
      duel.log.push(`${cible.name} est réduite au Silence jusqu’à ce qu’elle quitte le jeu. Ses capacités et les bonus des effets sont neutralisés ; son équipement reste actif.`);
      return;
    }
    case 'debuff': {
      // Le venin de la Vipère de verre : une créature adverse ciblée perd du
      // pouvoir (`atk`/`def` négatifs) et peut être empêchée d'attaquer
      // (`empecheAttaque`) ou de bloquer (`empecheBlocage`) jusqu'à la fin de
      // son prochain tour. La langue de l'Eau : elle ronge, elle ne brûle pas
      // (`minimum` empêche de tuer par la statistique seule — l'Embuscade).
      const entite = duel[campCible].creatures.find((candidate) => candidate.id === cibleId);
      if (!entite || rpgEstProtegee(entite, sourceElement)) return;
      if (rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) return;
      const silenciee = Boolean(entite.silence);
      const malusMaintenuSousSilence = silenciee && !duel.moba;
      const deltaAttaque = Number(effet.atk) || 0;
      const deltaDefense = Number(effet.def) || 0;
      // Dans le duel classique, le Silence écarte les bonus mais pas les
      // malus. Le MOBA conserve son comportement antérieur inchangé.
      const bonusAttaque = silenciee
        ? (malusMaintenuSousSilence ? Math.min(0, deltaAttaque) : 0) : deltaAttaque;
      const bonusDefense = silenciee
        ? (malusMaintenuSousSilence ? Math.min(0, deltaDefense) : 0) : deltaDefense;
      const effetNegatif = malusMaintenuSousSilence
        ? bonusAttaque < 0 || bonusDefense < 0
        : deltaAttaque < 0 || deltaDefense < 0;
      if (effetNegatif || effet.empecheAttaque || effet.empecheBlocage) journaliserEffetNefaste(duel, campCible, entite);
      const plancher = Number.isFinite(effet.minimum) ? effet.minimum : 0;
      const attaqueAvantDebuff = entite.atk;
      const pvMaxAvantDebuff = entite.pvMax ?? entite.def;
      const defAvantDebuff = entite.def;
      const pvAvantDebuff = entite.pv;
      if (!silenciee || malusMaintenuSousSilence) {
        entite.atk = Math.max(plancher, entite.atk + bonusAttaque);
        entite.pvMax = Math.max(plancher, pvMaxAvantDebuff + bonusDefense);
        entite.def = Math.max(plancher, entite.def + bonusDefense);
        entite.pv = Math.max(plancher, entite.pv + bonusDefense);
      }
      const variationAttaque = entite.atk - attaqueAvantDebuff;
      const variationPvMax = entite.pvMax - pvMaxAvantDebuff;
      const variationDef = entite.def - defAvantDebuff;
      const variationPv = entite.pv - pvAvantDebuff;
      const changementStats = variationAttaque || variationPvMax || variationDef || variationPv;
      const suiviStatistiques = malusMaintenuSousSilence
        ? { def: variationPvMax, defDelta: variationDef, pvDelta: variationPv }
        : { def: bonusDefense };
      const duree = dureeJusquAuProchainTour(duel, entite);
      if (Number(effet.tours) > 0 && (!silenciee || changementStats)) {
        if (effet.empecheAttaque || effet.empecheBlocage || effet.jusquaFinTourAdverse) {
          // Le malus dure jusqu'à la fin du prochain tour de la victime ; ses
          // écarts réels sont suivis pour la créature silencée et la DEF au plancher.
          entite.venin = { atk: variationAttaque, ...suiviStatistiques, toursRestants: duree };
        } else {
          const carnet = (duel[adv].bonusTemporaires ??= []);
          carnet.push({ entiteId: entite.id, atk: variationAttaque, ...suiviStatistiques, tour: duel.tour });
        }
      }
      if (effet.empecheAttaque) {
        entite.empecheAttaqueToursRestants = Math.max(entite.empecheAttaqueToursRestants, duree);
        duel.log.push(`${entite.name} ne pourra pas attaquer avant la fin de son prochain tour.`);
      }
      if (effet.empecheBlocage) {
        entite.empecheBlocageToursRestants = Math.max(entite.empecheBlocageToursRestants, duree);
        duel.log.push(`${entite.name} ne pourra pas bloquer avant la fin de son prochain tour.`);
      }
      // Le venin qui ronge jusqu'à l'os tue sa victime (la Lame de mer ronge
      // les 1/1) — la mort est attribuée à la couleur de la source. La Lame
      // de mer porte `exilEnMourant` : sa victime ne rejoint jamais le
      // cimetière, elle est exilée à la place, sans déclencher sa mort.
      if (!(entite.pv > 0) && plancher <= 0) {
        if (effet.exilEnMourant) {
          exilerEntite(duel, adv, entite, sourceCarteId);
        } else {
          enterrer(duel, adv, entite, sourceElement ? [sourceElement] : []);
        }
      }
      return;
    }
    case 'empeche-blocage': {
      // La lune dévorée de Bakunawa : la créature adverse ciblée reste sur la
      // table, mais la défense s'éteint — elle ne peut pas bloquer jusqu'à la
      // fin de son prochain tour.
      const entite = duel[campCible].creatures.find((candidate) => candidate.id === cibleId);
      if (!entite || rpgEstProtegee(entite, sourceElement)
        || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) return;
      entite.empecheBlocageToursRestants = Math.max(
        entite.empecheBlocageToursRestants,
        dureeJusquAuProchainTour(duel, entite),
      );
      duel.log.push(`${entite.name} ne pourra pas bloquer avant la fin de son prochain tour.`);
      return;
    }
    case 'donne': {
      // Le Faiseur de passage : un mot-clé prêté à une créature alliée pour
      // le tour (`donne: { infiltration: true }` — le passage est ouvert).
      const cibleEquipe = effet.cible === 'toutes-alliees';
      const ciblesDonne = cibleEquipe
        ? duel[cote].creatures.slice()
        : [duel[cote].creatures.find((candidate) => candidate.id === cibleId)].filter(Boolean);
      if (!ciblesDonne.length) return;
      for (const entite of ciblesDonne) {
        if (entite.silence || rpgEstProtegee(entite, sourceElement)
          || rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) continue;
        if (effet.donne?.rapidite) entite.rapiditeAccordee = true;
        if (effet.donne?.infiltration) {
          entite.infiltration = true;
          entite.infiltrationTour = true;
          duel.log.push(`${entite.name} gagne Infiltration jusqu’à la fin du tour.`);
        }
      }
      return;
    }
    case 'prochaine-arrivee-abordage': {
      // La Lettre de marque n'arme que la **prochaine** créature jouée : elle
      // accoste avec Abordage (même barème que l'imprimé, coût − 1). Le sceau
      // est consommé par cette pose et meurt de toute façon avec le tour
      // (`rpgFinDeTour`). La Lettre enchaîne sur une pioche (`pioche: 1`).
      duel[cote].prochaineArriveeAbordage = true;
      // Le sceau du Chasseur porte le seuil au coût plein ; une lettre
      // ordinaire repose la règle imprimée (coût − 1) si elle est jouée après.
      duel[cote].prochaineArriveeAbordageSeuilPlein = Boolean(effet.seuilPlein);
      duel.log.push(`La prochaine créature jouée ce tour a Abordage${effet.seuilPlein ? ' au seuil de son coût plein' : ''}.`);
      for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      return;
    }
    case 'arrivees-abordage': {
      // La Lettre de marque : la Chancellerie arme les arrivées — jusqu'à la
      // fin du tour, chaque créature que le camp pose accoste en prenant (le
      // seuil suit le barème de l'imprimé : coût de l'arrivante − 1, voir
      // `seuilAbordage`). Les créatures déjà en jeu ne gagnent rien : le
      // sceau ne se gratte pas après coup, et la cale déjà prise reste
      // pleine (doc 18 §12.10).
      duel[cote].abordageDesArrivees = true;
      duel.log.push('Jusqu’à la fin du tour, les créatures qui arrivent en jeu ont Abordage.');
      return;
    }
    case 'destruction-arme': {
      // Brise-lame : l'arme équipée tombe au cimetière de son porteur, ses
      // bonus et ses mots-clés repartent ; la créature, elle, reste en jeu.
      const porteur = duel[campCible].creatures.find((entite) => entite.id === cibleId);
      if (!porteur || porteur.id === sauf) return;
      if (rpgEstProtegee(porteur, sourceElement)
        || rpgEstProtegeeDesSorts(porteur, sourceElement, sourceType)) return;
      const armes = armesPortees(porteur);
      if (!armes.length) return;
      if (porteur.arme) retirerArme(duel, campCible, porteur);
      const armesSorts = porteur.armes ?? [];
      if (armesSorts.length) {
        let atk = 0;
        let def = 0;
        let coupRapide = false;
        for (const id of armesSorts) {
          const carteArme = ancienneArmeAttachee(id);
          if (carteArme?.effet?.type !== 'arme') continue;
          atk += Number(carteArme.effet.atk) || 0;
          def += Number(carteArme.effet.def) || 0;
          coupRapide = coupRapide || Boolean(carteArme.effet.coupRapide);
          // La part de Lien de cette arme-sort part avec elle : le registre
          // du porteur ne garde pas un supplément sans arme qui le porte.
          const lienPart = porteur.lienArmesBonus?.[id];
          if (lienPart) {
            atk += lienPart.atk ?? 0;
            def += lienPart.def ?? 0;
            delete porteur.lienArmesBonus[id];
          }
        }
        porteur.armes = [];
        porteur.durabilitesArmes = [];
        const armureMagiqueRestante = (porteur.armuresMagiques ?? []).reduce((total, armure) => total + (Number(armure.restant) || 0), 0);
        porteur.armuresMagiques = [];
        recalculerVolDeVie(porteur);
        // Toutes les arme-sorts viennent de tomber : le critique et l'Esquive
        // reviennent à la seule fiche imprimée (ou disparaissent).
        recalculerCoupCritique(porteur);
        recalculerEsquive(porteur);
        porteur.atk = Math.max(0, porteur.atk - atk);
        porteur.pvMax = Math.max(1, (porteur.pvMax ?? porteur.def) - def);
        porteur.def = Math.max(1, porteur.def - armureMagiqueRestante - Math.min(0, def));
        porteur.pv = Math.max(1, Math.min(porteur.pv - armureMagiqueRestante - Math.min(0, def), porteur.pvMax));
        porteur.def = Math.min(porteur.def, porteur.pv);
        if (coupRapide) {
          porteur.coupRapide = Boolean(ficheCapacitesEntite(porteur)?.coupRapide)
            || Boolean(armeCarteDe(porteur)?.donne?.coupRapide)
            || (porteur.coupRapideTemporaire ?? 0) > 0;
        }
        duel[campCible].cimetiere.push(...armesSorts);
      }
      // Le signal décrit un bris réellement résolu, jamais un remplacement
      // d’équipement ni une activation bloquée par une protection.
      journaliserAnimationCombat(duel, { type: 'arme-brisee', cote: campCible,
        entiteId: porteur.id, armes: [...armes] });
      const source = cardById(sourceCarteId)?.name ?? 'Le sort';
      duel.log.push(`${source} brise ${armes.map((id) => cardById(id)?.name ?? id).join(', ')} : ${porteur.name} perd son équipement.`);
      // L'impact suit la perte des bonus d'équipement et ne se produit
      // que si une arme était encore attachée lors de la résolution.
      if (Number(effet.degatsPorteur) > 0) {
        rpgBlesserCreature(duel, campCible, porteur.id, effet.degatsPorteur, sourceElement, null, sourceType, sourceCarteId, null, cote);
      }
      for (let i = 0; i < (effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      return;
    }
    case 'destruction-navire': {
      // Le Kraken coule un navire : la cible désignée doit porter le type
      // imprimé « Navire » (la validation de pose et `arriveeCiblePortee`
      // garantissent la cible, on revérifie ici comme pour l'exil).
      const victime = duel[campCible].creatures.find((entite) => entite.id === cibleId);
      if (!victime || victime.id === sauf) return;
      const fiche = ficheCapacitesEntite(victime);
      if (!cardHasPrintedType(fiche, 'Navire')) return;
      if (rpgEstProtegee(victime, sourceElement)
        || rpgEstProtegeeDesSorts(victime, sourceElement, sourceType)) return;
      const nom = victime.name;
      enterrer(duel, campCible, victime, sourceElement ? [sourceElement] : []);
      duel.log.push(`${cardById(sourceCarteId)?.name ?? 'Le Kraken'} coule ${nom}.`);
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      return;
    }
    case 'recherche-deck-categories': {
      const camp = duel[cote];
      const index = camp.deck.findIndex(id => carteAdmissibleRechercheDeck(id, effet));
      const source = cardById(sourceCarteId)?.name ?? 'La capacité';
      if (duel.moba && ['tiziri-du-djurdjura', 'dune-marchante'].includes(sourceCarteId) && index >= 0) {
        duel.mobaRechercheEnAttente = { cote, sourceCarteId };
        return;
      }
      if (!duel.moba && ['dune-marchante', 'tiziri-du-djurdjura'].includes(sourceCarteId) && index >= 0) {
        preparerRenfortChoisi(duel, cote, sourceCarteId);
        return;
      }
      if (index < 0) {
        duel.log.push(effet.effetCreature ? `${source} ne trouve aucune créature avec un effet admissible dans le deck.` : `${source} ne trouve aucune carte admissible dans le deck.`);
      } else {
        const [id] = camp.deck.splice(index, 1);
        camp.main.push(id);
        presenter(duel, { type: 'recherche', cote, carteId: id });
        duel.log.push(`${source} trouve ${cardById(id)?.name ?? id} dans le deck et l’ajoute à la main.`);
      }
      return;
    }
    case 'recherche-deck': {
      // Le Pilote de la Carreira va chercher une carte du type imprimé demandé
      // (un Navire) dans le deck et la met en main. Le tiraire est sans choix
      // ni révélation, comme la pioche de type de la Valkyrie au corbeau ;
      // sans candidat, l'effet se dissipe sans toucher au paquet.
      const type = effet.typeCarte === 'arme' ? 'Arme' : (effet.typeImprime ?? 'Navire');
      if (duel.moba && sourceCarteId === 'pilote-de-la-carreira'
        && duel[cote].deck.some((id) => cardHasPrintedType(id, type))) {
        duel.mobaRechercheEnAttente = { cote, sourceCarteId };
        return;
      }
      const piochee = piocherCarteDeType(duel, cote, type, effet.typeCarte, 'recherche');
      const source = cardById(sourceCarteId)?.name ?? 'La capacité';
      duel.log.push(piochee
        ? `${source} trouve une carte de type ${type} dans le deck : elle rejoint la main.`
        : `${source} ne trouve aucune carte de type ${type} dans le deck.`);
      return;
    }
    case 'mue-mondiale': {
      // La mue du Serpent du monde : les DEUX camps vident leur main au
      // cimetière, sans choix ni fenêtre (toutes les cartes partent), puis
      // chacun pioche le même nombre de cartes neuves.
      const nombre = Math.max(0, Math.floor(Number(effet.pioche) || 0));
      for (const campCible of [cote, adv]) {
        const camp = duel[campCible];
        const defaussees = camp.main.splice(0, camp.main.length);
        camp.cimetiere.push(...defaussees);
        for (const carteId of defaussees) presenter(duel, { type: 'defausse', cote: campCible, carteId });
        if (defaussees.length) {
          duel.log.push(`${campCible === 'joueur' ? 'Vous défaussez' : 'Le sorcier défausse'} ${defaussees.length} carte${defaussees.length > 1 ? 's' : ''} de sa main.`);
        }
      }
      for (let i = 0; i < nombre; i += 1) {
        rpgPiocher(duel, cote);
        rpgPiocher(duel, adv);
      }
      duel.log.push(`Chaque joueur pioche ${nombre} cartes.`);
      return;
    }
    default:
  }
}

/**
 * L'entrée unique des effets du duel. Elle applique l'effet, puis laisse la
 * Contre-attaque répondre : un effet qui **désigne** une créature adverse
 * passe par `riposterSurEffet` (une capacité se paie sur la créature qui la
 * porte, un sort sur le sorcier qui l'a lancé), et une **zone** réveille
 * chaque créature adverse atteinte par la vague via `ripostesDeZone`, au fil
 * de sa résolution dans `appliquerEffet`. Un effet esquivé par la cible
 * déclenche la riposte comme un effet encaissé — l'Esquive ne rend pas le
 * coup moins vif.
 */
function appliquer(duel, cote, effet, cibleId, sauf = null, sourceElement = null, sourceType = null, sourceCarteId = null, cibleCamp = null, options = null) {
  const precedente = sourceOrParDuel.get(duel);
  sourceOrParDuel.set(duel, cote);
  try { return appliquerAvecSource(duel, cote, effet, cibleId, sauf, sourceElement, sourceType, sourceCarteId, cibleCamp, options); }
  finally { if (precedente) sourceOrParDuel.set(duel, precedente); else sourceOrParDuel.delete(duel); }
}
function appliquerAvecSource(duel, cote, effet, cibleId, sauf = null, sourceElement = null, sourceType = null, sourceCarteId = null, cibleCamp = null, options = null) {
  const cibleAvant = duel[autre(cote)]?.creatures.find((entite) => entite.id === cibleId);
  const dernierEtat = cibleAvant ? { ...cibleAvant } : null;
  const paradeCapacite = estCapacite(sourceType) && (!cibleCamp || cibleCamp !== cote)
    && (rpgBouclierEstActif(cibleAvant) || (sourceType === 'effet-creature' && bouclierColoreCorrespond(cibleAvant, sourceElement))) && (effet?.cible === 'creature' || ['debuff', 'empeche-blocage', 'blocage-force'].includes(effet?.type));
  const cibleProtegee = cibleAvant && (rpgEstProtegee(cibleAvant, sourceElement)
    || rpgEstProtegeeDesSorts(cibleAvant, sourceElement, sourceType)
    || (sourceType === 'effet-creature' && effet?.type === 'degats' && cibleAvant.bouclierLumiere));
  const destructionsAvant = rpgNombreDestructions(duel);
  // Un effet confié à l'attente de Boualem n'a rien frappé : pas de riposte
  // tant que son contrôleur n'a pas désigné la nouvelle cible.
  const resolution = appliquerEffet(duel, cote, effet, cibleId, sauf, sourceElement, sourceType, sourceCarteId, cibleCamp, options);
  if (duel.moba?.winner || resolution === 'differe' || resolution === 'bloque' || paradeCapacite) return;
  // Une créature du camp du lanceur, frappée par ricochet, ne riposte pas
  // contre son propre camp.
  if ((cibleCamp && cibleCamp !== autre(cote)) || cibleProtegee) return;
  const detruite = rpgDestructionsDepuis(duel, destructionsAvant).some((evenement) => evenement.entityId === cibleId);
  riposterSurEffet(duel, cote, effet, cibleId, options?.activationSourceId ?? sauf ?? options?.projectileSource?.id, sourceType, detruite ? dernierEtat : null);
}

/** Une arme attachée quitte le jeu avec son porteur, sans revenir en main. */
function detacherArmes(duel, cote, entite) {
  const armes = entite.armes ?? [];
  duel[cote].cimetiere.push(...armes);
  entite.armes = [];
  entite.durabilitesArmes = [];
  if (armes.length) duel.log.push(`Les armes de ${entite.name} rejoignent le cimetière.`);
}

/**
 * Renvoi en main (« bounce ») : la créature quitte la table **sans mourir** —
 * elle retourne dans la main de son propriétaire. Elle n'entre donc pas au
 * cimetière, ne déclenche aucune capacité de destruction, et perd tout ce
 * qu'elle avait gagné sur la table (blessures soignées, boucliers, Furie,
 * compteurs) : la rejouer coûtera de nouveau son mana. La protection contre la
 * couleur du sort arrête le renvoi, comme elle arrête les dégâts.
 */
function renvoyerEnMain(duel, cote, entite, sourceElement = null, sourceType = null) {
  const camp = duel[cote];
  const presente = camp.creatures.find((e) => e.id === entite.id);
  // Structures et Sites légendaires ne sont pas des créatures, même éveillés.
  if (!presente || estSite(presente)) return false;
  if (rpgEstProtegee(presente, sourceElement) || rpgEstProtegeeDesSorts(presente, sourceElement, sourceType)) {
    duel.log.push(`${presente.name} échappe au renvoi : protégée.`);
    return false;
  }
  camp.creatures = camp.creatures.filter((e) => e.id !== presente.id);
  detacherArmes(duel, cote, presente);
  // Une arme, elle, ne suit pas son porteur en main : elle tombe au cimetière.
  armeAuCimetiere(duel, cote, presente);
  // Le capteur renvoyé en main rend sa cale : le prisonnier repart lui aussi
  // en main, du côté de son propriétaire — deux cartes en main pour le prix
  // d'un renvoi, c'est le risque du corsaire.
  ouvrirCale(duel, cote, presente);
  // Une créature-jeton n'a pas de carte à renvoyer : elle **cesse d'exister**,
  // comme un jeton de table qui quitte le champ de bataille. Sans cette règle,
  // un chien de sable de Tarek deviendrait une carte gratuite et rejouable.
  if (presente.jeton) {
    duel.log.push(`${presente.name} quitte la table : un jeton cesse d’exister.`);
    rafraichirAuras(duel);
    return true;
  }
  renvoyerCarteAvecRemboursement(duel, cote, presente.carteId);
  journaliserRenvoiEnMain(duel, cote, presente);
  duel.log.push(`${presente.name} retourne ${estCarteAscension(presente.carteId) ? 'dans sa réserve d’Ascension' : 'dans la main de son propriétaire'}.`);
  rafraichirAuras(duel);
  return true;
}

/** La Sphère se déclenche avant les blessures d'un combat de créatures.
 * Un jet réussi reste une capacité hostile : un bouclier peut l'intercepter,
 * et une protection limitée aux sorts ne l'arrête pas. */
function tenterRenvoiSphere(duel, cote, porteur, coteCible, cible) {
  const carte = armeCarteDe(porteur);
  if (estEtourdie(porteur) || carte?.porteurAvantDegats?.type !== 'retour-main' || !cible
    || !duel[cote]?.creatures.some((entite) => entite.id === porteur.id)
    || !duel[coteCible]?.creatures.some((entite) => entite.id === cible.id)) return false;
  const chance = Math.max(0, Number(carte.porteurAvantDegats.chance) || 0);
  if ((hasardParDuel.get(duel) ?? Math.random)() >= chance) return false;
  const couleurs = cardColors(carte);
  if (rpgEstProtegee(cible, couleurs) || paradeZoneBloque(duel, cible, 'capacite', coteCible, cote, couleurs)) return false;
  if (!renvoyerEnMain(duel, coteCible, cible, couleurs, 'capacite')) return false;
  if (duel.moba) mobaRetirer(duel.moba, coteCible, cible.id);
  duel.log.push(`${porteur.name} fait tournoyer ${carte.name} : ${cible.name} quitte le combat avant les dégâts.`);
  return true;
}

/** Primitive de sacrifice pour les effets de jeu. La pose depuis la main
 * ne passe pas ici : son prix est validé par rpgJouerCreature. */
export function rpgSacrifierCreature(duel, cote, entiteId) {
  if (duel?.modeMana !== RPG_MODE_MANA_ESSAI) return { ok: false, raison: 'mode' };
  const camp = duel?.[cote];
  const entite = camp?.creatures.find((candidate) => candidate.id === entiteId);
  if (!entite) return { ok: false, raison: 'absente' };
  if (estSite(entite)) return { ok: false, raison: 'indestructible' };
  if (entite.attaquee) return { ok: false, raison: 'sacrifice-engage' };
  duel.log.push(`${cote === 'joueur' ? 'Vous sacrifiez' : 'Le sorcier sacrifie'} ${entite.name} pour libérer un emplacement.`);
  if (duel.moba) mobaRetirer(duel.moba, cote, entite.id);
  sacrifierCreature(duel, cote, entite);
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, entite, carteId: entite.carteId };
}

/** Le camp agit librement : son tour, une phase principale, rien en suspens. */
const actionLibre = (duel, cote) => Boolean(duel?.[cote]) && duel.tour === cote && ['principale', 'principale2'].includes(duel.phase)
  && !(duel.fin?.gagnant || duel.fin?.nul || duel.moba?.winner
    || duel.fenetreReponse || duel.finDeTour || duel.combatDeclare || duel.arriveeEnAttente || duel.effetCreatureEnAttente
    || duel.mobaCreatureEnAttente || duel.mobaSortEnAttente || duel.boualemEnAttente
    || duel.destructionsEnAttente?.length || duel.defausseEnAttente || duel.renfortChoixEnAttente
    || duel.siteEnAttente || duel.mobaRechercheEnAttente || duel.transitionRetours || duel.activationFlashEnAttente
    || duel.annonce || duel.moba?.centerChoice || duel[cote].manaChoixEnAttente);

/** Pourquoi l'étal ne peut pas être renouvelé maintenant ; null s'il le peut.
 * Une vue PvP masque le paquet et n'en garde que le compte. */
export function rpgRefusRenouvelerEtal(duel, cote = 'joueur') {
  if (!etalActif(duel) || !duel[cote]) return 'sans-etal';
  if ((duel.modeMana === RPG_MODE_MANA_ESSAI && !duel.manaEssaiDemarre) || !actionLibre(duel, cote)) return 'moment-invalide';
  const camp = duel[cote];
  if (camp.etalRenouvele) return 'etal-renouvele';
  if (!(camp.deck?.length || camp.deckCount)) return 'paquet-vide';
  if (rpgEtalEpuise(camp)) return 'etal-epuise';
  if ((camp.or ?? 0) < RPG_ETAL_PRIX_RENOUVELLEMENT) return 'or';
  return null;
}

/** Toutes les cartes partent sous le paquet et l'étal se remplit, même s'il
 * était vide. Un étal agrandi par une pioche garde sa taille. */
function changerCartesEtal(duel, cote) {
  const camp = duel[cote];
  const sortantes = camp.main;
  camp.main = [];
  remplirEtal(duel, cote, Math.max(sortantes.length, rpgTailleEtal(duel, cote)), sortantes);
  return sortantes.length;
}

/** Renouvelle l'étal, une fois par tour. */
export function rpgRenouvelerEtal(duel, cote = 'joueur') {
  const refus = rpgRefusRenouvelerEtal(duel, cote);
  if (refus) return { ok: false, raison: refus };
  const camp = duel[cote];
  camp.or -= RPG_ETAL_PRIX_RENOUVELLEMENT;
  camp.etalRenouvele = true;
  const sortantes = changerCartesEtal(duel, cote);
  duel.log.push(`${cote === 'joueur' ? 'Vous renouvelez votre étal' : 'Le sorcier renouvelle son étal'} pour ${RPG_ETAL_PRIX_RENOUVELLEMENT} pièce d’or.`);
  return { ok: true, sortantes };
}

/** Pourquoi l'étal ne peut pas être amélioré maintenant ; null s'il le peut. */
export function rpgRefusAmeliorerEtal(duel, cote = 'joueur') {
  if (!etalActif(duel) || !duel[cote]) return 'sans-etal';
  if ((duel.modeMana === RPG_MODE_MANA_ESSAI && !duel.manaEssaiDemarre) || !actionLibre(duel, cote)) return 'moment-invalide';
  const camp = duel[cote];
  if (rpgNiveauEtal(camp) >= RPG_ETAL_NIVEAU_MAX) return 'niveau-max';
  if ((camp.or ?? 0) < RPG_ETAL_PRIX_AMELIORATION) return 'or';
  return null;
}

/** Améliore l'étal d'un niveau et change aussitôt ses cartes. Ce renouvellement
 * est compris dans le prix et n'use pas celui du tour. Paquet vide, les cartes
 * en vente restent. */
export function rpgAmeliorerEtal(duel, cote = 'joueur') {
  const refus = rpgRefusAmeliorerEtal(duel, cote);
  if (refus) return { ok: false, raison: refus };
  const camp = duel[cote];
  camp.or -= RPG_ETAL_PRIX_AMELIORATION;
  camp.etalNiveau = rpgNiveauEtal(camp) + 1;
  if (camp.deck.length) changerCartesEtal(duel, cote);
  duel.log.push(`${cote === 'joueur' ? 'Vous améliorez votre étal' : 'Le sorcier améliore son étal'} pour ${RPG_ETAL_PRIX_AMELIORATION} pièces d’or : cartes de coût 1 à ${RPG_ETAL_NIVEAUX[camp.etalNiveau - 1].coutMax}.`);
  return { ok: true, niveau: camp.etalNiveau };
}

/** L'IA peut améliorer son étal avant d'acheter les cartes moins chères : elle
 * le fait si le paquet offre des coûts supérieurs bientôt payables, sans laisser
 * une première créature achetable de côté ni sacrifier la défense ou le boss. */
export function rpgAmeliorerEtalIA(duel, cote = 'sorcier') {
  if (rpgRefusAmeliorerEtal(duel, cote)) return { ok: false, raison: 'indisponible' };
  const camp = duel[cote];
  // Étal vide et paquet trop cher pour le niveau : sans amélioration, plus rien n'arrive.
  if (!camp.main.length && rpgEtalEpuise(camp)) return rpgAmeliorerEtal(duel, cote);
  if (!rpgEtalSuivantUtile(camp)) return { ok: false, raison: 'inutile' };
  if (premiereCreatureAchetableDAbord(duel, cote)) return { ok: false, raison: 'creature' };
  const prix = RPG_ETAL_PRIX_AMELIORATION;
  // Deux tours de revenu doivent suffire à payer la première carte favorisée.
  if (camp.or - prix + 2 * rpgProchainRevenuOr(duel, cote) < RPG_ETAL_NIVEAUX[rpgNiveauEtal(camp)].favori) return { ok: false, raison: 'economie' };
  if (retardAttaque(duel, cote) > 0) return { ok: false, raison: 'defense' };
  if (!depensePermiseAvantBoss(duel, cote, prix)) return { ok: false, raison: 'boss' };
  return rpgAmeliorerEtal(duel, cote);
}

/** L'IA renouvelle quand elle n'a plus rien à jouer : tout de suite si deux
 * places au moins sont vides, car rien d'autre ne les remplit ; sinon
 * seulement s'il lui reste 2 or pour acheter et qu'aucune carte en vente ne
 * sera payable au tour suivant. */
export function rpgRenouvelerEtalIA(duel, cote = 'sorcier') {
  if (rpgRefusRenouvelerEtal(duel, cote)) return { ok: false, raison: 'indisponible' };
  if (rpgEpargneStructureIA(duel, cote)) return { ok: false, raison: 'economie' };
  if (!depensePermiseAvantBoss(duel, cote, RPG_ETAL_PRIX_RENOUVELLEMENT)) return { ok: false, raison: 'boss' };
  const camp = duel[cote];
  if (rpgPlacesLibresEtal(duel, cote) < 2) {
    if (camp.or - RPG_ETAL_PRIX_RENOUVELLEMENT < 2) return { ok: false, raison: 'inutile' };
    const prochainOr = camp.or + rpgProchainRevenuOr(duel, cote);
    if (camp.main.some((id) => coutOr(cardById(id)) <= prochainOr)) return { ok: false, raison: 'economie' };
  }
  return rpgRenouvelerEtal(duel, cote);
}

/** Pourquoi la Structure du camp ne peut pas monter de niveau maintenant ; null si elle le peut. */
export function rpgRefusAmeliorerStructure(duel, cote) {
  const camp = duel?.[cote];
  if (!structuresEvolutives(duel) || !camp?.structure) return 'structure-invalide';
  if (!duel.manaEssaiDemarre || !actionLibre(duel, cote)) return 'moment-invalide';
  const prix = rpgPrixAmelioration(camp.structure);
  if (prix == null) return 'niveau-max';
  if (camp.structureAmelioree) return 'structure-amelioree';
  if ((camp.or ?? 0) < prix) return 'or';
  return null;
}

/** Fait monter la Structure d'un niveau, une fois par tour. L'or en plus
 * arrive au prochain début de tour. */
export function rpgAmeliorerStructure(duel, cote) {
  const refus = rpgRefusAmeliorerStructure(duel, cote);
  if (refus) return { ok: false, raison: refus };
  const camp = duel[cote];
  const { structure } = camp;
  const prix = rpgPrixAmelioration(structure);
  camp.or -= prix;
  camp.structureAmelioree = true;
  structure.niveauStructure = rpgNiveauStructure(structure) + 1;
  rafraichirAuras(duel); // la faveur du niveau maximal commence dès l’amélioration
  const bonus = rpgBonusStructure(structure);
  if (bonus) duel.log.push(`Bonus continu — ${structure.name} : ${bonus.texte}`);
  duel.log.push(`${cote === 'joueur' ? 'Vous améliorez' : 'Le sorcier améliore'} ${structure.name} au niveau ${structure.niveauStructure} pour ${prix} pièces d’or.`);
  return { ok: true, niveau: structure.niveauStructure, prix };
}

/** Pourquoi cette créature ne peut pas monter de niveau maintenant ; null si
 * elle le peut. Le prix se paie en or : 1 pour le niveau 2, 2 pour le niveau 3. */
export function rpgRefusEvoluerCreature(duel, cote, entiteId) {
  const camp = duel?.[cote];
  if (!camp) return 'entite-inconnue';
  const entite = camp.creatures.find((candidate) => candidate.id === entiteId);
  if (!entite) return 'entite-inconnue';
  if (!actionLibre(duel, cote)) return 'moment-invalide';
  const fiche = ficheCapacitesEntite(entite);
  if (!fiche?.evolution?.niveaux?.length) return 'sans-evolution';
  if (entite.silence) return 'silence';
  if (!(entite.pv > 0)) return 'morte';
  const prix = rpgPrixEvolution(fiche, entite);
  if (prix == null) return 'niveau-max';
  if ((camp.or ?? 0) < prix) return 'or';
  return null;
}

/** Fait monter une créature d'un niveau contre 1 or (niveau 2) puis 2 or
 * (niveau 3). L'effet propre au niveau (jetons de Tarek, Bouclier du Rempart,
 * soin d'Aksil…) s'applique ici, au moment du paiement. */
export function rpgEvoluerCreature(duel, cote, entiteId) {
  const refus = rpgRefusEvoluerCreature(duel, cote, entiteId);
  if (refus) return { ok: false, raison: refus };
  const camp = duel[cote];
  const entite = camp.creatures.find((candidate) => candidate.id === entiteId);
  const prix = rpgPrixEvolution(ficheCapacitesEntite(entite), entite);
  camp.or -= prix;
  rpgAvancerEvolution(ficheCapacitesEntite(entite), entite);
  // Le soin complet du N3 (Aksil) : déclenché une seule fois, à la montée,
  // et comme tout soin il respecte la brûlure.
  if (rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.soinCompletEvolution && !entite.brulure) {
    const avant = entite.pv;
    entite.pv = Math.max(avant, plafondSoinCreature(entite, entite.pvMax));
    entite.def = Math.max(entite.def, entite.pv);
    journaliserSoin(duel, cote, entite.pv - avant, entite.id);
    synchroniserFurieEntite(duel, entite);
  }
  recalculerCoupCritique(entite);
  duel.log.push(`${entite.name} évolue au niveau ${entite.niveauEvolution} pour ${prix} pièce${prix > 1 ? 's' : ''} d’or.`);
  const effetEvolution = rpgFormeEvolution(ficheCapacitesEntite(entite), entite)?.effetEvolution;
  if (effetEvolution) {
    appliquer(duel, cote, effetEvolution, null, entite.id,
      cardColors(ficheCapacitesEntite(entite)), 'effet-creature', entite.carteId,
      null, effetEvolution.toutesVoies ? { toutesVoies: true } : null);
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, niveau: entite.niveauEvolution, prix };
}

/** L'IA fait monter ses créatures avant ses achats quand l'or le permet : la
 * plus avancée d'abord, sauf si la défense prime. */
export function rpgEvoluerCreatureIA(duel, cote = 'sorcier') {
  const camp = duel?.[cote];
  if (!camp) return { ok: false, raison: 'entite-inconnue' };
  const candidates = [...camp.creatures]
    .filter((entite) => rpgRefusEvoluerCreature(duel, cote, entite.id) === null)
    .filter((entite) => depensePermiseAvantBoss(duel, cote, rpgPrixEvolution(ficheCapacitesEntite(entite), entite)))
    .sort((a, b) => (rpgNiveauEvolution(ficheCapacitesEntite(b), b) - rpgNiveauEvolution(ficheCapacitesEntite(a), a))
      || ((b.atk + b.def) - (a.atk + a.def)));
  if (!candidates.length) return { ok: false, raison: 'aucune' };
  return rpgEvoluerCreature(duel, cote, candidates[0].id);
}

/** De combien l'attaque visible de l'adversaire dépasse celle du camp. */
function retardAttaque(duel, cote) {
  const force = (c) => duel[c].creatures.reduce((n, e) => n + (e.pv > 0 && !estSite(e) ? Math.max(0, e.atk ?? 0) : 0), 0);
  return force(autre(cote)) - force(cote);
}

/** Une créature payable passe avant les investissements quand le champ est
 * vide : l'IA ne doit pas financer une boutique en laissant une pose possible
 * de côté. */
function premiereCreatureAchetableDAbord(duel, cote) {
  const camp = duel?.[cote];
  return Boolean(camp)
    && !camp.creatures.some((e) => e.pv > 0 && !estSite(e))
    && camp.main.some((id) => cardById(id)?.kind === 'creature' && coutOr(cardById(id)) <= (camp.or ?? 0));
}

/** Dès le NIV.3, la première créature passe aussi avant les niveaux suivants
 * de la Structure : sans cette règle, l'IA investirait devant un champ vide. */
function premiereCreatureDAbord(duel, cote) {
  return rpgNiveauStructure(duel[cote].structure) >= 3 && premiereCreatureAchetableDAbord(duel, cote);
}

/** L'IA investit avant d'acheter, sauf si l'attaque adverse visible menace de
 * la tuer sous peu : elle garde alors son or pour se défendre. */
export function rpgAmeliorerStructureIA(duel, cote = 'sorcier') {
  const camp = duel?.[cote];
  const refus = rpgRefusAmeliorerStructure(duel, cote);
  if (refus) return { ok: false, raison: refus };
  if (!depensePermiseAvantBoss(duel, cote, rpgPrixAmelioration(camp.structure))) return { ok: false, raison: 'boss' };
  if (retardAttaque(duel, cote) * 2 >= camp.pv + (camp.bouclier ?? 0)) return { ok: false, raison: 'defense' };
  if (premiereCreatureDAbord(duel, cote)) return { ok: false, raison: 'creature' };
  return rpgAmeliorerStructure(duel, cote);
}

/** L'IA garde son or ce tour-ci quand il paiera le niveau suivant dès le
 * prochain, tant que l'attaque adverse ne dépasse pas la sienne. */
export function rpgEpargneStructureIA(duel, cote = 'sorcier') {
  const camp = duel?.[cote];
  if (!structuresEvolutives(duel) || !camp?.structure || premiereCreatureDAbord(duel, cote)) return false;
  const prix = rpgPrixAmelioration(camp.structure);
  const or = camp.or ?? 0;
  return prix != null && or < prix && or + rpgProchainRevenuOr(duel, cote) >= prix && retardAttaque(duel, cote) <= 0;
}

/** Une étape vers le boss : améliorer l'étal qui le débloque, puis, quand il est
 * payable, lui faire place si sa ligne est pleine. À
 * rappeler tant qu'elle répond `ok`. */
export function rpgPreparerBossIA(duel, cote = 'sorcier') {
  if (!actionLibre(duel, cote)) return { ok: false, raison: 'moment-invalide' };
  if (etalDuBossEnRetard(duel, cote)) return rpgAmeliorerEtal(duel, cote);
  const victime = victimePourPlaceDuBoss(duel, cote);
  if (!victime || !sacrifierCreature(duel, cote, victime)) return { ok: false, raison: 'inutile' };
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, carteId: victime.carteId };
}

/** Départ volontaire d'un Site ou d'une Structure, contre de l'or. */
export function rpgEnvoyerCreatureCimetiere(duel, cote, entiteId) {
  if (!actionLibre(duel, cote)) return { ok: false, raison: 'moment-invalide' };
  const entite = duel[cote].creatures.find((e) => e.id === entiteId);
  if (!entite) return { ok: false, raison: 'creature-invalide' };
  if (!estSite(entite)) return { ok: false, raison: 'creature-non-sacrifiable' };
  if (estEtourdie(entite)) return { ok: false, raison: 'etourdie' };
  if (rpgActivationAttendProchainTour(entite)) return { ok: false, raison: 'arrivee-ce-tour' };
  const origineOr = origineGainOr(duel, cote, entite);
  // Le départ volontaire contourne la protection avant éveil, sans faire
  // du site une créature sacrifiable par les autres effets ou Ascensions.
  journaliserDestruction(duel, entite, []);
  sacrifierSite(duel, cote, entite.id);
  gagnerOr(duel, cote, RPG_OR_SACRIFICE_SITE, 'sacrifice du site', origineOr, 'sacrifice');
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, carteId: entite.carteId };
}

/**
 * Tenacité — la renaissance, au prochain tour du camp qui contrôle la carte.
 * Une fois par partie, une créature tenace **meurt** normalement (cimetière,
 * arme au cimetière, capacité de mort et Harakiri déclenchés : rien n'est
 * refusé) mais sa carte est promise à un retour au début du prochain tour de
 * son contrôleur, avec 1 point de défense.
 *
 * Le compteur de `retoursProgrammes` tombe à **chaque** changement de tour,
 * pour les deux camps : deux crans si le mourant tombe pendant son propre
 * tour, un seul s'il tombe pendant celui de l'adversaire. Dans les deux cas,
 * il revient au début du prochain tour de son camp.
 *
 * L'exil ne programme rien : la carte est retirée de la partie et n'a plus de
 * cimetière d'où revenir (`case 'exil'` ne passe pas par ici). La renaissance
 * elle-même est une présence neuve, **sans** Tenacité : la renaissance est
 * dépensée, et une seconde mort est définitive pour cette présence — comme
 * pour la Furie, une carte repassée en main puis rejouée repart, elle, d'une
 * présence neuve.
 *
 * La renaissance est une **vraie arrivée en jeu** : l'effet d'arrivée de la
 * carte retentit (voir `appliquerArriveeDeRetour`). Un Maître du marteau qui
 * revient frappe donc de nouveau ses 3 dégâts, et les corbeaux du Père des
 * corbeaux emportent une nouvelle créature.
 */
function programmerRetourTenacite(duel, cote, entite) {
  // Seule une vraie carte le peut : un jeton n'a pas de Tenacité, et sa mort
  // ne laisse aucune carte au cimetière où la retrouver.
  if (!entite?.tenaciteDisponible || entite.jeton || ficheCapacitesEntite(entite)?.exileeALaMort) return;
  const camp = duel[cote];
  camp.retoursProgrammes ??= [];
  camp.retoursProgrammes.push({
    carteId: entite.carteId,
    toursRestants: duel.tour === cote ? 2 : 1,
    tenacite: true,
    ...(duel.moba && entite.mobaLane ? { mobaLane: entite.mobaLane, mobaSourceId: entite.id } : {}),
  });
  duel.log.push(`Tenacité : ${entite.name} reviendra en jeu au prochain tour de son camp avec 1 point de défense.`);
}

/** Attribution du camp source des effets, sans récompense pour une mise à mort. */
const sourceOrParDuel = new WeakMap();
/** Seul le propriétaire d’une victime de tir reçoit sa compensation habituelle. */
function indemniserPerteDistance(duel, cote, entite, sourceCote, tueur = null) {
  if (!entite || estSite(entite) || !sourceCote || sourceCote === cote || !duel[sourceCote]) return;
  const origine = origineGainOr(duel, cote, entite);
  // Le tueur peut être une référence { cote, id } ou une photographie du
  // combat simultané (conservée même si le tireur meurt dans cet échange).
  const source = tueur?.distance == null
    ? duel[tueur?.cote ?? sourceCote]?.creatures.find((candidate) => candidate.id === tueur?.id)
    : tueur;
  if (source?.distance) {
    // La compensation de la victime d'un tir reste inchangée.
    const cout = Math.max(0, Number(ficheCapacitesEntite(entite)?.cost ?? cardById(entite.carteId)?.cost) || 0);
    const compensation = cout <= 4 ? 1 : cout <= 6 ? 2 : 3;
    gagnerOr(duel, cote, compensation, `perte de ${entite.name}`, origine, 'destruction');
  }
}
function enterrer(duel, cote, entite, sourceElements = [], declenchements = null, tueur = null, sourceCote = null, detruireSiteLegendaire = false, effetMortel = { elements: sourceElements }) {
  if (duel[cote]?.creatures.includes(entite) && (!siteProtege(entite) || ((detruireSiteLegendaire && estSiteLegendaire(entite)) || (detruireSiteLegendaire === 'faille-spatiale' && estSite(entite))))) {
    indemniserPerteDistance(duel, cote, entite, sourceCote ?? tueur?.cote ?? sourceOrParDuel.get(duel), tueur);
    if (effetMortel) journaliserMortParEffet(duel, cote, entite, effetMortel.elements, effetMortel.sourceCarteId);
  }
  rejoindreCimetiere(duel, cote, entite, sourceElements, 'est détruite et rejoint le cimetière.', declenchements, tueur, detruireSiteLegendaire);
}

/**
 * Exile une créature : sortie de table SANS mort — pas de cimetière, pas de
 * capacité « quand elle meurt », pas de Tenacité. Partagée par l'effet
 * `exil` (le Père des corbeaux, Susanoo) et par les effets qui remplacent la
 * mort par un exil (la Lame de mer : `exilEnMourant`). Le prisonnier en cale
 * est rendu et les armes attachées tombent, comme pour toute sortie de table.
 */
function exilerEntite(duel, cote, entite, sourceCarteId = null, conqueteMoba = false) {
  // Un Site résiste aux effets ordinaires, pas à la fermeture de sa voie.
  if (!entite || (siteProtege(entite) && !conqueteMoba)) return false;
  ouvrirCale(duel, cote, entite);
  detacherArmes(duel, cote, entite);
  armeAuCimetiere(duel, cote, entite);
  duel[cote].creatures = duel[cote].creatures.filter((candidate) => candidate.id !== entite.id);
  journaliserExil(duel, cote, entite, sourceCarteId, conqueteMoba);
  if (!entite.jeton) {
    duel[cote].exil ??= [];
    duel[cote].exil.push(entite.carteId);
  }
  duel.log.push(`${entite.name} est retirée de la partie.`);
  rafraichirAuras(duel);
  return true;
}

/** Retrait sans mort des entités emportées par une voie MOBA conquise.
 * Utilise le nettoyage de sortie de table existant, sans programmer de retour.
 * L'adaptateur MOBA valide et désactive la voie avant cet appel. */
export function rpgRetirerEntitesConquete(duel, idsParCote, laneId = null) {
  for (const cote of ['joueur', 'sorcier']) {
    if (duel.moba && laneId) {
      duel[cote].retoursProgrammes = (duel[cote].retoursProgrammes ?? []).filter((retour) => retour.mobaLane !== laneId);
    }
    const ids = new Set(idsParCote?.[cote] ?? []);
    for (const entite of [...duel[cote].creatures]) {
      if (ids.has(entite.id)) exilerEntite(duel, cote, entite, null, true);
    }
    duel[cote].bonusTemporaires = (duel[cote].bonusTemporaires ?? [])
      .filter((entry) => !ids.has(entry.entiteId));
  }
  if (duel.moba && laneId) {
    duel.retoursExilFinTour = (duel.retoursExilFinTour ?? []).filter((retour) => retour.mobaLane !== laneId);
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
}

// L'exil temporaire garde seulement l'identité de la carte : équipements et
// modifications quittent la table, le retour est une nouvelle arrivée en jeu.
function exilerPourFinDeTour(duel, cote, entite, sourceCarteId) {
  const voie = duel.moba && duel.moba.lanes.find((lane) => lane.slots[cote].includes(entite.id));
  const slot = voie ? voie.slots[cote].indexOf(entite.id) : -1;
  // La voie physique peut être le centre conquis, rattaché à un flanc.
  if (duel.moba && (!voie || !mobaVoieJouable(duel.moba, cote, voie.id) || slot < 0)) return;
  if (!exilerEntite(duel, cote, entite, sourceCarteId)) return;
  if (duel.moba) mobaRetirer(duel.moba, cote, entite.id);
  if (!entite.jeton) (duel.retoursExilFinTour ??= []).push({ cote, carteId: entite.carteId, exilEntityId: entite.id,
    ...(voie ? { mobaLane: voie.id, mobaSlot: slot } : {}) });
}

function resoudreExilsFinTour(duel, retours) {
  while (retours.length) {
    if (rpgVainqueur(duel)) break;
    const retour = retours.shift();
    const camp = duel[retour.cote];
    const carte = duelCardById(retour.carteId);
    const index = (camp.exil ?? []).lastIndexOf(retour.carteId);
    if (!carte || index < 0) continue;
    const voie = duel.moba ? mobaVoie(duel.moba, retour.mobaLane) : null;
    // Une conquête annule le retour ; l'exilé reste hors partie.
    if (duel.moba && (!voie || !mobaVoieJouable(duel.moba, retour.cote, voie.id))) continue;
    if (voie) {
      const vivantes = new Set(camp.creatures.map((entite) => entite.id));
      for (const id of [...voie.slots[retour.cote]]) if (id && !vivantes.has(id)) mobaRetirer(duel.moba, retour.cote, id);
    }
    const slot = voie ? (voie.slots[retour.cote][retour.mobaSlot] === null
      ? retour.mobaSlot : voie.slots[retour.cote].indexOf(null)) : -1;
    if (!placesLibresChamp(duel, retour.cote) || (voie && slot < 0)
      || (lignesActives(duel) && !duel.moba && !emplacementRenfort(duel, retour.cote, null, carte))) {
      duel.retoursExilFinTour.push(retour);
      duel.log.push(`${carte.name} attend une place libre pour revenir.`);
      continue;
    }
    camp.exil.splice(index, 1);
    const entite = creerEntiteCreature(carte, duel);
    // Un site revenu d'exil est une nouvelle présence : il recompte ses Heures.
    if (carte.kind === 'site' && !carte.structure) entite.heures = {
      restants: Math.max(0, Math.trunc(Number(carte.site?.compteurs) || 0)),
      effet: { type: 'site', recompense: carte.site?.recompense ?? null },
    };
    if (voie) entite.mobaLane = mobaVoieCombat(duel.moba, retour.cote, voie.id);
    if (demanderPlacementRetour(duel, retour.cote, entite, { type: 'retour-exil', origineZone: 'exil',
      exilEntityId: retour.exilEntityId, ...(voie ? { voies: [voie.id] } : {}) })) return;
    camp.creatures.push(entite);
    if (voie) {
      const offset = { left: 0, center: 2, right: 3 }[voie.id];
      placerDansEmplacement(duel, retour.cote, entite, offset + slot);
      if (!mobaPlacer(duel.moba, retour.cote, voie.id, slot, entite.id).ok) throw new Error('Retour d’exil MOBA incohérent');
    } else placerDansEmplacement(duel, retour.cote, entite);
    journaliserArriveeCreature(duel, retour.cote, entite, 'retour-exil', retour.exilEntityId);
    duel.log.push(`${carte.name} revient en jeu à la fin du tour.`);
    const decksAvant = duel.moba ? ['joueur', 'sorcier'].map((side) => duel[side].deck.length) : null;
    if (!preparerArriveeDeRetour(duel, retour.cote, carte, entite)) appliquerArriveeDeRetour(duel, retour.cote, carte, entite);
    if (decksAvant) for (const [i, side] of ['joueur', 'sorcier'].entries()) {
      const count = Math.max(0, decksAvant[i] - duel[side].deck.length);
      if (count) {
        const events = piochesRetourExilMoba.get(duel) ?? [];
        events.push({ side, cardId: carte.id, entityId: entite.id, count });
        piochesRetourExilMoba.set(duel, events);
      }
    }
    rpgDissiperDestructionsSansCible(duel);
    if (duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente || duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
}

/** Un sacrifice retire la présence sans déclencher aucun effet de mort.
 * La cale s'ouvre et les armes tombent normalement ; le journal de sortie
 * reste renseigné pour les animations de sacrifice. */
function sacrifierCreature(duel, cote, entite) {
  if (estSite(entite)) return false;
  ouvrirCale(duel, cote, entite, { enJeu: true });
  journaliserDestruction(duel, entite, []);
  armeAuCimetiere(duel, cote, entite);
  const camp = duel[cote];
  camp.creatures = camp.creatures.filter(e => e.id !== entite.id);
  if (!entite.jeton || !duel.moba) {
    camp.cimetiere.push(entite.carteId);
    noterMortDuTour(camp, entite);
  }
  detacherArmes(duel, cote, entite);
  duel.log.push(duel.moba && entite.jeton
    ? `${entite.name} est sacrifiée et cesse d’exister.`
    : `${entite.name} est sacrifiée et rejoint le cimetière.`);
  return true;
}

/**
 * Capacité « quand elle est détruite ». La plupart s'appliquent sans choix
 * (le Kraken pioche, l'Ifrit frappe le sorcier) ; les dégâts à **une**
 * créature (le Ghul des cendres) demandent une cible, et c'est le contrôleur
 * du mort qui la désigne : l'IA choisit seule, le joueur passe par l'attente
 * `duel.destructionsEnAttente`. Le joueur désigne **toujours**, même quand une
 * seule créature est légale — le jeu attend son clic —, et sans cible légale
 * l'effet se dissipe.
 */
// Les morts simultanées ne peuvent pas écraser la réponse déjà ouverte. La
// file ne contient que des données sérialisables, y compris pour l'arbitre PvP.
const traitementMortEnCours = new WeakSet();
function traiterEffetsMortEnFile(duel) {
  if (traitementMortEnCours.has(duel)) return;
  traitementMortEnCours.add(duel);
  try {
    while (duel.effetsMortEnFile?.length && !duel.effetCreatureEnAttente
      && !duel.destructionsEnAttente?.length && !duel.arriveeEnAttente
      && !duel.renfortChoixEnAttente && !duel.mobaRechercheEnAttente
      && !duel.boualemEnAttente && !duel.defausseEnAttente && !duel.siteEnAttente
      && !rpgVainqueur(duel)) {
      const suivant = duel.effetsMortEnFile.shift();
      const carte = duelCardById(suivant.carteId);
      if (carte?.destruction) declencherCapaciteDestruction(duel, suivant.cote, carte, suivant.carteId, suivant.entite, false, suivant.tueur ?? null, true);
    }
  } finally { traitementMortEnCours.delete(duel); }
}

/** Copie sérialisable de la dernière position de la source, même après sa mort. */
function sourceEffetDepuisPresence(duel, cote, entite) {
  if (!entite) return null;
  const index = Number.isInteger(entite.emplacement) ? entite.emplacement
    : duel[cote]?.creatures.findIndex((e) => e.id === entite.id);
  return { id: entite.id, carteId: entite.carteId, emplacement: index >= 0 ? index : null,
    campPose: entite.campPose ?? null, mobaLane: entite.mobaLane ?? null,
    distance: Boolean(entite.distance), coupRapide: Boolean(entite.coupRapide) };
}

function declencherCapaciteDestruction(duel, cote, carte, carteId, entite = null, reprisePayee = false, tueur = null, depuisFile = false) {
  const effet = carte.destruction;
  if (!reprisePayee) {
    if (duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length
      || duel.arriveeEnAttente || duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente
      || duel.boualemEnAttente || duel.defausseEnAttente || duel.siteEnAttente) {
      (duel.effetsMortEnFile ??= []).push({ cote, carteId, entite: entite ? { ...entite } : null, ...(tueur ? { tueur: { cote: tueur.cote, id: tueur.id } } : {}) });
      return { interrompu: true };
    }
    journaliserFlashCarte(duel, cote, entite?.id ?? null, carteId, 'destruction');
    const ciblee = effet?.type === 'degats' && effet.cible === 'creature';
    if (!ciblee && attendreEffetCreature(duel, cote, carteId, entite?.id ?? null, null, 'destruction', null, null, null,
      { mortSansCible: true, sourceMort: entite ? { ...entite } : null, ...(tueur ? { tueur: { cote: tueur.cote, id: tueur.id } } : {}), ...(entite?.mobaLane ? { mobaLane: entite.mobaLane } : {}) })) {
      if (!duel.pvp && !duel.moba) {
        const defenseur = autre(cote);
        const repondante = choisirSourceContreIA(duel, defenseur);
        if (repondante) rpgActiverEffetReponse(duel, defenseur, repondante.id, { reprendre: false });
        else { duel.effetCreatureEnAttente = null; duel.fenetreReponse = Boolean(duel.finDeTour || duel.combatDeclare || duel.annonce); }
        if (!repondante) declencherCapaciteDestruction(duel, cote, carte, carteId, entite, true, tueur, true);
      }
      return { interrompu: true };
    }
  }

  // Le souffle frappe toujours à la mort ; seul l'embrasement nécessite
  // une créature tueuse encore présente, retrouvée par le chemin de dégâts.
  if (effet?.type === 'degats-tueur') {
    const degats = Math.max(0, Number(effet.degatsSorcier) || 0);
    if (degats && !duel.moba?.winner) {
      if (duel.moba) {
        const impact = mobaPerdreVieAdverse(duel, cote, entite?.mobaLane, degats);
        if (impact.ok) {
          journaliserDegatsCapaciteMoba(duel, { ...impact, laneId: entite.mobaLane, targetSide: autre(cote), cardId: carteId, entityId: entite.id });
          duel.log.push(`${carte.name} inflige ${impact.damage} dégâts à sa voie adverse en mourant.`);
        }
      } else {
        rpgInfligerSorcier(duel, autre(cote), degats);
        duel.log.push(`${carte.name} inflige ${degats} dégâts au sorcier adverse en mourant.`);
      }
    }
    if ((reprisePayee || depuisFile) && tueur && !duel.moba?.winner) embraserTueur(duel, cote, carte, tueur, entite);
    return;
  }
  if (effet?.type === 'exil-temporaire') {
    const legales = duel[cote].creatures.filter((cible) => !siteProtege(cible) && (!Number.isInteger(entite?.emplacement) || cibleEffetCreatureAccessible(duel, cote, entite, cote, cible)));
    if (!legales.length) { duel.log.push(`${carte.name} : aucune créature alliée à protéger.`); return; }
    if (cote === 'sorcier' && !duel.pvp) {
      exilerPourFinDeTour(duel, cote, legales[0], carteId);
    } else {
      (duel.destructionsEnAttente ??= []).push({ cote, carteId, sourceMort: entite ? { ...entite } : null });
      duel.log.push(`${carte.name} : désignez une créature alliée à protéger.`);
    }
    return;
  }
  if (duel.moba && effet?.type === 'soin' && entite?.mobaLane) {
    if (!duel.moba.winner) {
      for (const laneId of mobaVoiesCombat(duel.moba, entite.mobaLane)) {
        const soin = mobaSoigner(duel.moba, cote, laneId, effet.amount ?? 0);
        if (soin.ok && soin.healing > 0) {
          const events = soinsCreatureMoba.get(duel) ?? [];
          events.push({ side: cote, laneId, healing: soin.healing, cardId: carteId, entityId: entite.id, destruction: true });
          soinsCreatureMoba.set(duel, events);
        }
      }
    }
    return;
  }
  if (effet?.type === 'renfort-choisi') {
    if (effet.uneFoisParNom) {
      if (renfortDejaJoue(duel[cote], carteId)) return;
      marquerRenfort(duel[cote], carteId);
    }
    if (duel.moba && entite?.id) mobaRetirer(duel.moba, cote, entite.id);
    preparerRenfortChoisi(duel, cote, carteId, 'destruction');
    return;
  }
  if (duel.moba && effet?.type === 'renfort-ascension' && entite?.id) {
    // Le registre des voies doit libérer la case du mort avant son renfort.
    mobaRetirer(duel.moba, cote, entite.id);
  }
  if (!(effet?.type === 'degats' && effet.cible === 'creature')) {
    const sourceRetour = duel.moba && effet?.type === 'retour-apres-tours' ? entite?.id ?? null : null;
    appliquer(duel, cote, effet, null, sourceRetour, cardColors(carte), 'effet-creature', carteId, null,
      { ...(duel.moba && entite?.mobaLane ? { mobaLane: entite.mobaLane } : {}),
        projectileSource: { cote, id: entite?.id } });
    return;
  }
  const adv = autre(cote);
  const legales = duel[adv].creatures.filter((cible) => (!Number.isInteger(entite?.emplacement) || cibleEffetCreatureAccessible(duel, cote, entite, adv, cible)) && !rpgEstProtegee(cible, cardColors(carte))
    && !rpgEstProtegeeDesSorts(cible, cardColors(carte), 'effet-creature')
    && (!duel.moba || !entite?.mobaLane || mobaPartageVoie(duel.moba, cible.mobaLane, entite.mobaLane))
    && (!duel.moba || duel.moba.lanes.some((voie) => mobaVoieJouable(duel.moba, adv, voie.id) && voie.slots[adv].includes(cible.id))));
  if (!legales.length) {
    duel.log.push(`${carte.name} se dissipe : aucune créature adverse à frapper.`);
    return;
  }
  const resoudre = (cibleId) => appliquer(duel, cote, effet, cibleId, null, cardColors(carte), 'effet-creature', carteId, null,
    { sourceMort: entite, projectileSource: { cote, id: entite?.id } });
  if (cote === 'sorcier' && !duel.pvp) {
    // La politique classique évalue toute la table : ne lui présenter en
    // MOBA que les créatures effectivement légales dans la voie du mort.
    const vue = { ...duel, [adv]: { ...duel[adv], creatures: legales } };
    const choix = choisirCibleAutoIA(vue, cote, { ...carte, arrivee: effet });
    const cibleId = legales.some((candidate) => candidate.id === choix) ? choix : legales[0].id;
    if (attendreEffetCreature(duel, cote, carteId, entite?.id ?? null, cibleId, 'destruction', null, null, null,
      { sourceMort: entite ? { ...entite } : null, ...(entite?.mobaLane ? { mobaLane: entite.mobaLane } : {}) })) return;
    resoudre(cibleId);
    return;
  }
  duel.destructionsEnAttente = duel.destructionsEnAttente ?? [];
  duel.destructionsEnAttente.push({ cote, carteId, sourceEntiteId: entite?.id ?? null, sourceMort: entite ? { ...entite } : null,
    ...(duel.moba && entite?.mobaLane ? { mobaLane: entite.mobaLane } : {}) });
  const amount = effet.amount ?? 0;
  duel.log.push(`${carte.name} : désignez la créature adverse qui subira ${amount} dégât${amount > 1 ? 's' : ''}.`);
}

/** Chaque Djinn encore en jeu réagit une fois à la mort d'une AUTRE créature
 * de son camp (combat, dégâts ou effet de fin de tour). Le sacrifice,
 * l'exil et la capture ne passent pas par ce déclencheur. */
function declencherMortAlliee(duel, cote, victime) {
  for (const source of [...duel[cote].creatures]) {
    if (duel.moba?.winner) break;
    if (source.id === victime.id || !(source.pv > 0) || !duel[cote].creatures.includes(source)) continue;
    const carte = ficheCapacitesEntite(source);
    const effet = carte?.mortAlliee;
    if (effet?.type !== 'degats-sorcier') continue;
    const montant = Math.max(0, Number(effet.amount) || 0);
    if (!montant) continue;
    if (duel.moba) {
      const impact = mobaPerdreVieAdverse(duel, cote, source.mobaLane, montant);
      if (!impact.ok) continue;
      journaliserFlashCarte(duel, cote, source.id, source.carteId, 'destruction');
      journaliserDegatsCapaciteMoba(duel, { ...impact, laneId: source.mobaLane, targetSide: autre(cote), cardId: source.carteId, entityId: source.id, mortAlliee: true });
    } else {
      journaliserFlashCarte(duel, cote, source.id, source.carteId, 'destruction');
      rpgInfligerSorcier(duel, autre(cote), montant);
    }
    duel.log.push(`${source.name} : la mort de ${victime.name} inflige ${montant} dégât${montant > 1 ? 's' : ''} à son adversaire.`);
  }
}

/** Une mort reste une mort même si sa carte est exilée : ses déclencheurs
 * partent normalement, mais ne peuvent pas reprendre cette carte du cimetière. */
function placerCarteMorte(duel, cote, entite) {
  if (entite.jeton && duel.moba) return false;
  if (!entite.jeton && !entite.silence && ficheCapacitesEntite(entite)?.exileeALaMort) {
    (duel[cote].exil ??= []).push(entite.carteId);
    journaliserExil(duel, cote, entite, entite.carteId);
    return true;
  }
  duel[cote].cimetiere.push(entite.carteId);
  noterMortDuTour(duel[cote], entite);
  return false;
}

/** Sortie commune au cimetière : retrait, armes, capacité de destruction. */
function rejoindreCimetiere(duel, cote, entite, sourceElements, libelle, declenchements = null, tueur = null, detruireSiteLegendaire = false) {
  if (siteProtege(entite) && !((detruireSiteLegendaire && estSiteLegendaire(entite)) || (detruireSiteLegendaire === 'faille-spatiale' && estSite(entite)))) return false;
  // Le mort qui tenait une cale la rend : le prisonnier revient EN JEU (la
  // mort du capteur n'est pas un renvoi), et la Cargaison du mort paie son
  // assurance.
  ouvrirCale(duel, cote, entite, { enJeu: true });
  declencherCargaison(duel, cote, entite, true);
  journaliserDestruction(duel, entite, sourceElements);
  const declencherArme = armeDePorteurMort(duel, cote, entite);
  const camp = duel[cote];
  const sourceMort = sourceEffetDepuisPresence(duel, cote, entite);
  camp.creatures = camp.creatures.filter((e) => e.id !== entite.id);
  const exilee = placerCarteMorte(duel, cote, entite);
  detacherArmes(duel, cote, entite);
  duel.log.push(duel.moba && entite.jeton ? `${entite.name} est détruite et cesse d’exister.`
    : `${entite.name} ${exilee ? 'meurt et est exilée.' : libelle}`);
  // Tenacité : la mort est réelle, mais la carte est promise à un retour au
  // prochain tour de son camp. Programmée avant les déclenchements de mort :
  // une réanimation immédiate (le Khopesh) retirera la carte du cimetière et
  // le retour programmé se dissipera faute de carte à reprendre.
  programmerRetourTenacite(duel, cote, entite);
  const declencher = () => {
    if (!estSite(entite)) declencherMortAlliee(duel, cote, entite);
    if (duel.moba?.winner) return;
    declencherArme?.();
    if (duel.moba?.winner) return;
    const carte = ficheCapacitesEntite(entite);
    if (carte?.destruction) {
      const resultatMort = declencherCapaciteDestruction(duel, cote, carte, entite.carteId, sourceMort, false, tueur);
      if (!resultatMort?.interrompu && !duel.moba?.winner && carte.destruction.type === 'degats-tueur' && tueur) embraserTueur(duel, cote, carte, tueur, sourceMort);
    }
    if (!duel.moba?.winner) declencherHarakiri(duel, cote, entite);
  };
  if (declenchements) declenchements.push(declencher);
  else {
    declencher();
    rafraichirAuras(duel);
  }
}

/**
 * Combien de créatures peuvent encore entrer sur le champ. En essai, les cinq
 * emplacements dessinés sur le plateau sont les **seules** places : un jeton,
 * une réanimation ou un retour programmé doit lui aussi en prendre une. Hors
 * essai, le format historique garde son champ sans plafond.
 */
// Réservation synchrone et transitoire : les capacités des victimes ne
// doivent ni remplir la dernière place ni voler la case de l'invocation.
const reservationsInvocation = new WeakMap();
const reservationsLargeur = new WeakMap();
function placesLibresChamp(duel, cote) {
  if (duel.modeMana !== RPG_MODE_MANA_ESSAI) return Infinity;
  if (lignesActives(duel) && !duel.moba) {
    const occupees = ['front', 'fond'].flatMap((ligne) => rpgCasesPose(duel, cote, ligne)).filter((c) => c.occupant).length;
    return Math.max(0, champMax(duel) - occupees - (reservationsLargeur.get(duel[cote]) ?? 0));
  }
  return Math.max(0, champMax(duel) - nombreCorps(duel, duel[cote]) - (reservationsInvocation.has(duel[cote]) ? 1 : 0));
}

/**
 * Mode essai : chaque créature posée **garde sa case** (0 à 4) tant qu'elle
 * reste en jeu. Quand une créature quitte le champ (mort, sacrifice, renvoi),
 * sa case se vide et les autres ne glissent pas pour la combler ; la créature
 * suivante prend la première case libre — ou, pour un sacrifice, la case de
 * la victime (`prefere`). Hors essai, la rangée garde son ordre de pose.
 */
/** Occupation physique d'une case, y compris les anciennes sauvegardes
 * contenant une créature dans le camp adverse. */
function occupationDeCase(duel, cote, index) {
  return rpgCasesPose(duel, cote, ligneDeCase(index)).find((c) => c.index === index) ?? null;
}

/** Les cases libres, en tenant compte des sacrifices prévus. */
function casesPoseOuvertes(duel, cote, sansIds = [], carte = null) {
  // Un site ne combat pas : il peut entrer sur n'importe quelle case libre,
  // front ou fond. Les créatures restent sur leur ligne imposée.
  const lignes = carte?.kind === 'site' ? ['front', 'fond'] : [ligneDePose(carte ?? undefined)];
  const occupations = ['front', 'fond'].flatMap((ligne) => rpgCasesPose(duel, cote, ligne));
  const prises = new Set(occupations.filter((c) => c.occupant && !sansIds.includes(c.occupant.id)).map((c) => c.index));
  const reservee = reservationsInvocation.get(duel[cote]);
  if (Number.isInteger(reservee)) for (const i of casesEmpreinte(reservee, reservationsLargeur.get(duel[cote]) ?? 1) ?? [reservee]) prises.add(i);
  const largeur = largeurCarteDuel(duel, carte);
  return occupations.filter((c) => lignes.includes(ligneDeCase(c.index)))
    .filter((c) => (casesEmpreinte(c.index, largeur) ?? []).length === largeur
      && casesEmpreinte(c.index, largeur).every((i) => !prises.has(i)))
    .map((c) => c.index);
}

function placerDansEmplacement(duel, cote, entite, prefere = null) {
  if (duel.modeMana !== RPG_MODE_MANA_ESSAI || !entite) return false;
  const maximum = champMax(duel);
  if (!lignesActives(duel) || duel.moba) {
    const cases = rpgEmplacementsChamp(duel[cote], maximum, cote);
    const libres = cases.map((occupant, index) => (!occupant || occupant === entite) ? index : null).filter((i) => i !== null);
    const reservee = reservationsInvocation.get(duel[cote]);
    const disponibles = libres.filter((i) => i !== reservee);
    entite.emplacement = Number.isInteger(prefere) && disponibles.includes(prefere) ? prefere : disponibles[0];
    return Number.isInteger(entite.emplacement);
  }
  const carte = cardById(entite.carteId) ?? entite;
  const libres = casesPoseOuvertes(duel, cote, [entite.id], carte).filter((i) => caseChoisissable(carte, i));
  const choix = Number.isInteger(prefere) && libres.includes(prefere) ? prefere : libres[0];
  if (choix === undefined) return false;
  entite.emplacement = choix;
  return true;
}

/**
 * Les cases d'un camp (`duel.joueur`, `duel.sorcier`) en essai : un tableau
 * d'une entrée par case — quatre, ou huit quand les deux lignes sont ouvertes
 * (`champMax`) —, la créature qui occupe chaque case ou `null`. Une créature
 * sans case connue (partie sauvegardée avant les cases fixes) ou en doublon
 * prend la première case libre, dans l'ordre de la rangée — sans rien
 * modifier de l'état du duel.
 */
export function rpgEmplacementsChamp(camp, maximum = RPG_MANA_ESSAI_CHAMP_MAX, cote = null) {
  const cases = Array.from({ length: maximum }, () => null);
  // Sur deux lignes, la case d'une créature doit être **de sa ligne**. Une carte
  // « À distance » retrouvée sur une case du front — partie reprise d'avant les
  // deux lignes, créature ranimée alors que son fond était plein, case perdue —
  // se redessine au fond. Sans cette remise dans sa ligne, la carte, sa case et
  // les règles la voyaient devant : une archère au corps à corps.
  const deuxLignes = maximum > RPG_LIGNES_CASES;
  const restants = [];
  const indicesPour = (index, entite) => deuxLignes ? casesEmpreinte(index, largeurEntite(entite)) : [index];
  const libre = (indices) => indices && indices.every((i) => i >= 0 && i < maximum && !cases[i]);
  const poser = (indices, entite) => { for (const i of indices) cases[i] = entite; };
  for (const entite of camp?.creatures ?? []) {
    if (cote && campPoseDe(entite, cote) !== cote) continue;
    const index = entite?.emplacement;
    const carte = cardById(entite?.carteId) ?? entite;
    const indices = Number.isInteger(index) ? indicesPour(index, entite) : null;
    if (libre(indices) && (!deuxLignes || entite.avancee || entite.caseChoisie || caseAutorisee(carte, index))) poser(indices, entite);
    else restants.push({ entite, carte });
  }
  for (const { entite, carte } of restants) {
    const indices = Array.from({ length: maximum }, (_, index) => index);
    const place = indices.find((index) => (!deuxLignes || caseAutorisee(carte, index)) && libre(indicesPour(index, entite)))
      ?? indices.find((index) => libre(indicesPour(index, entite)));
    if (place !== undefined) poser(indicesPour(place, entite), entite);
  }
  return cases;
}

/**
 * Actions d'état — le filet de sécurité de la table.
 *
 * Une créature sans défense ne tient pas debout : elle quitte le champ de
 * bataille **immédiatement**, quelle que soit la cause de sa chute (blessures
 * de combat, magie, capacité, malus d'aura, effet ajouté plus tard). Les
 * fonctions de dégâts enterrent déjà leurs victimes ; ce passage se contente
 * de garantir qu'aucun chemin ne puisse laisser une carte morte — et donc
 * engagée à jamais — sur le terrain. Il est rejoué tant qu'une capacité de
 * destruction en fait tomber une autre.
 *
 * @param {object} duel partie en cours, modifiée sur place
 * @returns {number} nombre de créatures retirées (0 = la table était saine)
 */
export function rpgActionsEtat(duel) {
  let retirees = 0;
  if (duel.moba?.winner) return retirees;
  for (let garde = 0; garde < 32; garde += 1) {
    let uneMorte = false;
    for (const cote of ['joueur', 'sorcier']) {
      const morte = duel[cote].creatures.find((entite) => !siteProtege(entite) && !(entite.pv > 0));
      if (!morte) continue;
      uneMorte = true;
      retirees += 1;
      enterrer(duel, cote, morte);
      if (duel.moba?.winner) return retirees;
    }
    if (!uneMorte) break;
  }
  // Filet de sécurité pour les soins et changements de statistiques qui ne
  // passent ni par une blessure ni par un rafraîchissement d'auras.
  synchroniserFuries(duel);
  return retirees;
}

/** Dégâts sur une créature : à 0 défense, elle meurt (capacité comprise).
 *  `sourceCarteId` signe les journaux d’impact; `sourceCreature` conserve la
 *  présence qui peut déclencher une récompense de mise à mort (Nature sauvage). */
export function rpgBlesserCreature(duel, cote, entiteId, amount, sourceElement = null, sourceElements = null, sourceType = null, sourceCarteId = null, sourceCreature = null, sourceCote = null, projectileSource = null, options = null) {
  const entite = duel[cote].creatures.find((e) => e.id === entiteId);
  if (!entite) return { ok: false, raison: 'absente' };
  const origineVisuelle = projectileSource ?? sourceCreature;
  if (amount > 0 && estCapacite(sourceType) && origineVisuelle
    && normaliserCouleurs(sourceElements ?? sourceElement).includes('braise')) {
    flammecheCreature(duel, origineVisuelle.cote, origineVisuelle.id,
      { type: 'creature', cote, entiteId });
  }
  // Seule l'Entaille du Capitaine peut blesser les monuments non éveillés.
  // Aucun autre effet ne reçoit un droit général de contourner les Sites.
  const failleSite = options?.failleSpatiale && sourceCarteId === 'mousse-des-galiotes'
    && sourceType === 'effet-creature' && estSite(entite);
  if (!failleSite && rpgEstProtegee(entite, sourceElement)) {
    return { ok: true, recus: 0, absorbes: 0, protegee: true };
  }
  // Une éventuelle protection permanente historique reste reconnue.
  if (rpgEstProtegeeDesSorts(entite, sourceElement, sourceType)) {
    return { ok: true, recus: 0, absorbes: 0, protegee: true };
  }
  if (entite.bouclierLumiere) {
    const brise = (sourceType === 'attaque' || sourceType === 'effet-creature')
      && (!duel.moba || !sourceCote || sourceCote !== cote);
    if (brise) {
      entite.bouclierLumiere = false;
      if (!(entite.bouclier > 0)) entite.bouclierEpuise = true;
      return { ok: true, recus: 0, absorbes: 0, bouclierLumiere: true };
    }
    if (duel.moba) return { ok: true, recus: 0, absorbes: 0, degatsPrevenus: true };
  }
  const sourceId = sourceCreature?.id ?? sourceCreature?.entiteId;
  const sourceCamp = sourceCreature?.cote ?? sourceCote;
  const source = sourceId && sourceCamp
    ? duel[sourceCamp]?.creatures.find((candidate) => candidate.id === sourceId)
    : null;
  const degatsBruts = Math.max(0, amount);
  const apresReduction = sourceType === 'attaque'
    ? rpgDegatsApresReductionDistance(entite, source ?? sourceCreature, degatsBruts)
    : degatsBruts;
  if (apresReduction < degatsBruts) {
    const reduction = degatsBruts - apresReduction;
    duel.log.push(`La protection contre les tirs de ${entite.name} réduit ${reduction} dégât${reduction > 1 ? 's' : ''} (${apresReduction} reçu${apresReduction > 1 ? 's' : ''}).`);
  }
  if (apresReduction <= 0) return { ok: true, recus: 0, absorbes: 0 };
  if (tenterEsquive(duel, entite, sourceType, sourceCote == null || sourceCote !== cote)) {
    return { ok: true, recus: 0, absorbes: 0, esquive: true };
  }
  // Les points de parade sont dépensés par les résolutions qui connaissent
  // le camp de la source, avant cette fonction de blessure. `absorbes` reste
  // à zéro dans le résultat pour les lecteurs habituels.
  const apresEsquive = apresReduction;
  const absorbes = 0;
  const recus = apresEsquive;
  if (recus > 0 && sourceType === 'attaque' && sourceCreature) {
    journaliserSlashCreature(duel, source, entite, cote);
  }
  const absorbesArmure = absorberDegatsArmure(entite, recus);
  const degatsReels = Math.max(0, recus - absorbesArmure);
  entite.pv -= recus;
  entite.def = Math.min(entite.def, Math.max(0, entite.pv));
  const elements = sourceElements ?? (sourceElement ? [sourceElement] : []);
  let mortelle = false;
  if (entite.pv <= 0) {
    // À 0 PV la créature meurt vraiment : Tenacité ne refuse plus la
    // destruction, elle promet seulement une renaissance au prochain tour.
    // Une morte ne s'enflamme donc jamais de Furie.
    enterrer(duel, cote, entite, elements, null, sourceCreature, sourceCote, failleSite ? 'faille-spatiale' : false,
      sourceType === 'attaque' ? null : { sourceCarteId, elements: { poison: 'poison', brulure: 'braise' }[sourceType] ?? elements });
    mortelle = true;
    if (sourceId && sourceCamp) {
      croissanceNatureSauvageApresMeurtre(duel, { cote: sourceCamp, id: sourceId }, entite);
    }
  } else {
    declencherBonusBlessureReelle(duel, entite, degatsReels);
    appliquerFurie(duel, entite, recus);
  }
  // Le journal dit d'où vient le coup — et si les points de vie actuels sont
  // encore ceux de cette blessure : la table ne confond pas une brûlure neuve
  // avec une ancienne, ni avec une attaque de créature.
  if (apresEsquive > 0) {
    journaliserBlessure(duel, cote, entite, { elements, sourceCarteId, recus, absorbes, mortelle });
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, recus, absorbes, esquive: false };
}

/**
 * L'arrivée peut-elle frapper **le sorcier adverse**, et pas seulement une
 * créature ? Le Maître du marteau le déclare : `arrivee.cibles` liste
 * `'creature'` et `'sorcier'`, exactement comme la magie « 3 dégâts à une
 * créature ou un sorcier ciblés » (Trait de braise, Éclair du marteau). La
 * portée reste `'ennemi'` — la table allume les créatures —, le visage adverse
 * s'allume à part, et le moteur accepte `cibleId: 'sorcier'`.
 */
export function arriveeViseSorcier(carte) {
  return Boolean(carte?.arrivee?.cibles?.includes('sorcier'));
}

/**
 * La portée d'une **arrivée qui désigne une cible** : `'ennemi'` (le duel du
 * Cavalier, la morsure de la Vipère, la lance de la Valkyrie, la gueule du
 * Léviathan et du Bakunawa, le rebond du Sonneur), `'tous'` (l'exil du
 * Susanoo, qui choisit dans les deux camps) ou `'allie'` (un renvoi en main
 * sur une créature du camp qui le joue). `null` pour une arrivée qui se
 * résout seule : soin, pioche, renfort, jetons, dégâts de zone ou au sorcier —
 * ces effets ne demandent rien, il n'y a donc rien à ordonner.
 *
 * Une arrivée « créature **ou** sorcier » (le Maître du marteau) garde la
 * portée `'ennemi'` : les créatures adverses s'allument, et le visage adverse
 * s'allume à part (`arriveeViseSorcier`).
 *
 * Cette portée est la **même règle** pour le moteur et pour la table : le duel
 * s'en sert pour exiger la cible (`rpgJouerCreature`) et pour valider la
 * désignation (`rpgResoudreArriveeCiblee`), la page pour allumer les cibles
 * (`targetMode`) — une arrivée ne peut donc pas demander d'un côté ce qu'elle
 * refuse de l'autre.
 */
export function arriveeCiblePortee(carte) {
  const arrivee = carte?.arrivee;
  if (!arrivee) return null;
  if (arrivee.type === 'exil') return arrivee.adversaireSeulement ? 'ennemi' : 'tous';
  if (arrivee.type === 'combat') return arrivee.cible === 'creature' ? 'ennemi' : null;
  if (arrivee.type === 'degats') return arrivee.cible === 'creature' ? 'ennemi' : null;
  // Le Kraken ne désigne qu'un navire adverse : la table n'allume que les
  // créatures portant le type imprimé « Navire » (voir `arriveeACibleLegale`).
  if (arrivee.type === 'destruction-navire') return 'ennemi';
  if (arrivee.type === 'destruction-cible') return arrivee.portee === 'tous' ? 'tous' : 'ennemi';
  if (arrivee.type === 'retour-main') {
    if (arrivee.cible === 'toutes-autres') return null; // la vague du Léviathan ne désigne rien
    return arrivee.cible === 'creature-amie' ? 'allie' : 'ennemi';
  }
  if (arrivee.type === 'renvoi-ou-destruction') return 'ennemi';
  if (arrivee.type === 'exil-temporaire' && arrivee.cible === 'creature-amie') return 'allie';
  if (arrivee.type === 'gel') return arrivee.cible === 'creature' ? 'ennemi' : null;
  if (arrivee.type === 'debuff' || arrivee.type === 'empeche-blocage' || arrivee.type === 'silence') return 'ennemi';
  if (arrivee.type === 'donne') return 'allie';
  if (arrivee.type === 'bouclier' && arrivee.cible === 'creature-amie' && arrivee.choisirCible) return 'allie';
  // Le soin d'arrivée de la Völva : elle désigne la créature alliée qu'elle
  // panse (ou elle-même, `cibleSoi`). Même portée que le bouclier de la
  // Veilleuse — c'est le même geste, sur une autre réserve.
  if (arrivee.type === 'soin-creatures' && arrivee.cible === 'creature-amie' && arrivee.choisirCible) return 'allie';
  return null;
}

/**
 * L'arrivée consulte-t-elle le deck **immédiatement** — pioche, pioche puis
 * défausse, ou recherche/pioche ciblée par type ? Une telle pose révèle ou
 * déplace des cartes du paquet : l'interface ne doit plus proposer de
 * l'annuler comme un simple geste réversible. Les effets différés (les
 * compteurs d'Heures du Guetteur, par exemple) ne consultent encore rien à
 * la pose et ne sont donc pas comptés ici.
 */
export function arriveeConsulteDeck(carte) {
  const arrivee = carte?.arrivee;
  if (!arrivee) return false;
  const type = String(arrivee.type ?? '');
  return type.startsWith('pioche')
    || type.startsWith('recherche')
    || (type === 'choix-zone' && arrivee.zone === 'deck')
    || type === 'tuteur'
    // La mue du Serpent du monde vide les deux mains et repioche : le paquet
    // est consulté dès la pose, l'action n'est plus annulable.
    || type === 'mue-mondiale'
    || Number(arrivee.pioche) > 0
    || Number(arrivee.recherche) > 0
    || Boolean(arrivee.rechercheDeck);
}

/** Les camps qu'une arrivée peut viser, dans l'ordre où on les propose. */
function campsDePortee(cote, portee) {
  if (portee === 'tous') return [cote, autre(cote)];
  if (portee === 'allie') return [cote];
  return [autre(cote)];
}

/** Seule une annonce adverse encore en main peut être contrecarrée : une
 *  créature déjà arrivée, créée comme jeton ou réanimée n'est pas une carte jouée. */
function annonceCreatureDepuisMain(duel, cote, annonce) {
  if (!annonce || annonce.cote !== autre(cote)) return false;
  const cible = duelCardById(annonce.carteId);
  return Boolean(cible && !jetonById(annonce.carteId) && (cible.kind ?? 'creature') !== 'site'
    && duel[annonce.cote].main.includes(annonce.carteId));
}

/** Une Embuscade exige son déclencheur seulement pendant le tour adverse. */
export function rpgConditionEmbuscadeRemplie(duel, cote, carte, annonce = duel.annonce) {
  // La condition n'interdit jamais la pose normale pendant son propre tour.
  if (duel.tour === cote) return true;
  if (rpgCarteEmbuscade(carte)) return rpgConditionEmbuscadeCommune(duel, cote, carte);
  if (!carte?.reactionTourAdverse) return true;
  const adversaires = duel[autre(cote)].creatures;
  const allies = duel[cote].creatures;
  const combat = duel.combatDeclare?.cote === autre(cote) ? duel.combatDeclare : null;
  const attaquants = (combat?.attaquants ?? [])
    .map((id) => adversaires.find((entite) => entite.id === id)).filter(Boolean);
  const attaquantsActifs = new Set(attaquants.map((entite) => entite.id));
  const bloqueurs = Object.entries(combat?.blocages ?? {})
    .filter(([attaquantId]) => attaquantsActifs.has(attaquantId)).flatMap(([, ids]) => ids);
  const ciblesAttaque = Object.entries(combat?.ciblesAttaque ?? {})
    .filter(([attaquantId]) => attaquantsActifs.has(attaquantId)).map(([, id]) => id);
  // La cible d'une attaque individuelle normale déclenche les effets de
  // blocage, mais n'est pas la cible d'une capacité « Attaque ciblée ».
  const cibleDuel = !duel.moba && attaquants.length
    ? combat?.cibleIndividuelle?.cibleId : null;
  const vampiresBloqueurs = allies.some((entite) => (bloqueurs.includes(entite.id)
    || (cibleDuel === entite.id && !combat.cibleIndividuelle.ciblee))
    && cardHasPrintedType(entite.carteId, 'Vampire'));
  const vampiresVises = allies.some((entite) => cardHasPrintedType(entite.carteId, 'Vampire')
    && ciblesAttaque.includes(entite.id));
  switch (carte.conditionEmbuscade) {
    case 'creature-jouee-main': return annonceCreatureDepuisMain(duel, cote, annonce);
    case 'adversaire-blesse': return adversaires.some((entite) => !estSite(entite) && entite.pv < entite.pvMax);
    case 'attaquant': return attaquants.length > 0;
    case 'autre-vampire': return allies.some((entite) => cardHasPrintedType(entite.carteId, 'Vampire'));
    case 'trois-adversaires': return adversaires.length >= 3;
    // Le Ninja samouraï des toits : l'adversaire tient déjà la table.
    case 'adversaire-a-une-creature': return adversaires.some((entite) => !estSite(entite));
    case 'attaquant-force-2': return attaquants.some((entite) => entite.atk >= 2);
    case 'attaquant-force-3': return attaquants.some((entite) => entite.atk >= 3);
    case 'allie-cible': return allies.some((entite) => !estSite(entite) && (
      (duel.annonce?.cote === autre(cote) && duel.annonce.cibleId === entite.id)
      // L'adaptateur MOBA réserve ses sorts séparément de `duel.annonce`.
      // Un sort à deux cibles (Feux de kitsune) vise chacune individuellement ;
      // une vague, dont cibleId est null, ne devient pas une cible par défaut.
      || (duel.moba && duel.fenetreReponse && duel.mobaSortEnAttente?.cote === autre(cote)
        && [duel.mobaSortEnAttente.cibleId, duel.mobaSortEnAttente.cibleSecondaireId].includes(entite.id))
      || (duel.effetCreatureEnAttente?.cote === autre(cote)
        && duel.effetCreatureEnAttente.cibleId === entite.id)
      || ciblesAttaque.includes(entite.id)));
    case 'deux-attaquants': return attaquants.length >= 2;
    case 'vampire-attaque': return vampiresVises || vampiresBloqueurs;
    case 'vampire-bloqueur': return vampiresBloqueurs;
    case 'vie-inferieure': return duel[cote].pv < duel[autre(cote)].pv;
    case 'attaque-ciblee': return allies.some((entite) => ciblesAttaque.includes(entite.id));
    case 'adversaire-force-4': return adversaires.some((entite) => entite.atk >= 4);
    case 'djinn-adverse': return adversaires.some((entite) => cardHasPrintedType(entite.carteId, 'Djinn'));
    // La Sentinelle des sables : posée pendant le tour adverse, quand plus
    // aucune créature ne défend et qu'une attaque part directement au sorcier.
    case 'attaque-directe': {
      const sansDefenseur = !allies.some((entite) => !estSite(entite));
      const frappeDirecte = (combat?.attaquants ?? []).some((id) => !combat?.ciblesAttaque?.[id]
        && !(combat?.blocages?.[id]?.length));
      return sansDefenseur && frappeDirecte;
    }
    default: return true;
  }
}

/** Certaines arrivées ne peuvent désigner qu'une créature attaquante. */
export const rpgArriveeExigeAttaquant = (duel, carte) => Boolean(carte?.arrivee?.attaquanteSeulement);

/** Le Traqueur peut viser une créature adverse qui n'attaque pas. */
export function rpgCibleEmbuscadeLegale(duel, cote, carte, cible) {
  return carte?.id === 'traqueur-des-nuits-sans-lune'
    || carte?.conditionEmbuscade !== 'deux-attaquants' || duel.tour === cote
    || Boolean(cible && duel.combatDeclare?.cote === autre(cote)
      && duel.combatDeclare.attaquants.includes(cible.id));
}

/** Contraintes de cible partagées par les sorts, capacités, interfaces et IA. */
export function cibleRespecteCoutMax(carte, entite) {
  const seuil = carte?.arrivee ?? carte?.effet;
  // Les seuils historiques comptent le Grappin porté ; « coût imprimé »
  // (Scorpion) ne lit jamais l’équipement ni un champ cost forgé sur l’entité.
  const cout = seuil?.coutImprime ? cardById(entite?.carteId)?.cost : rpgCoutEntite(entite);
  if (seuil?.type === 'destruction-cible' && siteProtege(entite)) return false;
  // Lire l’Envol actuel : il peut être accordé ou retiré après l’arrivée.
  if (seuil?.envolSeulement && (!entite?.envol || estSite(entite))) return false;
  if (seuil?.type === 'buff' && ['creature', 'creature-amie'].includes(seuil.cible) && estSite(entite)) return false;
  if (Number.isFinite(seuil?.coutMax) && cout > seuil.coutMax) return false;
  if (Number.isFinite(seuil?.coutMin) && cout < seuil.coutMin) return false;
  if (seuil?.blessee && !(entite.pv < plafondSoinCreature(entite))) return false;
  return true;
}

/**
 * L'effet d'arrivée tel qu'il se résout sur la cible désignée. Viser le
 * **sorcier adverse** bascule `cible: 'creature'` en `cible: 'sorcier'` — la
 * même bascule que la magie « créature ou sorcier » de `rpgLancerMagie` : les
 * dégâts partent alors au visage, bouclier du sorcier compris.
 */
export function effetArriveePourCible(carte, cibleId) {
  const arrivee = carte?.arrivee;
  if (!arrivee) return null;
  if (arrivee.cible === 'creature' && cibleId === 'sorcier') {
    return { ...arrivee, cible: 'sorcier' };
  }
  return arrivee;
}

// Pendant une transition, la créature est déjà placée : on réutilise la
// désignation de pose et on conserve la suite de la transition séparément.
function preparerArriveeDeRetour(duel, cote, carte, entite) {
  if (!carte?.arrivee || (!duel.moba && !duel.pvp && cote !== 'joueur')) return false;
  if (!arriveeCiblePortee(carte) || !arriveeACibleLegale(duel, cote, carte, entite.id)) return false;
  journaliserFlashCarte(duel, cote, entite.id, carte.id, 'arrivee');
  duel.arriveeEnAttente = { cote, entiteId: entite.id, carteId: carte.id, retour: true,
    ...(rpgArriveeExigeAttaquant(duel, carte) ? { attaquants: duel.combatDeclare?.attaquants ?? [] } : {}) };
  duel.log.push(`${carte.name} revient : choisissez la cible de son effet d’arrivée.`);
  return true;
}

/**
 * L'effet d'arrivée d'une créature qui **revient en jeu** sans être posée
 * depuis la main — renaissance de Tenacité, réanimation du Khopesh, retour
 * programmé de l'Anqa. C'est le même déclenchement que la pose : la cible est
 * désignée par le contrôleur lorsque la transition l'attend ; les retours
 * immédiats et l'IA classique utilisent ici une cible automatique.
 */
// Reconstruit les callbacks de voie après une suspension sérialisable : les
// fonctions elles-mêmes ne doivent jamais être stockées dans l'état PvP.
function optionsArriveeMoba(duel, cote, carte, entite, options = null) {
  const signalerRetourMoba = (event) => {
    if (options?.surEvenementRetourMoba) { options.surEvenementRetourMoba(event); return; }
    if (event.type === 'degats' || event.type === 'transfert') journaliserDegatsCapaciteMoba(duel, {
      ...event, targetSide: autre(event.cote ?? cote), cardId: event.carteId ?? carte.id, entityId: event.entityId ?? entite.id,
    });
    if (event.type === 'soin' || event.type === 'transfert') {
      const events = soinsCreatureMoba.get(duel) ?? [];
      events.push({ ...event, side: event.cote ?? cote, cardId: event.carteId ?? carte.id, entityId: event.entityId ?? entite.id });
      soinsCreatureMoba.set(duel, events);
    }
  };
  const optionsMoba = duel.moba && entite.mobaLane && ['harponneur-des-digues', 'porteuse-de-cruches', 'yamina', 'dame-des-neuf-mondes', 'tour-des-flots'].includes(carte.id)
    ? { resoudreSoinSorcier: ({ amount }) => {
      const soins = mobaVoiesCombat(duel.moba, entite.mobaLane).map((laneId) => {
        const soin = mobaSoigner(duel.moba, cote, laneId, amount);
        signalerRetourMoba({ type: 'soin', laneId, cote, carteId: carte.id, ...soin });
        return soin;
      });
      return { ok: soins.some((soin) => soin.ok), healing: soins.reduce((n, soin) => n + (soin.healing ?? 0), 0) };
    } }
    : duel.moba && entite.mobaLane && carte.id === 'maitre-du-marteau'
      ? { resoudreDegatsSorcier: ({ amount }) => {
        const damage = mobaPerdreVieAdverse(duel, cote, entite.mobaLane, amount);
        for (const impact of damage.voies ?? [damage]) {
          if (impact.ok) signalerRetourMoba({ type: 'degats', laneId: impact.laneId ?? entite.mobaLane, cote, carteId: carte.id, ...impact });
        }
        return { recus: damage.damage ?? 0 };
      } }
      : duel.moba && entite.mobaLane && carte.id === 'braisier-du-souk'
        ? { resoudreDegatsSorcier: ({ amount }) => {
          const damage = mobaPerdreVieAdverse(duel, cote, entite.mobaLane, amount);
          for (const impact of damage.voies ?? [damage]) {
            if (impact.ok) signalerRetourMoba({ type: 'degats', laneId: impact.laneId ?? entite.mobaLane, cote, carteId: carte.id, ...impact });
          }
          return { recus: damage.damage ?? 0 };
        } }
        : duel.moba && entite.mobaLane && carte.id === 'pretre-de-la-bouche'
          ? { mobaLane: entite.mobaLane, surTransfertMoba: (event) => signalerRetourMoba({ type: 'transfert', cote, carteId: carte.id, ...event }) }
          : duel.moba && carte.id === 'passeur-au-masque-de-chacal'
            ? { surEvenementRetourMoba: signalerRetourMoba } : {};
  return { ...(entite?.mobaLane ? { mobaLane: entite.mobaLane } : {}), ...optionsMoba };
}

/** L'Amiral réanimé rejoue son Abordage, son seul effet d'arrivée. Comme les
 * autres arrivées automatiques de Réanimation, la prise est choisie par le
 * moteur ; en MOBA elle reste dans la voie de l'Amiral. */
function rejouerAbordageDeRetour(duel, cote, carte, entite) {
  const victimes = duel[autre(cote)].creatures.filter((candidate) =>
    cibleEffetCreatureAccessible(duel, cote, entite, autre(cote), candidate)
    && (!duel.moba || mobaPartageVoie(duel.moba, candidate.mobaLane, entite.mobaLane))
    && rpgPriseEnCaleLegale(candidate, cardColors(carte), carte.abordage));
  victimes.sort((a, b) => (rpgCoutEntite(b) * 10 + b.atk + b.pv) - (rpgCoutEntite(a) * 10 + a.atk + a.pv));
  if (!victimes[0]) return false;
  prendreEnCale(duel, entite, victimes[0], null, autre(cote));
  return true;
}

function appliquerArriveeDeRetour(duel, cote, carte, entite, options = null) {
  if (carte?.id === 'amiral-des-abysses') return rejouerAbordageDeRetour(duel, cote, carte, entite);
  if (!carte?.arrivee) return false;
  if (!options?.ignorerReponse) journaliserFlashCarte(duel, cote, entite.id, carte.id, 'arrivee');
  // Les retours programmés ont déjà une continuation sérialisable ; la
  // suspendre avant une arrivée sans cible, sans rejouer la présence créée.
  if (duel.transitionRetours && !options?.ignorerReponse && !arriveeCiblePortee(carte)
    && !Number.isFinite(carte.abordage)
    && attendreEffetCreature(duel, cote, carte.id, entite.id, null, 'arrivee', null, null, null,
      { retourAutomatique: true, ...(entite.mobaLane ? { mobaLane: entite.mobaLane } : {}) })) {
    if (!duel.pvp && !duel.moba) {
      const defenseur = autre(cote);
      const repondante = choisirSourceContreIA(duel, defenseur);
      if (repondante) { rpgActiverEffetReponse(duel, defenseur, repondante.id, { reprendre: false }); return true; }
      duel.effetCreatureEnAttente = null;
      duel.fenetreReponse = Boolean(duel.finDeTour || duel.combatDeclare || duel.annonce);
    } else return true;
  }
  let cible = rpgCibleAuto(duel, cote, carte, entite.id);
  // Un retour sans cible légale ne doit pas viser une autre voie par défaut.
  if (duel.moba && arriveeCiblePortee(carte) && !arriveeACibleLegale(duel, cote, carte, entite.id)) cible = null;
  // Les retours automatiques respectent la voie, sauf portée globale
  // explicite, ainsi que toute restriction aux attaquants.
  if (duel.moba && ['eclipse-silencieuse', 'veilleuse-de-la-lune-givree', 'sentinelle-des-sables', 'traqueur-des-nuits-sans-lune'].includes(carte.id)) {
    const enemy = autre(cote);
    cible = duel[enemy].creatures.find((target) => (carte.arrivee?.porteeGlobale || mobaPartageVoie(duel.moba, target.mobaLane, entite.mobaLane))
      && duel.moba.lanes.some((lane) => mobaVoieJouable(duel.moba, enemy, lane.id) && lane.slots[enemy].includes(target.id))
      && !rpgEstProtegee(target, cardColors(carte)) && cibleRespecteCoutMax(carte, target)
      && (carte.arrivee.type !== 'renvoi-ou-destruction' || !siteProtege(target))
      && rpgCibleEmbuscadeLegale(duel, cote, carte, target)
      && (!rpgArriveeExigeAttaquant(duel, carte) || (duel.combatDeclare?.cote === enemy && duel.combatDeclare.attaquants.includes(target.id))))?.id ?? null;
    if (!cible) return false;
  }
  if (duel.moba && carte.id === 'gardienne-du-croissant') {
    cible = duel[cote].creatures.find((target) => !estSite(target) && mobaPartageVoie(duel.moba, target.mobaLane, entite.mobaLane)
      && duel.moba.lanes.some((lane) => mobaVoieJouable(duel.moba, cote, lane.id) && lane.slots[cote].includes(target.id))
      && !rpgEstProtegee(target, cardColors(carte)))?.id ?? null;
    if (!cible) return false;
  }
  if (duel.moba && carte.id === 'la-devoreuse' && !duel[autre(cote)].creatures.some((candidate) => candidate.id === cible)) cible = null;
  if (duel.moba && ['faiseur-de-passage', 'veilleuse-des-citernes'].includes(carte.id) && cible === entite.id) {
    cible = duel[cote].creatures.find((candidate) => candidate.id !== entite.id && (!carte.arrivee?.donneDefenseur || !estSite(candidate)) && !rpgEstProtegee(candidate, cardColors(carte)))?.id ?? null;
  }
  const optionsMoba = optionsArriveeMoba(duel, cote, carte, entite, options);
  if (duel.moba && carte.id === 'oni-de-la-fournaise') {
    const adversaire = autre(cote);
    const cibles = duel[adversaire].creatures.filter((candidate) => !rpgEstProtegee(candidate, cardColors(carte))
      && duel.moba.lanes.some((lane) => lane.active && lane.slots[adversaire].includes(candidate.id)))
      .sort((a, b) => (b.atk + b.def) - (a.atk + a.def)).slice(0, 2).map((candidate) => candidate.id);
    cible = cibles[0] ?? null;
    optionsMoba.ciblesOniMoba = cibles;
  }
  // Une réanimation ou le choix automatique de l'IA ne contourne pas la
  // portée : si son premier choix est trop loin, rechercher une cible légale.
  if (arriveeCiblePortee(carte) && cible !== 'sorcier') {
    const portee = arriveeCiblePortee(carte);
    const candidates = campsDePortee(cote, portee).flatMap((campCible) => duel[campCible].creatures
      .filter((candidate) => cibleEffetCreatureAccessible(duel, cote, entite, campCible, candidate,
        { cibleSoi: Boolean(carte.arrivee?.cibleSoi) })
        && !rpgEstProtegee(candidate, cardColors(carte))
        && !rpgEstProtegeeDesSorts(candidate, cardColors(carte), 'effet-creature')
        && cibleRespecteCoutMax(carte, candidate) && cibleRespecteTypeImprime(carte, candidate)
        && rpgCibleEmbuscadeLegale(duel, cote, carte, candidate)
        && (!rpgArriveeExigeAttaquant(duel, carte) || (duel.combatDeclare?.cote === autre(cote) && duel.combatDeclare.attaquants.includes(candidate.id)))));
    if (!candidates.some((candidate) => candidate.id === cible)) cible = candidates[0]?.id ?? null;
    if (optionsMoba.ciblesOniMoba) optionsMoba.ciblesOniMoba = candidates.slice(0, 2).map((e) => e.id);
  }
  const effetRetour = duel.moba && carte.arrivee.attaquanteSeulement
    ? { ...carte.arrivee, amount: entite.atk } : effetArriveePourCible(carte, cible);
  appliquer(duel, cote, effetRetour, cible,
    entite.id, cardColors(carte), 'effet-creature', carte.id, null, { ...optionsMoba, sourceArrivee: sourceEffetDepuisPresence(duel, cote, entite) });
  journaliserArriveeAuSorcier(duel, carte, cible);
  return true;
}

/** Les dégâts d'arrivée portés au **visage** adverse n'ont pas de ligne à eux
 *  dans `appliquer` (contrairement aux blessures de créature) : le journal
 *  l'écrit ici, pour que le joueur voie d'où viennent les 3 points. */
function journaliserArriveeAuSorcier(duel, carte, cibleId) {
  if (cibleId !== 'sorcier') return;
  const amount = Number(carte?.arrivee?.amount) || 0;
  if (!amount) return;
  duel.log.push(`${carte.name} : ${amount} dégâts ${duel.moba ? 'à la voie adverse' : 'au sorcier adverse'}.`);
}

export function arriveeACibleLegale(duel, cote, carte, entiteId = null, attaquants = null, sourcePrevue = null) {
  // La Dévoreuse vise uniquement une créature adverse dans le mode MOBA.
  const portee = duel.moba && carte?.id === 'la-devoreuse' ? 'ennemi' : arriveeCiblePortee(carte);
  if (!portee) return false;
  // Le sorcier adverse est toujours une cible légale quand l'arrivée le
  // permet : l'effet trouve donc toujours quelqu'un à frapper (le retour de
  // Tenacité, lui aussi, ne se dissipe plus faute de créature).
  if (arriveeViseSorcier(carte)) return true;
  // Un bouclier peut rester sur la créature qui arrive (`cibleSoi`, la Tour
  // de sable) : le joueur peut donc la désigner elle-même. La question
  // ne se pose que pendant la désignation — `entiteId` est alors l'arrivante.
  // Hors de là (validation d'une pose directe, choix de l'IA), elle reste
  // « reste-t-il une AUTRE cible ? », sans quoi le sorcier écarterait une
  // créature pouvant se cibler dès qu’elle est seule.
  if (entiteId && carte?.arrivee?.cibleSoi) {
    const source = duel[cote].creatures.find((entite) => entite.id === entiteId);
    if (source && (carte.arrivee.type === 'exil-temporaire' || !rpgEstProtegee(source, cardColors(carte)))
      && !rpgEstProtegeeDesSorts(source, cardColors(carte), 'effet-creature')) return true;
  }
  const sourceArrivee = duel[cote].creatures.find((e) => e.id === entiteId) ?? sourcePrevue;
  const sourceLane = duel.moba && sourceArrivee?.mobaLane;
  const colonneSource = Boolean(carte?.arrivee?.colonneSource);
  return campsDePortee(cote, portee)
    .some((camp) => duel[camp].creatures.some((entite) => entite.id !== entiteId
      && !(carte?.arrivee?.type === 'silence' && (estSite(entite) || entite.silence))
      && (!sourceArrivee || cibleEffetCreatureAccessible(duel, cote, sourceArrivee, camp, entite, { colonneSource }))
      && (!sourceLane || carte?.arrivee?.porteeGlobale || portee === 'allie' || mobaPartageVoie(duel.moba, entite.mobaLane, sourceLane))
      && (carte?.id !== 'gardienne-du-croissant' || !estSite(entite))
      && (!carte?.arrivee?.donneDefenseur || !estSite(entite))
      && (carte?.arrivee?.type !== 'silence' || (!estSite(entite) && !entite.silence))
      && (!['renvoi-ou-destruction', 'exil-temporaire'].includes(carte.arrivee?.type) || !siteProtege(entite))
      && (carte.arrivee?.type === 'exil-temporaire' || !rpgEstProtegee(entite, cardColors(carte)))
      && !rpgEstProtegeeDesSorts(entite, cardColors(carte), 'effet-creature')
      && cibleRespecteCoutMax(carte, entite)
      && rpgCibleEmbuscadeLegale(duel, cote, carte, entite)
      && (!rpgArriveeExigeAttaquant(duel, carte) || (attaquants ?? (duel.combatDeclare?.cote === autre(cote) ? duel.combatDeclare.attaquants : [])).includes(entite.id))
      && cibleRespecteTypeImprime(carte, entite)));
}

/** Portée de la désignation d'arrivée actuellement ouverte. */
export function rpgCibleArriveeAPortee(duel, cote, cible) {
  const attente = duel?.arriveeEnAttente;
  if (!attente || attente.cote !== cote || attente.interceptionAttaque || armeById(attente.carteId)) return true;
  const source = duel[cote]?.creatures.find((entite) => entite.id === attente.entiteId);
  const carte = duelCardById(attente.carteId);
  const camp = duel[cote]?.creatures.includes(cible) ? cote : autre(cote);
  return cibleEffetCreatureAccessible(duel, cote, source, camp, cible, { cibleSoi: Boolean(carte?.arrivee?.cibleSoi), colonneSource: Boolean(carte?.arrivee?.colonneSource) });
}

/**
 * Le filtre de type imprimé des arrivées ciblées : le Kraken
 * (`destruction-navire`) ne peut désigner qu'une créature dont la ligne de
 * type porte « Navire ». Sans contrainte de type, toute créature convient.
 */
function cibleRespecteTypeImprime(carte, entite) {
  const arrivee = carte?.arrivee;
  if (!arrivee) return true;
  // Le Kraken ne coule que les navires ; les autres effets (le Pilote, qui ne
  // cible pas la table) lisent leur contrainte dans `typeImprime`.
  const type = arrivee.type === 'destruction-navire' ? 'Navire' : arrivee.typeImprime;
  if (!type) return true;
  return cardHasPrintedType(ficheCapacitesEntite(entite), type);
}

/**
 * Pose une créature : paie le sable, arrive en jeu, capacité d'arrivée.
 *
 * `cibleDifferee` — la **désignation sur la table**. Une arrivée qui désigne une
 * cible (voir `arriveeCiblePortee`) demande normalement sa cible *avec* la pose :
 * le moteur refuse la carte tant qu'aucune créature n'est désignée. Quand la page
 * pose d'abord, elle passe `cibleDifferee: true` : la créature entre en jeu,
 * l'arrivée est mise en attente (`duel.arriveeEnAttente`) et la désignation
 * s'ouvre ensuite, sur la table — `rpgResoudreArriveeCiblee` la referme. Une
 * arrivée qui ne désigne rien (ou qui n'a plus de cible légale) se résout, elle,
 * dans les deux cas avec la pose.
 *
 * Les invocations normales ne demandent plus de cartes à remettre au deck.
 * Seule l'Ascension utilise encore des matériaux du plateau.
 *
 * `emplacement` — la **case choisie par le joueur** (0 à 4, mode essai) : la
 * créature entre en jeu sur cette case plutôt que sur la première libre. Une
 * case hors du champ ou déjà occupée refuse la pose (`raison:
 * 'emplacement'`) avant tout paiement — sauf la case de la créature
 * sacrifiée, libérée par la pose elle-même. Sans choix (`null`, l'IA, les
 * effets), la première case libre reste la règle ; hors essai, le choix est
 * ignoré : le champ classique n'a pas de cases.
 */
// L'attaque choisie est identifiée par son attaquant, pas par sa victime :
// plusieurs attaques peuvent viser la même créature.
function attaquesInterceptables(duel, cote, veilleur) {
  const combat = duel.combatDeclare;
  if (!combat || combat.cote !== autre(cote)) return [];
  return (combat.attaquants ?? []).filter((id) => {
    const attaquant = duel[combat.cote].creatures.find((e) => e.id === id);
    const cible = duel[cote].creatures.find((e) => e.id === combat.ciblesAttaque?.[id]);
    return attaquant?.coupRapide && cible && !rpgEstProtegee(veilleur, cardColors(ficheCapacitesEntite(attaquant)));
  });
}

/** Compatibilité des anciens clients : la préparation n’existe plus.
 * Ces appels ne doivent ni engager ni immobiliser une créature sauvegardée. */
export function rpgPeutPreparerContre() { return false; }
export function rpgPreparerContre() { return { ok: false, raison: 'preparation-retiree' }; }

/** Renoncer à l'attaque pour gagner +0/+2. Le renfort sert pendant le tour
 * adverse : il tombe à la fin de celui-ci. */
export function rpgPeutDefendre(duel, cote, entiteId) {
  const e = duel?.[cote]?.creatures?.find((candidate) => candidate.id === entiteId);
  return Boolean(e && !estEtourdie(e) && !estSite(e) && e.pv > 0 && duel.tour === cote
    && ['principale', 'principale2'].includes(duel.phase) && !duel.fin?.gagnant && !duel.fin?.nul && !duel.moba?.winner
    && !duel.fenetreReponse && !duel.finDeTour && !duel.combatDeclare && !duel.arriveeEnAttente && !duel.effetCreatureEnAttente
    && !duel.mobaCreatureEnAttente && !duel.mobaSortEnAttente && !duel.boualemEnAttente && !duel.siteEnAttente
    && !duel.transitionRetours && !duel.mobaRechercheEnAttente && !duel.destructionsEnAttente?.length
    && !duel.defausseEnAttente && !duel.renfortChoixEnAttente && !duel.activationFlashEnAttente && !duel.annonce
    && !duel.moba?.centerChoice && !duel[cote].manaChoixEnAttente && !e.attaquee && e.ready !== false
    // Défendre attend le prochain tour, même avec Rapidité.
    && !e.malInvocation && !e.defensePreparee);
}
export function rpgDefendre(duel, cote, entiteId) {
  if (!rpgPeutDefendre(duel, cote, entiteId)) return { ok: false, raison: 'defense-indisponible' };
  const e = duel[cote].creatures.find((candidate) => candidate.id === entiteId);
  e.defensePreparee = true;
  recalculerEsquive(e);
  e.pvMax = (e.pvMax ?? e.def) + RPG_DEFENSE_BONUS;
  e.def += RPG_DEFENSE_BONUS;
  e.pv += RPG_DEFENSE_BONUS;
  // `tour` désigne le tour dont la fin efface le renfort.
  (duel[cote].bonusTemporaires ??= []).push({ entiteId: e.id, atk: 0, def: RPG_DEFENSE_BONUS, pvDelta: RPG_DEFENSE_BONUS, tour: autre(cote) });
  duel.log.push(`${e.name} se défend : +0/+${RPG_DEFENSE_BONUS} jusqu’à la fin du tour adverse.`);
  journaliserAnimationCombat(duel, { type: 'blocage', cible: { type: 'creature', cote, entiteId: e.id } });
  return { ok: true };
}

/** Cibles d’une réponse à la déclaration d’attaque : l’intercepteur lui-même,
 * ou tout le champ adverse pour l’Orbe (sans portée ni contrainte de voie). */
export function rpgCiblesReponseAttaque(duel, cote, entiteId) {
  const source = duel?.[cote]?.creatures.find(e => e.id === entiteId);
  const carte = source && ficheCapacitesEntite(source);
  if (!carte?.activation?.reponseAttaque) return [];
  if (carte.activation.effet.type === 'redirection-attaque') {
    const combat = duel.combatDeclare;
    const attaque = combat?.cibleIndividuelle;
    const attaquant = duel[autre(cote)]?.creatures.find(e => e.id === combat?.attaquants?.[0]);
    const cible = duel[cote].creatures.find(e => e.id === attaque?.cibleId);
    return reponseAttaqueOuverte(duel, cote) && combat.attaquants.length === 1
      && !attaque?.interrompueParEmbuscade && attaquant?.pv > 0 && attaquant.distance && !estEtourdie(attaquant)
      && cible?.pv > 0 && !estSite(cible) && cible.id !== source.id
      && source.pv > 0 && !rpgEstProtegee(source, cardColors(ficheCapacitesEntite(attaquant)))
      ? [source.id] : [];
  }
  return (duel[autre(cote)]?.creatures ?? []).filter(e => e.pv > 0 && !estSite(e)
    && rpgCibleActivationVisible(e) && !rpgEstProtegee(e, cardColors(carte))
    && !rpgEstProtegeeDesSorts(e, cardColors(carte), 'effet-creature'))
    .map(e => e.id);
}
/** Cible d'un piège de réponse : en priorité la créature qui attaque. */
export function rpgChoisirCibleReponseAttaque(duel, cote, entiteId) {
  const ids = new Set(rpgCiblesReponseAttaque(duel, cote, entiteId));
  if (ids.has(entiteId)) return entiteId;
  // Piège : la boule/l'effet vise d'abord la créature qui a déclaré l'attaque.
  const attaquants = new Set(duel.combatDeclare?.attaquants ?? []);
  const attaquant = duel[autre(cote)].creatures.find(e => ids.has(e.id) && attaquants.has(e.id));
  if (attaquant) return attaquant.id;
  const score = e => (e.pv <= 3 ? 100 : 0) + e.atk;
  return duel[autre(cote)].creatures.filter(e => ids.has(e.id)).sort((a, b) => score(b) - score(a))[0]?.id ?? null;
}

/** Déclenche automatiquement les pièges de réponse à une attaque déclarée. */
export function rpgDeclencherReponsesAttaqueAuto(duel, cote) {
  const resultats = [];
  for (let i = 0; i < 12; i++) {
    if (!reponseAttaqueOuverte(duel, cote)) break;
    const source = rpgEffetsReponseDisponibles(duel, cote)
      .find((e) => ficheCapacitesEntite(e)?.activation?.reponseAttaque);
    if (!source) break;
    const cibleId = rpgChoisirCibleReponseAttaque(duel, cote, source.id);
    if (!cibleId) break;
    const res = rpgActiverEffetReponse(duel, cote, source.id, { cibleId });
    if (!res?.ok) break;
    resultats.push({ ...res, sourceId: source.id });
    // Rouvrir la fenêtre pour les pièges suivants (l'attaque est toujours déclarée).
    if (duel.combatDeclare && !duel.effetCreatureEnAttente) duel.fenetreReponse = true;
    if (res.redirection) break;
  }
  // Laisser la fenêtre ouverte tant que l'attaque attend sa résolution.
  if (duel.combatDeclare && !duel.effetCreatureEnAttente) duel.fenetreReponse = true;
  return resultats;
}
function reponseAttaqueOuverte(duel, cote) {
  return Boolean(duel.combatDeclare?.cote === autre(cote) && duel.fenetreReponse
    && !duel.annonce && !duel.effetCreatureEnAttente && !duel.mobaCreatureEnAttente && !duel.mobaSortEnAttente);
}

/** Une interception imposée ne redevient pas un choix de portée normal.
 * Une disparition, une immunité ou un attaquant neutralisé annulent toutefois la frappe. */
export function rpgRedirectionAttaqueEncoreLegale(duel, cote, attaquantId, cibleId) {
  const combat = duel?.combatDeclare;
  const attaquant = duel?.[cote]?.creatures.find(e => e.id === attaquantId);
  const cible = duel?.[autre(cote)]?.creatures.find(e => e.id === cibleId);
  return Boolean(combat?.cote === cote && combat.attaquants?.[0] === attaquantId
    && combat.cibleIndividuelle?.redirigeePar === cibleId && combat.cibleIndividuelle.cibleId === cibleId
    && attaquant?.pv > 0 && attaquant.distance && !estEtourdie(attaquant) && cibleAttaquePermiseDefenseur(attaquant)
    && cible?.pv > 0 && !estSite(cible) && peutViserEnCombat(attaquant, cible)
    && !rpgEstProtegee(cible, cardColors(ficheCapacitesEntite(attaquant))));
}

/** Une cible de zone n'est qu'un point d'ancrage, jamais une désignation
 * personnelle. Les deux cibles explicites d'un sort restent des cibles. */
function annonceVisePersonnellement(duel, annonce, carte, entiteId) {
  if (![annonce.cibleId, annonce.cibleSecondaireId, annonce.cibleAllieeId].includes(entiteId)) return false;
  const creature = annonce === duel.effetCreatureEnAttente;
  const activation = creature && annonce.type === 'activation' ? rpgCarteEvolution(carte, annonce.sourceActivation ?? duel[annonce.cote].creatures.find(e => e.id === annonce.entiteId))?.activation : null;
  const effet = creature ? (activation?.effet ?? carte[annonce.type]) : carte.effet;
  return Boolean(effet) && !annonce.zone && !rpgSortViseUneZone({ effet })
    && !zoneFormeCarte(creature ? activation?.zoneCarteId ?? activation?.sortAssocie ?? carte.id : carte.id)
    && !effet.zoneAttaqueSource && !effet.zoneAttaque && !effet.porteeMelee && !effet.colonneSource;
}

/** Réponse directe sans préparation, même après une attaque ou dès l’arrivée.
 * L’étourdissement, les coûts et la limite d’utilisation restent applicables. */
export function rpgEffetsReponseDisponibles(duel, cote) {
  if (!duel?.fenetreReponse || !duel[cote] || duel.arriveeEnAttente
    || duel.renfortChoixEnAttente || duel.defausseEnAttente || duel.destructionsEnAttente?.length
    || duel.mobaRechercheEnAttente || duel.siteEnAttente || duel.boualemEnAttente
    || duel.moba?.centerChoice || duel.moba?.winner || duel.fin?.gagnant || duel.fin?.nul) return [];
  if (duel.activationFlashEnAttente) return [];
  if (reponseAttaqueOuverte(duel, cote)) return duel[cote].creatures.filter(entite => {
    const activation = ficheCapacitesEntite(entite)?.activation;
    return !entite.silence && activation?.reponseAttaque && entite.pv > 0 && !estEtourdie(entite)
      && rpgActivationRechargeRestante(entite) === 0
      && rpgPeutPayer(duel[cote], coutActivation(activation))
      && rpgCiblesReponseAttaque(duel, cote, entite.id).length > 0;
  });
  const annonce = duel.effetCreatureEnAttente ?? (duel.moba ? (duel.mobaCreatureEnAttente ?? duel.mobaSortEnAttente) : duel.annonce);
  if (!annonce || annonce.cote === cote) return [];
  const carte = cardById(annonce.carteId);
  if (!carte) return [];
  return duel[cote].creatures.filter((entite) => {
    const activation = ficheCapacitesEntite(entite)?.activation;
    return !entite.silence && !estEtourdie(entite) && entite.pv > 0 && activation?.effet?.type === 'contresort'
      && rpgActivationRechargeRestante(entite) === 0
      && rpgPeutPayer(duel[cote], coutActivation(activation))
      && (!activation.effet.cibleSoiSeulement || annonceVisePersonnellement(duel, annonce, carte, entite.id))
      && (annonce === duel.effetCreatureEnAttente
        ? (['effet-creature', 'sort-ou-effet-creature'].includes(activation.effet.cible) && ['arrivee', 'activation', 'destruction'].includes(annonce.type))
          || (['activation', 'sort-ou-activation'].includes(activation.effet.cible) && annonce.type === 'activation')
        : !['effet-creature', 'activation'].includes(activation.effet.cible) && contreCorrespond(activation.effet, carte));
  });
}

/** Active la créature explicitement : une annonce courante est indispensable. */
export function rpgActiverEffetReponse(duel, cote, entiteId, { reprendre = true, cibleId = null } = {}) {
  const entite = rpgEffetsReponseDisponibles(duel, cote).find((e) => e.id === entiteId);
  if (!entite) return { ok: false, raison: 'reponse-indisponible' };
  const carteReponse = ficheCapacitesEntite(entite);
  if (carteReponse.activation?.reponseAttaque) {
    const redirection = carteReponse.activation.effet.type === 'redirection-attaque';
    if (redirection && cibleId === null) cibleId = entiteId;
    if (typeof cibleId !== 'string' || !rpgCiblesReponseAttaque(duel, cote, entiteId).includes(cibleId))
      return { ok: false, raison: 'cible' };
    const activation = carteReponse.activation;
    payer(duel, cote, coutActivation(activation));
    rpgConsommerInfiltration(entite);
    rpgMarquerActivationUtilisee(entite);
    entite.aActiveEffetCeTour = true;
    entite.reponseEngagee = true;
    entite.ready = false;
    journaliserFlashCarte(duel, cote, entiteId, carteReponse.id, 'reponse');
    duel.log.push(`${entite.name} répond à la déclaration d’attaque avec ${activation.nom}.`);
    if (redirection) {
      const combat = duel.combatDeclare;
      const cibleOriginaleId = combat.cibleIndividuelle.cibleId;
      // Modifier la même déclaration : aucun nouveau choix de cible ni d’attaque.
      combat.cibleIndividuelle.cibleId = entiteId;
      combat.cibleIndividuelle.redirigeePar = entiteId;
      combat.ciblesAttaque = { ...combat.ciblesAttaque, [combat.attaquants[0]]: entiteId };
      const bonus = activation.effet.def;
      entite.def += bonus;
      entite.pv += bonus;
      entite.pvMax = (entite.pvMax ?? entite.def - bonus) + bonus;
      (duel[cote].bonusTemporaires ??= []).push({ entiteId, atk: 0, def: bonus, pvDelta: bonus, tour: duel.tour });
      duel.log.push(`${entite.name} redirige l’attaque sur lui et gagne +0/+${bonus} jusqu’à la fin du tour.`);
      journaliserAnimationCombat(duel, { type: 'blocage', redirection: true, cible: { type: 'creature', cote, entiteId } });
      projectilesActivation(duel, cote, entiteId, 'interception', [{ type: 'creature', cote, entiteId }]);
      rpgActionsEtat(duel);
      return { ok: true, reponseAttaque: true, redirection: true, cibleId, cibleOriginaleId, carteId: carteReponse.id };
    }
    projectilesActivation(duel, cote, entiteId, carteReponse.id === 'archonte-du-sablier-noir' ? 'orbe-chaos' : 'degats',
      [{ type: 'creature', cote: autre(cote), entiteId: cibleId }]);
    appliquer(duel, cote, activation.effet, cibleId, entiteId, cardColors(carteReponse), 'effet-creature', carteReponse.id,
      autre(cote), { ciblageActivation: true, activationAssociee: true, toutesVoies: true });
    rpgActionsEtat(duel);
    return { ok: true, reponseAttaque: true, cibleId, carteId: carteReponse.id };
  }
  const annonce = duel.effetCreatureEnAttente ?? (duel.moba ? (duel.mobaCreatureEnAttente ?? duel.mobaSortEnAttente) : duel.annonce);
  const activation = ficheCapacitesEntite(entite).activation;
  const cibleReponse = annonce.entiteId && duel[annonce.cote]?.creatures.some((candidate) => candidate.id === annonce.entiteId)
    ? { type: 'creature', cote: annonce.cote, entiteId: annonce.entiteId }
    : { type: 'sorcier', cote: annonce.cote };
  if (annonce === duel.effetCreatureEnAttente) {
    payer(duel, cote, coutActivation(activation));
    rpgConsommerInfiltration(entite);
    journaliserFlashCarte(duel, cote, entite.id, entite.carteId, 'reponse');
    rpgMarquerActivationUtilisee(entite);
    entite.aActiveEffetCeTour = true;
    entite.reponseEngagee = true;
    entite.contrePrepare = false;
    entite.ready = false;
    duel.effetCreatureEnAttente = null;
    duel.fenetreReponse = Boolean(duel.finDeTour || duel.combatDeclare || duel.annonce || duel.mobaCreatureEnAttente || duel.mobaSortEnAttente);
    projectilesActivation(duel, cote, entiteId, 'contre', [cibleReponse]);
    for (let i = 0; i < (activation.effet.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
    duel.log.push(`${entite.name} contre l’effet de ${cardById(annonce.carteId)?.name ?? 'la créature'} ; cet effet ne se résout pas.`);
    if (reprendre) { traiterEffetsMortEnFile(duel); reprendreTransitionRetours(duel); }
    return { ok: true, contre: true, effetContre: true };
  }
  const resultat = contrerAnnonce(duel, cote, { id: entite.carteId, name: entite.name, effet: activation.effet }, annonce, entite);
  return resultat;
}

// En duel solo, les effets réponse se déclenchent automatiquement (pièges).
function choisirEffetReponseIA(duel, annonce, defenseur = 'sorcier') {
  if (duel.pvp || duel.moba || duel.annonce || duel.fenetreReponse) return null;
  duel.annonce = annonce;
  duel.fenetreReponse = true;
  const source = choisirSourceContreIA(duel, defenseur);
  const resultat = source ? rpgActiverEffetReponse(duel, defenseur, source.id) : null;
  duel.annonce = null;
  duel.fenetreReponse = false;
  return resultat?.ok ? resultat : null;
}

export function rpgJouerCreature(duel, cote, carteId, cibleId = null, { cibleDifferee = false, sacrificeId = null, sacrificeIds = null, emplacement = null, attaquants = null, attendreReponseEffet = false, resoudreSoinSorcier = null, resoudreDegatsSorcier = null, onEntitePlacee = null, peutPlacerApresSacrifices = null, annoncerCreatureMoba = null, resoudreCreatureMoba = false, invocationSpecialeMoba = false, annonceContree = null, annonceCreatureMobaOrigine = null, choixCoutInvocation = null, choixCoutAuto = false, invocationNormale = false, retourIds = null, defausseIds = null, remplacerSiteId = null, zone = null } = {}) {
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  const camp = duel[cote];
  if (!camp) return { ok: false, raison: 'camp' };
  // Le sceau du Pilote se lit **avant** la pose : il arme cette créature-ci,
  // et le Pilote lui-même ne peut pas profiter du sceau qu’il va poser.
  const carte = duelCardById(carteId);
  // Un Site n'est pas une créature : il ne consomme pas la prochaine Lettre.
  const prochainAbordageOffert = carte?.kind !== 'site' && Boolean(camp.prochaineArriveeAbordage);
  const prochainAbordageSeuilPlein = prochainAbordageOffert && Boolean(camp.prochaineArriveeAbordageSeuilPlein);
  if (!carte) return { ok: false, raison: 'inconnue' };
  const siteHorsChamp = carte.kind === 'site' && !duel.moba;
  const attenteMoba = duel.moba && resoudreCreatureMoba && duel.mobaCreatureEnAttente;
  const dejaPayee = Boolean(attenteMoba && attenteMoba.cote === cote && attenteMoba.carteId === carteId
    && emplacement === attenteMoba.emplacement);
  const ascension = estCarteAscension(carte);
  const zoneSource = camp[zoneDeJeu(carte)] ?? [];
  if (!dejaPayee && !zoneSource.includes(carteId)) return { ok: false, raison: ascension ? 'pas-en-reserve' : 'pas-en-main' };
  if (ascension && !timingAscensionValide(duel, cote, { resolutionMoba: dejaPayee })) return { ok: false, raison: 'ascension-timing' };
  // L'IA répond directement à la pose du joueur (sans annonce stockée). Cette
  // voie interne est réservée à sa réponse PvE, et ne crée pas de fenêtre PvP.
  const reponseIA = carte.contreAnnonceCreature && annonceContree && !duel.pvp && !duel.moba
    && cote === 'sorcier' && duel.tour === 'joueur' && !duel.annonce
    && annonceContree.cote === 'joueur'
    && (estCarteAscension(annonceContree.carteId) ? duel.joueur.reserveAscension : duel.joueur.main)?.includes(annonceContree.carteId);
  if (duel.tour !== cote) return { ok: false, raison: 'pas-votre-tour' };
  // La rangée visée par l'arrivée se désigne à la pose. Sans elle (IA, retour
  // en jeu), le moteur prend la plus rentable.
  const campZone = campDeZoneImpose(carte.arrivee, cote);
  if (zone && (duel.moba || !arriveeChoisitRangee(carte) || zone.forme !== 'rangee' || !zoneValide(zone)
    || (campZone && zone.camp !== campZone))) return { ok: false, raison: 'zone' };
  if (annonceContree && !reponseIA) return { ok: false, raison: 'timing' };
  const annonceReponse = reponseIA ? annonceContree : duel.annonce;
  // Le MOBA réserve la créature annoncée et la retire de la main après
  // paiement. Le Sorcier répond à cette réserve, pas à une seconde copie.
  const contreCreatureMoba = Boolean(duel.moba && carte.id === 'sorcier-du-ressac-noir'
    && annonceCreatureMobaOrigine && annonceCreatureMobaOrigine.cote === autre(cote)
    && (annonceCreatureMobaOrigine === duel.mobaCreatureEnAttente || annonceCreatureMobaOrigine === attenteMoba?.origineCreature));
  if (duel.moba && annonceCreatureMobaOrigine) return { ok: false, raison: 'pas-votre-tour' };
  if (duel.moba && invocationSpecialeMoba && !dejaPayee
    && !rpgInvocationSpecialeSurSonTour(duel, cote, carte)) return { ok: false, raison: 'condition-embuscade' };
  if (!contreCreatureMoba && !(duel.moba && invocationSpecialeMoba)
    && !rpgConditionEmbuscadeRemplie(duel, cote, carte, annonceReponse)) return { ok: false, raison: 'condition-embuscade' };
  const attaquantsArrivee = duel.combatDeclare?.cote === autre(cote) ? duel.combatDeclare.attaquants : (attaquants ?? []);
  if (rpgArriveeExigeAttaquant(duel, carte) && cibleId && !attaquantsArrivee.includes(cibleId)) return { ok: false, raison: 'cible' };
  // Les anciens paramètres de retour au deck sont ignorés pour une pose normale.
  // Les matériaux d'Ascension restent des créatures à sacrifier.
  const idsRetour = ascension ? ([sacrificeIds, sacrificeId ? [sacrificeId] : null]
    .find((liste) => Array.isArray(liste) && liste.length > 0) ?? (dejaPayee ? attenteMoba?.sacrificeIds ?? [] : [])) : [];
  const retourDemande = ascension && idsRetour.length > 0;
  const invocationNormaleChoisie = Boolean(invocationNormale);
  const nombreRetours = ascension ? sacrificesInvocation(carte) : 0;
  if (!dejaPayee && limiteTourSite(duel, carte, cote)) return { ok: false, raison: 'tour-insuffisant' };
  if (siteHorsChamp) {
    const precedent = camp.creatures.find((entite) => estSite(entite)
      && Boolean(duelCardById(entite.carteId)?.structure) === Boolean(carte.structure));
    if (precedent) {
      if (cote === 'sorcier' && duel.tour === cote) remplacerSiteId = precedent.id;
      if (remplacerSiteId !== precedent.id || duel.tour !== cote
        || !['principale', 'principale2'].includes(duel.phase)
        || duel.fin?.gagnant || duel.fin?.nul || duel.fenetreReponse || duel.finDeTour
        || duel.combatDeclare || duel.arriveeEnAttente || duel.effetCreatureEnAttente
        || duel.destructionsEnAttente?.length || duel.siteEnAttente) {
        return { ok: false, raison: 'site-slot-occupe' };
      }
    }
  }
  // L'ancienne limite est conservée comme interface de compatibilité.
  const limiteInvocation = !dejaPayee
    && limiteInvocationMoba(duel, cote, carte, invocationSpecialeMoba, invocationNormaleChoisie ? false : undefined);
  if (limiteInvocation) return { ok: false, raison: limiteInvocation };
  let sacrifices = [];
  const retours = [];
  if (ascension) {
    if (retourDemande) {
      sacrifices = idsRetour.map(id => camp.creatures.find(e => e.id === id));
      if (sacrifices.some(e => !e || estSite(e))) return { ok: false, raison: 'sacrifice', nombreSacrifices: nombreRetours };
    } else {
      if (cote !== 'sorcier' || duel.pvp) return { ok: false, raison: 'sacrifice-requis', nombreSacrifices: nombreRetours };
      sacrifices = (combinaisonsAscension(camp, carte)[0] ?? []).slice();
    }
    if (sacrifices.length !== nombreRetours) return { ok: false, raison: 'sacrifice-requis', nombreSacrifices: nombreRetours };
    const recette = validerMateriauxAscension(camp, carte, sacrifices.map((e) => e.id));
    if (!recette.ok) return recette;
  }
  if (!siteHorsChamp && duel.modeMana === RPG_MODE_MANA_ESSAI
    && camp.creatures.filter((entite) => !estSite(entite)).length - sacrifices.length >= champMax(duel)) {
    return { ok: false, raison: 'champ-plein' };
  }
  // Une invocation sans case sur sa ligne est refusée avant paiement.
  // Vérifier aussi l'occupation physique des anciennes sauvegardes : une
  // créature adverse peut encore s'y trouver, mais ne sera pas repoussée.
  if (!siteHorsChamp && lignesActives(duel)) {
    const sansIds = sacrifices.map((e) => e.id);
    const libres = casesLibresPour(camp, carte, champMax(duel), sansIds);
    const ouvertes = casesPoseOuvertes(duel, cote, sansIds, carte);
    if (!libres.some((index) => ouvertes.includes(index))) return { ok: false, raison: 'champ-plein' };
  }
  const sacrifice = sacrifices[0] ?? null;
  // La case choisie se valide tôt, comme le sacrifice : hors du champ ou
  // déjà occupée (par une autre que la victime du sacrifice), la pose est
  // refusée avant paiement et sans rien changer à la table.
  let emplacementChoisi = !siteHorsChamp && duel.modeMana === RPG_MODE_MANA_ESSAI && emplacement !== null && emplacement !== undefined
    ? emplacement
    : null;
  if (emplacementChoisi !== null) {
    if (!Number.isInteger(emplacementChoisi)
      || emplacementChoisi < 0 || emplacementChoisi >= champMax(duel)) {
      return { ok: false, raison: 'emplacement' };
    }
    // Une case du front n'est pas une erreur : elle est ignorée, et la pose se
    // rabat sur la première case libre de l'arrière (`placerDansEmplacement`).
    if (lignesActives(duel) && !caseChoisissable(carte, emplacementChoisi)) emplacementChoisi = null;
    const occupation = emplacementChoisi === null ? null : occupationDeCase(duel, cote, emplacementChoisi);
    const occupant = occupation?.occupant ?? null;
    // Une case occupée ne se libère que par un sacrifice choisi.
    if ((occupant && !sacrifices.some(e => e.id === occupant.id))
      || (lignesActives(duel) && emplacementChoisi !== null && !casesPoseOuvertes(duel, cote, sacrifices.map(e => e.id), carte).includes(emplacementChoisi))) {
      return { ok: false, raison: 'emplacement' };
    }
  }
  // La portée d'une cible désignée directement se vérifie avant paiement,
  // depuis la case que la créature prendra effectivement.
  const sansSacrifices = sacrifices.map((e) => e.id);
  let casePrevue = emplacementChoisi;
  if (casePrevue === null && sacrifice && lignesActives(duel)) {
    const colonne = positionDe(sacrifice, cote)?.colonne;
    const base = ligneDePose(carte) === RPG_LIGNE_FOND ? RPG_LIGNES_CASES : ligneDePose(carte) === RPG_LIGNE_FRONT ? 0 : null;
    const souhait = Number.isInteger(colonne) && base !== null ? base + colonne : null;
    if (souhait !== null && casesLibresPour(camp, carte, champMax(duel), sansSacrifices).includes(souhait)
      && casesPoseOuvertes(duel, cote, sansSacrifices, carte).includes(souhait)) casePrevue = souhait;
  }
  if (!siteHorsChamp && casePrevue === null && duel.modeMana === RPG_MODE_MANA_ESSAI) {
    const libres = casesLibresPour(camp, carte, champMax(duel), sansSacrifices);
    casePrevue = lignesActives(duel)
      ? libres.find((i) => casesPoseOuvertes(duel, cote, sansSacrifices, carte).includes(i)) ?? null
      : libres[0] ?? null;
  }
  if (!siteHorsChamp && casePrevue === null && duel.modeMana !== RPG_MODE_MANA_ESSAI) {
    const indexVictime = sacrifice ? camp.creatures.findIndex((e) => e.id === sacrifice.id) : -1;
    casePrevue = indexVictime < 0 ? camp.creatures.length - sacrifices.length : Math.min(indexVictime, camp.creatures.length - sacrifices.length);
  }
  const voiePrevue = duel.moba && Number.isInteger(casePrevue)
    ? (casePrevue < 2 ? 'left' : casePrevue === 2 ? 'center' : 'right') : null;
  const sourcePrevue = { id: '__arrivee__', carteId, emplacement: casePrevue, largeurCases: largeurCarteDuel(duel, carte),
    distance: Boolean(carte.distance), coupRapide: Boolean(carte.coupRapide),
    ...(voiePrevue ? { mobaLane: mobaVoieCombat(duel.moba, cote, voiePrevue) } : {}) };
  if (cibleId && cibleId !== 'sorcier' && arriveeCiblePortee(carte)) {
    const campCible = duel[cote].creatures.some((e) => e.id === cibleId) ? cote : autre(cote);
    const cible = duel[campCible].creatures.find((e) => e.id === cibleId);
    if (cible && !cibleEffetCreatureAccessible(duel, cote, sourcePrevue, campCible, cible, { colonneSource: Boolean(carte.arrivee?.colonneSource) })) return { ok: false, raison: 'portee' };
  }
  if (cibleId && arriveeCiblePortee(carte)) {
    const cibleArrivee = [...duel.joueur.creatures, ...duel.sorcier.creatures].find((candidate) => candidate.id === cibleId);
    if (cibleArrivee && rpgEstProtegeeDesSorts(cibleArrivee, cardColors(carte), 'effet-creature')) return { ok: false, raison: 'protection' };
  }
  if (carte.arrivee?.type === 'combat' || (carte.arrivee?.type === 'degats' && carte.arrivee.cible === 'creature')) {
    // Une arrivée qui désigne une créature (duel du Cavalier, lance de givre de
    // la Valkyrie, gueule du Bakunawa) exige sa cible tant qu'il reste une
    // créature adverse à viser : la pose sans désignation est refusée — sauf
    // quand la page pose la créature d'abord (`cibleDifferee`), la désignation
    // suivant alors sur la table.
    //
    // Le Maître du marteau peut, lui, frapper **le sorcier adverse** : le
    // visage est alors une cible comme une autre (`'sorcier'`, le même jeton
    // que les magies « créature ou sorcier »).
    if (cibleId === 'sorcier') {
      if (!arriveeViseSorcier(carte)) return { ok: false, raison: 'cible' };
    } else {
      const adversaires = duel[autre(cote)].creatures;
      const cible = adversaires.find((entite) => entite.id === cibleId);
      if (cibleId && !cible) return { ok: false, raison: 'cible' };
      if (cible && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
      // Sans désignation, la pose n'est refusée que s'il reste une cible
      // légale — créature, ou sorcier quand la carte le permet.
      if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, attaquantsArrivee, sourcePrevue)) {
        return { ok: false, raison: 'cible' };
      }
    }
  }
  if (carte.arrivee?.type === 'gel' && carte.arrivee.cible === 'creature') {
    // Le Corbeau de givre : le cri désigne une créature adverse, et le froid
    // ne mord que sous son seuil de coût (`coutMax`). Sans désignation, la
    // pose n'est refusée que s'il reste une cible légale — la page désigne
    // alors sur la table (`cibleDifferee`).
    const adversaires = duel[autre(cote)].creatures;
    const cible = adversaires.find((entite) => entite.id === cibleId);
    if (cibleId && !cible) return { ok: false, raison: 'cible' };
    if (cible && !cibleRespecteCoutMax(carte, cible)) return { ok: false, raison: 'cible' };
    if (cible && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, null, sourcePrevue)) {
      return { ok: false, raison: 'cible' };
    }
  }
  if (carte.arrivee?.type === 'destruction-cible') {
    // Les sacrifices quittent le champ avant l'arrivée : ils ne sont donc ni
    // des cibles possibles, ni une raison d'exiger une désignation.
    const vueApresSacrifices = carte.arrivee.portee === 'tous'
      ? { ...duel, [cote]: { ...camp, creatures: camp.creatures.filter((e) => !sacrifices.includes(e)) } }
      : duel;
    const cible = campsDePortee(cote, arriveeCiblePortee(carte))
      .flatMap((campCible) => vueApresSacrifices[campCible].creatures).find((e) => e.id === cibleId);
    if (cibleId && (!cible || !cibleRespecteCoutMax(carte, cible))) return { ok: false, raison: 'cible' };
    if (cible && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(vueApresSacrifices, cote, carte, null, null, sourcePrevue)) return { ok: false, raison: 'cible' };
  }
  if (carte.arrivee?.type === 'destruction-navire') {
    // Le Kraken ne désigne qu'un navire adverse : une créature d'un autre
    // type, protégée ou absente, rend la désignation illégale. Sans navire
    // sur la table, l'arrivée se résout seule et ne coule rien.
    const adversaires = duel[autre(cote)].creatures;
    const cible = adversaires.find((entite) => entite.id === cibleId);
    if (cibleId && !cible) return { ok: false, raison: 'cible' };
    if (cible && !cibleRespecteTypeImprime(carte, cible)) return { ok: false, raison: 'cible' };
    if (cible && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
    if (cible && rpgEstProtegeeDesSorts(cible, cardColors(carte), 'effet-creature')) return { ok: false, raison: 'protection' };
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, null, sourcePrevue)) {
      return { ok: false, raison: 'cible' };
    }
  }
  if (carte.arrivee?.type === 'exil') {
    const creatures = campsDePortee(cote, arriveeCiblePortee(carte)).flatMap((campCible) => duel[campCible].creatures);
    const cible = creatures.find((entite) => entite.id === cibleId);
    if (cibleId && !cible) return { ok: false, raison: 'cible' };
    if (cible && !cibleRespecteCoutMax(carte, cible)) return { ok: false, raison: 'cible' };
    if (cible && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, null, sourcePrevue)) {
      return { ok: false, raison: 'cible' };
    }
  }
  // L'Abordage à l'arrivée : une cible désignée d'avance doit être une
  // prise légale (créature adverse, pas un jeton ni une figure, coût ≤
  // seuil) — sinon la pose est refusée, comme pour l'exil. Sans désignation
  // (la page pose d'abord, l'IA ne désigne pas), la prize se choisit après
  // la pose : la table s'allume ou l'IA pioche seule.
  const seuilAbordagePose = seuilAbordage(carte, camp, prochainAbordageOffert, prochainAbordageSeuilPlein);
  if (seuilAbordagePose !== null && cibleId && !arriveeCiblePortee(carte)) {
    const cibleVisee = duel[autre(cote)].creatures.find((candidate) => candidate.id === cibleId);
    if (!cibleVisee || !cibleEffetCreatureAccessible(duel, cote, sourcePrevue, autre(cote), cibleVisee)
      || !rpgPriseEnCaleLegale(cibleVisee, cardColors(carte), seuilAbordagePose)) {
      return { ok: false, raison: 'cible' };
    }
  }

  if (carte.arrivee?.type === 'retour-main' && carte.arrivee.adverseSeulement) {
    const cible = duel[autre(cote)].creatures.find((entite) => entite.id === cibleId);
    if (cibleId && !cible) return { ok: false, raison: 'cible' };
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, null, sourcePrevue)) return { ok: false, raison: 'cible' };
  }
  if (carte.arrivee?.type === 'renvoi-ou-destruction') {
    const cible = duel[autre(cote)].creatures.find((entite) => entite.id === cibleId);
    if (cibleId && (!cible || siteProtege(cible) || !rpgCibleEmbuscadeLegale(duel, cote, carte, cible)
      || rpgEstProtegee(cible, cardColors(carte)))) return { ok: false, raison: 'cible' };
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, null, sourcePrevue)) return { ok: false, raison: 'cible' };
  }
  if (carte.arrivee?.type === 'retour-main' && cibleId) {
    const cible = duel[autre(cote)].creatures.find((entite) => entite.id === cibleId)
      ?? duel[cote].creatures.find((entite) => entite.id === cibleId);
    if (!cible) return { ok: false, raison: 'cible' };
    // Le Rebond borné (le cavalier sans nom : coût 4 ou moins) refuse une cible
    // hors seuil, comme l'exil du Père des corbeaux — `cibleRespecteCoutMax`
    // ne mord que si la fiche porte un `coutMax`/`coutMin`.
    if (!cibleRespecteCoutMax(carte, cible)) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  if (['debuff', 'empeche-blocage', 'donne', 'exil-temporaire'].includes(carte.arrivee?.type)
    || (carte.arrivee?.type === 'bouclier' && carte.arrivee.choisirCible)
    || (carte.arrivee?.type === 'soin-creatures' && carte.arrivee.choisirCible)) {
    // Une arrivée qui marque une créature (le venin de la Vipère, la lune de
    // Bakunawa, le passage ouvert du Faiseur) exige sa cible comme le duel
    // d'un Jarl — la portée dit quel camp, la protection garde ses droits.
    const portee = arriveeCiblePortee(carte);
    const creatures = campsDePortee(cote, portee).flatMap((camp) => duel[camp].creatures);
    const cible = creatures.find((entite) => entite.id === cibleId);
    if (cibleId && (!cible || ((carte.arrivee?.type === 'exil-temporaire' && siteProtege(cible)) || (carte.arrivee?.donneDefenseur && estSite(cible))))) return { ok: false, raison: 'cible' };
    if (cible && carte.arrivee?.type !== 'exil-temporaire' && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
    // Une cible n’est obligatoire que si l’arrivée peut réellement l’atteindre
    // depuis la case de pose. Un allié lointain ne doit pas faire refuser la
    // Guetteuse après une annonce validée sans cible (puis réannoncée en boucle).
    if (!cibleId && !cibleDifferee && arriveeACibleLegale(duel, cote, carte, null, null, sourcePrevue)) {
      return { ok: false, raison: 'cible' };
    }
  }
  if (!dejaPayee && !rpgPeutPayer(camp, carte)) return { ok: false, raison: 'mana' };
  // Aucun ancien paramètre ne transforme une pose en invocation spéciale.
  const invocationSpeciale = false;
  const coutSpecial = invocationSpeciale && MOBA_EMBUSCADES_IMPRIMEES[carteId]?.cout;
  const choixCout = coutSpecial && choixCoutInvocation === null && (choixCoutAuto || (!duel.moba && !duel.pvp && cote === 'sorcier'))
    ? rpgCandidatsCoutInvocationSpeciale(duel, cote, carteId)[0] : choixCoutInvocation;
  if (coutSpecial && choixCout == null) return { ok: false, raison: 'choix-cout-requis' };
  if (coutSpecial && !rpgCoutInvocationSpecialeDisponible(duel, cote, carteId, choixCout)) return { ok: false, raison: 'choix-cout-invalide' };
  if (!dejaPayee && duel.moba && annoncerCreatureMoba) {
    payer(duel, cote, carte);
    marquerInvocationMoba(duel, cote, carte, invocationSpeciale, invocationSpeciale);
    if (invocationSpeciale) rpgPayerCoutInvocationSpeciale(duel, cote, carteId, choixCout);
    zoneSource.splice(zoneSource.indexOf(carteId), 1);
    duel.mobaCreatureEnAttente = { cote, carteId, emplacement, sacrificeIds: sacrifices.map(e => e.id), retourIds: retours, invocationSpecialeMoba, ...annoncerCreatureMoba };
    duel.fenetreReponse = true;
    duel.log.push(`${carte.name} est annoncée en ${annoncerCreatureMoba.nomVoie}, emplacement ${annoncerCreatureMoba.slot + 1}.`);
    return { ok: true, creatureEnAttente: true };
  }
  // L'IA du duel classique peut répondre avant l'entrée en jeu ; le MOBA
  // gère ses annonces et réponses séparément, même si pvp est absent.
  // `contrerAnnonce` paie la créature lancée ainsi que le contresort adverse.
  if (!dejaPayee && cote === 'joueur' && !duel.annonce && !duel.pvp && !duel.moba) {
    const effetIA = choisirEffetReponseIA(duel, { cote, carteId, invocationSpeciale, choixCoutInvocation: choixCout, retourIds: retours, sacrificeIds: sacrifices.map((e) => e.id) });
    if (effetIA) return effetIA;
    const contreIA = choisirContreIA(duel, carte);
    if (contreIA) {
      if (contreIA.contreAnnonceCreature) {
        const reponse = rpgJouerCreature(duel, 'sorcier', contreIA.id, null,
          { annonceContree: { cote: 'joueur', carteId, invocationSpeciale, choixCoutInvocation: choixCout } });
        if (reponse.ok) return reponse;
      } else return contrerAnnonce(duel, 'sorcier', contreIA, { cote: 'joueur', carteId, invocationSpeciale, choixCoutInvocation: choixCout });
    }
  }
  // Réponse automatique du joueur (piège) quand l'IA joue une créature.
  if (!dejaPayee && cote === 'sorcier' && !duel.annonce && !duel.pvp && !duel.moba) {
    const effetJoueur = choisirEffetReponseIA(duel, { cote, carteId, invocationSpeciale, choixCoutInvocation: choixCout, retourIds: retours, sacrificeIds: sacrifices.map((e) => e.id) }, 'joueur');
    if (effetJoueur) return effetJoueur;
  }
  // Contre par une créature : la carte annoncée paie son coût et va au
  // cimetière AVANT l'arrivée du Vampire. Le Vampire, lui, reste sur le champ.
  // Toutes les validations de pose, de cible et de mana ont déjà eu lieu.
  let carteContree = null;
  if (carte.contreAnnonceCreature && !rpgCarteEmbuscade(carte) && duel.tour !== cote && !contreCreatureMoba) {
    const cible = duelCardById(annonceReponse.carteId);
    if (!rpgPeutPayer(duel[annonceReponse.cote], cible)) return { ok: false, raison: 'mana' };
    if (annonceReponse.invocationSpeciale && MOBA_EMBUSCADES_IMPRIMEES[cible.id]?.cout && (annonceReponse.choixCoutInvocation == null || !rpgCoutInvocationSpecialeDisponible(duel, annonceReponse.cote, cible.id, annonceReponse.choixCoutInvocation))) return { ok: false, raison: 'condition-embuscade' };
    payer(duel, annonceReponse.cote, cible);
    marquerInvocationMoba(duel, annonceReponse.cote, cible, Boolean(annonceReponse.invocationSpeciale));
    if (annonceReponse.invocationSpeciale) rpgPayerCoutInvocationSpeciale(duel, annonceReponse.cote, cible.id, annonceReponse.choixCoutInvocation);
    if (!estBossTour(cible)) {
      const mainAdverse = duel[annonceReponse.cote][zoneDeJeu(cible)];
      mainAdverse.splice(mainAdverse.indexOf(cible.id), 1);
      duel[annonceReponse.cote].cimetiere.push(cible.id);
    }
    rembourserCarteContree(duel, annonceReponse.cote, cible);
    carteContree = cible.id;
    if (annonceReponse === duel.annonce) {
      duel.annonce = null;
      duel.fenetreReponse = false;
    }
    duel.log.push(`${carte.name} contre ${cible.name} avant son arrivée.`);
  }
  // Rien n'a été annulé : le prix est payé maintenant, juste avant la pose.
  // L'Ascension sacrifie ses matériaux — l'indice de la victime est retenu, la
  // nouvelle créature prend sa place. Une invocation ordinaire, elle, remet des
  // cartes de la main dans le deck : le plateau ne bouge pas.
  let emplacementSacrifice = null;
  /** La case d'arrivée de la carte, même colonne que la victime — préférée,
   *  jamais imposée. */

  let caseDeLaVictime = null;
  if (sacrifice) {
    emplacementSacrifice = camp.creatures.findIndex((entite) => entite.id === sacrifice.id);
    // La victime ne transmet pas sa case : la nouvelle créature entre par la
    // ligne de sa fiche, comme toutes les autres. Sa **colonne** est seulement
    // retenue pour que le remplacement ne traverse pas la table
    // (`caseDeLaVictime`).
    const colonneVictime = positionDe(sacrifice, cote)?.colonne;
    const baseLigne = ligneDePose(carte) === RPG_LIGNE_FOND ? RPG_LIGNES_CASES
      : ligneDePose(carte) === RPG_LIGNE_FRONT ? 0 : null;
    caseDeLaVictime = Number.isInteger(colonneVictime) && baseLigne !== null
      ? baseLigne + colonneVictime : null;
    if (duel.modeMana === RPG_MODE_MANA_ESSAI && caseDeLaVictime !== null) {
      reservationsInvocation.set(camp, casePrevue ?? emplacementChoisi ?? caseDeLaVictime);
      reservationsLargeur.set(camp, largeurCarteDuel(duel, carte));
    }
    try {
      // Les sacrifices d'Ascension ne déclenchent aucun effet de mort.
      for (const victime of sacrifices) {
        duel.log.push(`${cote === 'joueur' ? 'Vous sacrifiez' : 'Le sorcier sacrifie'} ${victime.name} pour invoquer ${carte.name}.`);
        sacrifierCreature(duel, cote, victime);
      }
    } finally {
      reservationsInvocation.delete(camp);
      reservationsLargeur.delete(camp);
    }
  }
  // Garder la trace historique d'une ancienne annonce déjà payée.
  if (dejaPayee && attenteMoba?.invocationSpecialeMoba) marquerInvocationMoba(duel, cote, carte);
  if (!dejaPayee) {
    payer(duel, cote, carte);
    marquerInvocationMoba(duel, cote, carte, invocationSpeciale, invocationSpeciale);
    if (invocationSpeciale) rpgPayerCoutInvocationSpeciale(duel, cote, carteId, choixCout);
    zoneSource.splice(zoneSource.indexOf(carteId), 1);
  }
  // Une sortie peut modifier le plateau avant l'arrivée (par exemple une
  // cale libérée). L'annonce et son prix restent consommés.
  if ((ascension && rpgVainqueur(duel))
    || (!siteHorsChamp && lignesActives(duel) && !duel.moba && !casesPoseOuvertes(duel, cote, [], carte).length)
    || (typeof peutPlacerApresSacrifices === 'function' && !peutPlacerApresSacrifices())) {
    camp.cimetiere.push(carteId);
    duel.log.push(`${carte.name} ne peut plus entrer : ${rpgVainqueur(duel) ? 'la partie est terminée' : "sa case n'est plus disponible"}.`);
    return { ok: true, dissipe: true, sacrificeId: sacrifice?.id ?? null, sacrificeIds: sacrifices.map(e => e.id), retourIds: retours };
  }
  // La pose est engagée : le sceau du Pilote est dépensé par cette créature
  // (les seuils de SA prise restent lus sur l'instantané de début de pose).
  if (prochainAbordageOffert) {
    camp.prochaineArriveeAbordage = false;
    camp.prochaineArriveeAbordageSeuilPlein = false;
  }
  if (siteHorsChamp && remplacerSiteId) {
    const remplacement = rpgRemplacerSite(duel, cote, remplacerSiteId);
    if (!remplacement.ok) return { ok: false, raison: 'site-slot-occupe' };
  }
  const entite = creerEntiteCreature(carte, duel);
  if (carte.kind === 'site' && !carte.structure) {
    entite.heures = {
      restants: Math.max(0, Math.trunc(Number(carte.site?.compteurs) || 0)),
      effet: { type: 'site', recompense: carte.site?.recompense ?? null },
    };
  }
  // La sortie du sacrifié a pu déplacer la table (cale,
  // renvois) : l'emplacement libéré se borne à la rangée telle qu'elle est.
  if (emplacementSacrifice !== null && emplacementSacrifice >= 0) {
    camp.creatures.splice(Math.min(emplacementSacrifice, camp.creatures.length), 0, entite);
  } else {
    camp.creatures.push(entite);
  }
  // Les sites et structures classiques vivent dans leurs slots latéraux ;
  // ils ne réservent aucune case de combat. En Conquête, leur voie reste tactique.
  if (!siteHorsChamp) placerDansEmplacement(duel, cote, entite, emplacementChoisi ?? caseDeLaVictime);
  else entite.emplacement = null;
  if (siteHorsChamp) marquerTourSite(duel, cote, carte);
  // Le MOBA réserve la case avant toute capacité d'arrivée, qui peut tuer
  // la nouvelle créature ou déclencher une conquête en chaîne.
  if (typeof onEntitePlacee === 'function') onEntitePlacee(entite);
  // Une Embuscade effectivement posée interrompt une attaque directe en
  // classique individuel. On attend la fin de ses effets d'arrivée avant de
  // rendre la main à l'attaquant pour qu'il choisisse à nouveau sa cible.
  const attaqueIndividuelle = duel.combatDeclare?.cibleIndividuelle;
  if (!duel.moba && duel.tour !== cote && duel.fenetreReponse
    && duel.combatDeclare?.cote === autre(cote) && attaqueIndividuelle?.cibleId === null
    && (rpgCarteEmbuscade(carte) || carte.reactionTourAdverse)) {
    attaqueIndividuelle.interrompueParEmbuscade = true;
  }
  duel.log.push(`${cote === 'joueur' ? 'Vous posez' : 'Le sorcier pose'} ${carte.name}.`);
  // Le son d'arrivée suit l'entrée en jeu elle-même, avant même la résolution
  // des effets d'arrivée (qui peuvent ouvrir une attente et rendre la main
  // tôt) : un pirate salue, un navire accoste au bruit du quai — des deux
  // camps, une seule fois par créature.
  journaliserArriveeCreature(duel, cote, entite);
  journaliserEtapeSite(duel, cote, entite, carte, entite.heures?.restants, { pose: true });
  if (entite.protection) {
    const couleur = labelCouleursProtection(entite.protection.contre);
    duel.log.push(`${entite.name} reçoit un bouclier contre les sorts de ${couleur}.`);
  }
  if (carte.interceptionAttaque) {
    const attaques = attaquesInterceptables(duel, cote, entite);
    if (attaques.length && cibleDifferee) {
      const prises = Number.isFinite(seuilAbordagePose) && duel[autre(cote)].creatures
        .some((victime) => cibleEffetCreatureAccessible(duel, cote, entite, autre(cote), victime) && rpgPriseEnCaleLegale(victime, cardColors(carte), seuilAbordagePose));
      duel.arriveeEnAttente = { cote, entiteId: entite.id, carteId, interceptionAttaque: true, attaquants: attaques,
        ...(prises ? { abordage: seuilAbordagePose } : {}) };
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      return { ok: true, entite, arriveeEnAttente: true, sacrificeId: sacrifice?.id ?? null, sacrificeIds: sacrifices.map(e => e.id), retourIds: retours, emplacement: entite.emplacement ?? null };
    }
    if (attaques.length) {
      const choix = attaques.includes(cibleId) ? cibleId : attaques[0];
      journaliserFlashCarte(duel, cote, entite.id, carte.id, 'arrivee');
      duel.combatDeclare.ciblesAttaque[choix] = entite.id;
      duel.log.push(`${entite.name} intercepte l’Attaque ciblée de ${duel[autre(cote)].creatures.find((e) => e.id === choix)?.name}.`);
    }
  }
  if (carte.arrivee) {
    journaliserFlashCarte(duel, cote, entite.id, carte.id, 'arrivee');
    // La désignation se fait **sur la table** : quand la page pose d'abord
    // (`cibleDifferee`) et qu'il reste une cible légale, l'arrivée attend son
    // tour — la créature est en jeu, le duel retient ce qu'il reste à désigner,
    // et `rpgResoudreArriveeCiblee` appliquera l'effet sur la cible choisie.
    // Quand la Lettre de marque arme aussi les
    // arrivées, l'attente porte à la fois la cible d'arrivée et le seuil
    // d'Abordage : les deux seront résolus l'un après l'autre.
    // MOBA resolves boarding before the Cavalier's bounce/draw, even when
    // only the boarding target exists (for example a cost-5 creature).
    const priseAvantPiocheMoba = duel.moba && carte.id === 'le-cavalier-sans-nom' && (() => {
      const seuil = seuilAbordage(carte, camp, prochainAbordageOffert, prochainAbordageSeuilPlein);
      return seuil !== null && duel[autre(cote)].creatures.some((victime) =>
        cibleEffetCreatureAccessible(duel, cote, entite, autre(cote), victime) && rpgPriseEnCaleLegale(victime, cardColors(carte), seuil));
    })();
    if (cibleDifferee && !cibleId && (arriveeACibleLegale(duel, cote, carte, entite.id, attaquantsArrivee) || priseAvantPiocheMoba)) {
      const seuilAbordagePose = seuilAbordage(carte, camp, prochainAbordageOffert, prochainAbordageSeuilPlein);
      duel.arriveeEnAttente = {
        cote,
        entiteId: entite.id,
        carteId,
        ...(rpgArriveeExigeAttaquant(duel, carte) ? { attaquants: attaquantsArrivee } : {}),
        ...(Number.isFinite(seuilAbordagePose) ? { abordage: seuilAbordagePose } : {}),
      };
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
      return { ok: true, entite, arriveeEnAttente: true, sacrificeId: sacrifice?.id ?? null, sacrificeIds: sacrifices.map(e => e.id), retourIds: retours, emplacement: entite.emplacement ?? null };
    }
    // Seuls les effets d'arrivée qui **désignent** une cible reçoivent un
    // `cibleId` : les autres (renfort de camp, pioche, création de jetons…)
    // n'en portent pas, ce qui évite qu'une cible quelconque — un Boualem
    // adverse par exemple — n'intercepte un effet qui ne la visait pas.
    // `cible: 'soi'` (la parade de Salem) ne désigne personne sur la table :
    // l'effet trouvera son porteur dans `sauf`, l'id de la créature qui arrive.
    let cibleArrivee = null;
    if (carte.arrivee.cible === 'creature-amie') cibleArrivee = cibleId ?? entite.id;
    else if (carte.arrivee.cible && carte.arrivee.cible !== 'soi') cibleArrivee = cibleId;
    const solo = !duel.pvp && !duel.moba;
    const reponseIA = solo && cote === 'joueur';
    // Une prise en cale séparée ou des callbacks de voie exigent encore leur
    // propre continuation : ne pas décaler ces effets dans la fenêtre simple.
    const peutSuspendre = seuilAbordage(carte, camp, prochainAbordageOffert, prochainAbordageSeuilPlein) === null;
    let effetReserve = peutSuspendre && (duel.pvp || attendreReponseEffet || reponseIA)
      && attendreEffetCreature(duel, cote, carte.id, entite.id, cibleArrivee, 'arrivee', zone, null, null,
        { sourceArrivee: sourceEffetDepuisPresence(duel, cote, entite), ...(entite.mobaLane ? { mobaLane: entite.mobaLane } : {}) });
    let effetContreIA = false;
    if (effetReserve && solo) {
      const defenseur = autre(cote);
      const repondante = choisirSourceContreIA(duel, defenseur);
      if (repondante) effetContreIA = rpgActiverEffetReponse(duel, defenseur, repondante.id).ok;
      else { duel.effetCreatureEnAttente = null; duel.fenetreReponse = false; }
      effetReserve = false;
    }
    if (!effetReserve && !effetContreIA) {
      appliquer(duel, cote, carte.arrivee.attaquanteSeulement ? { ...carte.arrivee, amount: entite.atk } : effetArriveePourCible(carte, cibleArrivee), cibleArrivee,
        entite.id, cardColors(carte), 'effet-creature', carte.id, null, { resoudreSoinSorcier, resoudreDegatsSorcier, ...(zone ? { zone } : {}), sourceArrivee: sourceEffetDepuisPresence(duel, cote, entite) });
      journaliserArriveeAuSorcier(duel, carte, cibleArrivee);
    }
  }
  // L'Abordage (set Lettres de Marque) : la prise se fait À L'ARRIVÉE — le
  // capteur tire sa prize dès qu'il accoste, pas en frappant (au combat, les
  // créatures meulent et meurent ensemble : la prise n'y trouvait jamais son
  // compte). La créature adverse de coût ≤ seuil désignée rejoint sa cale ;
  // le seuil suit le barème de l'imprimé — coût du capteur − 1 — que la Lettre
  // de marque étend aux arrivées sans imprimé
  // (`camp.abordageDesArrivees`). Seules les créatures **jouées depuis la
  // main** accostent : les jetons créés par effet ne prennent rien.
  const seuilAbordageArrivee = seuilAbordage(carte, camp, prochainAbordageOffert, prochainAbordageSeuilPlein);
  if (seuilAbordageArrivee !== null && !duel.arriveeEnAttente) {
    const couleursAbordage = cardColors(carte);
    const ciblesPossibles = () => duel[autre(cote)].creatures
      .filter((victime) => cibleEffetCreatureAccessible(duel, cote, entite, autre(cote), victime) && rpgPriseEnCaleLegale(victime, couleursAbordage, seuilAbordageArrivee));
    if (ciblesPossibles().length) {
      if (cibleDifferee && !cibleId) {
        duel.arriveeEnAttente = { cote, entiteId: entite.id, carteId, abordage: seuilAbordageArrivee };
        rafraichirAuras(duel);
        rpgActionsEtat(duel);
        return { ok: true, entite, arriveeEnAttente: true, sacrificeId: sacrifice?.id ?? null, sacrificeIds: sacrifices.map(e => e.id), retourIds: retours, emplacement: entite.emplacement ?? null };
      }
      const cibleAbordage = (cibleId && !arriveeCiblePortee(carte))
        ? duel[autre(cote)].creatures.find((candidate) => candidate.id === cibleId)
        : ciblesPossibles().sort((a, b) => (rpgCoutEntite(b) * 10 + b.atk + b.pv) - (rpgCoutEntite(a) * 10 + a.atk + a.pv))[0];
      if (cibleAbordage && rpgPriseEnCaleLegale(cibleAbordage, couleursAbordage, seuilAbordageArrivee)) {
        journaliserFlashCarte(duel, cote, entite.id, carte.id, 'arrivee');
        prendreEnCale(duel, entite, cibleAbordage, null, autre(cote));
      }
    }
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, entite, sacrificeId: sacrifice?.id ?? null, sacrificeIds: sacrifices.map(e => e.id), retourIds: retours, emplacement: entite.emplacement ?? null,
    ...(duel.effetCreatureEnAttente ? { effetEnAttente: true } : {}),
    ...(carteContree ? { contre: true, parIA: cote === 'sorcier', carteContree, carteContre: carte.id } : {}) };
}

/**
 * Referme la désignation d'une arrivée en attente : la créature est **déjà en
 * jeu** (`duel.arriveeEnAttente`), on ne fait qu'appliquer son effet d'arrivée
 * sur la cible choisie. C'est le second temps de la pose quand la table
 * désigne : la créature s'est posée, le joueur a cliqué la cible.
 *
 * La cible est revalidée ici — camp de la portée, protection — parce que la
 * table a pu changer entre la pose et le clic (une réponse, une mort, un
 * renvoi) : ce qui n'est plus visable est refusé, l'attente reste ouverte.
 */
export function rpgResoudreArriveeCiblee(duel, cote, cibleId, options = null) {
  const attente = duel.arriveeEnAttente;
  if (!attente || attente.cote !== cote) return { ok: false, raison: 'aucune-attente' };
  const entite = duel[cote].creatures.find((candidate) => candidate.id === attente.entiteId);
  const carte = ficheCapacitesEntite(entite);
  if (attente.interceptionAttaque) {
    if (!entite) { duel.arriveeEnAttente = null; return { ok: false, raison: 'absente' }; }
    if (!attaquesInterceptables(duel, cote, entite).includes(cibleId)) return { ok: false, raison: 'cible' };
    journaliserFlashCarte(duel, cote, entite.id, entite.carteId, 'arrivee');
    duel.combatDeclare.ciblesAttaque[cibleId] = entite.id;
    duel.arriveeEnAttente = Number.isFinite(attente.abordage)
      ? { cote, entiteId: entite.id, carteId: attente.carteId, abordage: attente.abordage, arriveeResolue: true }
      : null;
    duel.log.push(`${entite.name} intercepte l’Attaque ciblée de ${duel[autre(cote)].creatures.find((e) => e.id === cibleId)?.name}.`);
    return { ok: true, cible: entite };
  }
  const portee = arriveeCiblePortee(carte);
  // L'Abordage à l'arrivée : l'attente porte son seuil (`attente.abordage`)
  // plutôt qu'une portée d'arrivée — la créature (ou le porteur du Grappin)
  // est posée, elle attend sa prize. La carte source peut être la créature
  // accostante ou l'arme accrochée : c'est SA couleur qui protège.
  //
  // Quand l'attente porte à la fois un Abordage et une cible d'arrivée
  // (Lettre de marque + créature avec arrivée ciblée), un effet est résolu
  // par clic : l'attente est allégée de l'effet résolu et reste ouverte pour
  // l'autre. Le drapeau `arriveeResolue` marque que la cible d'arrivée a
  // déjà été désignée (sinon `portee`, toujours dérivée de la fiche de carte,
  // resterait vraie après résolution).
  const hasAbordage = Number.isFinite(attente.abordage);
  const arriveeDejaResolue = Boolean(attente.arriveeResolue);
  const hasArrivee = Boolean(portee) && !arriveeDejaResolue;

  const estCibleAbordage = hasAbordage
    && duel[autre(cote)].creatures.some((c) => c.id === cibleId && (armeById(attente.carteId) || cibleEffetCreatureAccessible(duel, cote, entite, autre(cote), c)))
    && rpgPriseEnCaleLegale(duel[autre(cote)].creatures.find((c) => c.id === cibleId),
      cardColors(duelCardById(attente.carteId) ?? armeById(attente.carteId)), attente.abordage);

  // Le visage adverse est une cible d'arrivée à part entière quand la carte
  // l'autorise (`arrivee.cibles`, le Maître du marteau) : il n'est pas une
  // créature de la table, il n'apparaît donc pas dans `campsDePortee`.
  const viseSorcier = hasArrivee && cibleId === 'sorcier' && arriveeViseSorcier(carte);
  const estCibleArrivee = viseSorcier || (hasArrivee
    && campsDePortee(cote, portee)
      .flatMap((camp) => duel[camp].creatures)
      .some((c) => c.id === cibleId));

  if (!estCibleAbordage && !estCibleArrivee) return { ok: false, raison: 'cible' };

  // 1. Résoudre l'Abordage si la cible cliquée est une prise légale.
  if (estCibleAbordage) {
    if (!entite || entite.enCale) {
      duel.arriveeEnAttente = null;
      return { ok: false, raison: 'absente' };
    }
    const carteSource = duelCardById(attente.carteId) ?? armeById(attente.carteId);
    const ciblePrise = duel[autre(cote)].creatures.find((candidate) => candidate.id === cibleId);
    if (carte?.kind !== 'site' && carte?.id === entite.carteId) journaliserFlashCarte(duel, cote, entite.id, carte.id, 'arrivee');
    prendreEnCale(duel, entite, ciblePrise, null, autre(cote));
    // S'il reste aussi une cible d'arrivée à désigner, on garde l'attente
    // pour elle seule (le seuil d'Abordage est consommé).
    if (hasArrivee) {
      duel.arriveeEnAttente = { cote, entiteId: entite.id, carteId: attente.carteId };
      // In MOBA the second designation can happen later: the captured
      // creature's auras must already leave the board before that choice.
      if (duel.moba) { rafraichirAuras(duel); rpgActionsEtat(duel); }
    } else {
      duel.arriveeEnAttente = null;
      rafraichirAuras(duel);
      rpgActionsEtat(duel);
    }
    return { ok: true, cible: ciblePrise };
  }

  // 2. Résoudre la cible d'arrivée.
  if (!entite) {
    duel.arriveeEnAttente = null;
    return { ok: false, raison: 'absente' };
  }
  // 2a. Le sorcier adverse (« créature ou sorcier ») : la bascule d'effet
  // route les dégâts au visage, bouclier du sorcier compris.
  if (cibleId === 'sorcier') {
    if (!arriveeViseSorcier(carte)) return { ok: false, raison: 'cible' };
    const arriveeSuivante = hasAbordage
      ? { cote, entiteId: entite.id, carteId: attente.carteId, abordage: attente.abordage, arriveeResolue: true }
      : null;
    duel.arriveeEnAttente = arriveeSuivante;
    const solo = !duel.pvp && !duel.moba;
    const reponseIA = solo && cote === 'joueur';
    let effetEnAttente = !arriveeSuivante && (duel.pvp || duel.moba || reponseIA)
      && attendreEffetCreature(duel, cote, carte.id, entite.id, 'sorcier', 'arrivee', null, null, null,
        { ...(entite.mobaLane ? { mobaLane: entite.mobaLane } : {}) });
    let contreIA = false;
    if (effetEnAttente && solo) {
      const repondante = choisirSourceContreIA(duel, autre(cote));
      if (repondante) contreIA = rpgActiverEffetReponse(duel, autre(cote), repondante.id, { reprendre: false }).ok;
      else { duel.effetCreatureEnAttente = null; duel.fenetreReponse = Boolean(duel.finDeTour || duel.combatDeclare || duel.annonce); }
      effetEnAttente = false;
    }
    if (!effetEnAttente && !contreIA) {
      appliquer(duel, cote, effetArriveePourCible(carte, 'sorcier'), 'sorcier',
        entite.id, cardColors(carte), 'effet-creature', carte.id, null, options);
      journaliserArriveeAuSorcier(duel, carte, 'sorcier');
    }
    rafraichirAuras(duel);
    rpgActionsEtat(duel);
    reprendreTransitionRetours(duel);
    return { ok: true, cible: null, sorcier: true, effetEnAttente };
  }
  const cible = campsDePortee(cote, portee)
    .flatMap((camp) => duel[camp].creatures)
    .find((candidate) => candidate.id === cibleId);
  if (!cible || ((carte?.id === 'gardienne-du-croissant' || carte?.arrivee?.donneDefenseur || carte?.arrivee?.type === 'silence') && estSite(cible))
    || (carte?.arrivee?.type === 'silence' && cible.silence)) return { ok: false, raison: 'cible' };
  const campCibleArrivee = duel[cote].creatures.includes(cible) ? cote : autre(cote);
  if (!cibleEffetCreatureAccessible(duel, cote, entite, campCibleArrivee, cible, { cibleSoi: Boolean(carte?.arrivee?.cibleSoi), colonneSource: Boolean(carte?.arrivee?.colonneSource) })) return { ok: false, raison: 'portee' };
  if (!rpgCibleEmbuscadeLegale(duel, cote, carte, cible)) return { ok: false, raison: 'cible' };
  if (['renvoi-ou-destruction', 'exil-temporaire'].includes(carte?.arrivee?.type) && siteProtege(cible)) return { ok: false, raison: 'cible' };
  if (rpgArriveeExigeAttaquant(duel, carte) && !(attente.attaquants ?? []).includes(cible.id)) return { ok: false, raison: 'cible' };
  // « une AUTRE créature » : celle qui porte l'arrivée ne se désigne jamais
  // elle-même — l'exil du Susanoo, qui choisit pourtant dans les deux camps,
  // ne peut pas se retourner contre la créature qu'il vient de poser. Sauf
  // quand l'arrivée le permet (`cibleSoi`), comme la Tour de Sable.
  if (cible.id === entite.id && !carte?.arrivee?.cibleSoi) return { ok: false, raison: 'cible' };
  // Le Père des corbeaux (coût 3 ou moins) et Susanoo (coût 5 ou plus) :
  // une cible hors seuil reste illégale, l'attente reste ouverte.
  if (!cibleRespecteCoutMax(carte, cible)) {
    return { ok: false, raison: 'cible' };
  }
  // Le Kraken : une cible qui n'est pas un Navire reste illégale.
  if (!cibleRespecteTypeImprime(carte, cible)) {
    return { ok: false, raison: 'cible' };
  }
  if ((carte?.arrivee?.type !== 'exil-temporaire' && rpgEstProtegee(cible, cardColors(carte)))
    || rpgEstProtegeeDesSorts(cible, cardColors(carte), 'effet-creature')) return { ok: false, raison: 'protection' };
  if (duel.moba && carte?.id === 'oni-de-la-fournaise' && !hasAbordage) {
    const ids = options?.ciblesOniMoba;
    if (!Array.isArray(ids) || ids.length < 1 || ids.length > 2 || ids[0] !== cibleId
      || new Set(ids).size !== ids.length || ids.some((id) => {
        const target = duel[autre(cote)].creatures.find((entity) => entity.id === id);
        return !target || !cibleEffetCreatureAccessible(duel, cote, entite, autre(cote), target, { colonneSource: Boolean(carte?.arrivee?.colonneSource) }) || rpgEstProtegee(target, cardColors(carte))
          || !duel.moba.lanes.some((lane) => lane.active && lane.slots[autre(cote)].includes(id));
      })) return { ok: false, raison: 'cible' };
  }
  // Marquer l'arrivée comme résolue et garder l'Abordage en attente s'il reste.
  const arriveeSuivante = hasAbordage
    ? { cote, entiteId: entite.id, carteId: attente.carteId, abordage: attente.abordage, arriveeResolue: true }
    : null;
  duel.arriveeEnAttente = arriveeSuivante;
  const solo = !duel.pvp && !duel.moba;
  const reponseIA = solo && cote === 'joueur';
  let effetEnAttente = !arriveeSuivante && (duel.pvp || duel.moba || reponseIA)
    && attendreEffetCreature(duel, cote, carte.id, entite.id, cible.id, 'arrivee', null, null, null,
      { sourceArrivee: sourceEffetDepuisPresence(duel, cote, entite), ...(entite.mobaLane ? { mobaLane: entite.mobaLane } : {}),
        ...(options?.ciblesOniMoba ? { ciblesOniMoba: [...options.ciblesOniMoba] } : {}) });
  let contreIA = false;
  if (effetEnAttente && solo) {
    const repondante = choisirSourceContreIA(duel, autre(cote));
    if (repondante) contreIA = rpgActiverEffetReponse(duel, autre(cote), repondante.id, { reprendre: false }).ok;
    else { duel.effetCreatureEnAttente = null; duel.fenetreReponse = Boolean(duel.finDeTour || duel.combatDeclare || duel.annonce); }
    effetEnAttente = false;
  }
  if (!effetEnAttente && !contreIA) {
    appliquer(duel, cote, carte.arrivee.attaquanteSeulement ? { ...carte.arrivee, amount: entite.atk } : effetArriveePourCible(carte, cible.id), cible.id,
      entite.id, cardColors(carte), 'effet-creature', carte.id, null, { ...options, sourceArrivee: sourceEffetDepuisPresence(duel, cote, entite) });
  }
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  reprendreTransitionRetours(duel);
  return { ok: true, cible, effetEnAttente };
}

/**
 * Fait tomber les attentes de destruction qui n'ont plus de cible : le champ
 * adverse s'est vidé, ou s'est entièrement protégé, entre la mort et la
 * désignation. L'effet se dissipe alors au lieu de retenir la partie ; la
 * table appelle ce nettoyage avant de continuer, et le moteur le refait
 * lui-même à chaque désignation.
 */
/** Cibles de mort partagées par le moteur et les interfaces. */
export function rpgCiblesDestructionLegales(duel, attente = duel?.destructionsEnAttente?.[0]) {
  if (!attente || !duel?.[attente.cote]) return [];
  const carte = duelCardById(attente.carteId);
  if (!carte) return [];
  const allie = carte.destruction?.type === 'exil-temporaire';
  const camp = allie ? attente.cote : autre(attente.cote);
  const source = attente.sourceMort;
  return duel[camp].creatures.filter((entite) =>
    // Les anciennes sauvegardes ne contiennent pas de position de mort.
    (!Number.isInteger(source?.emplacement) || cibleEffetCreatureAccessible(duel, attente.cote, source, camp, entite, { colonneSource: Boolean(carte?.destruction?.colonneSource ?? carte?.mort?.colonneSource) }))
    && (allie ? !siteProtege(entite) : !rpgEstProtegee(entite, cardColors(carte))
      && !rpgEstProtegeeDesSorts(entite, cardColors(carte), 'effet-creature'))
    && (!duel.moba || duel.moba.lanes.some((voie) => mobaVoieJouable(duel.moba, camp, voie.id) && voie.slots[camp].includes(entite.id)))
    && (!duel.moba || !attente.mobaLane || mobaPartageVoie(duel.moba, entite.mobaLane, attente.mobaLane)));
}

export function rpgDissiperDestructionsSansCible(duel) {
  const attentes = duel.destructionsEnAttente;
  if (!attentes?.length) return 0;
  const restantes = [];
  let dissipees = 0;
  for (const attente of attentes) {
    const carte = duelCardById(attente.carteId);
    const allie = carte?.destruction?.type === 'exil-temporaire';
    const legales = rpgCiblesDestructionLegales(duel, attente);
    if (legales.length) {
      restantes.push(attente);
      continue;
    }
    dissipees += 1;
    duel.log.push(`${carte?.name ?? 'La capacité'} se dissipe : aucune créature adverse à frapper.`);
  }
  duel.destructionsEnAttente = restantes;
  return dissipees;
}

/**
 * Résout l'attente de destruction ciblée (le Ghul des cendres) : le contrôleur
 * du mort clique la créature adverse qui encaisse les dégâts. La partie ne
 * continue pas tant que ce clic n'est pas donné — la table bloque la fin de
 * tour et le tour du sorcier. L'attente tombe d'elle-même si plus aucune
 * créature n'est légale (voir `rpgDissiperDestructionsSansCible`).
 */
export function rpgResoudreDestructionCiblee(duel, cote, cibleId) {
  rpgDissiperDestructionsSansCible(duel);
  const attente = duel.destructionsEnAttente?.[0];
  if (!attente || attente.cote !== cote) return { ok: false, raison: 'aucune-attente' };
  const carte = duelCardById(attente.carteId);
  const adv = autre(cote);
  const allie = carte?.destruction?.type === 'exil-temporaire';
  const legales = rpgCiblesDestructionLegales(duel, attente);
  if (!legales.length) {
    duel.destructionsEnAttente.shift();
    return { ok: false, raison: 'aucune-cible' };
  }
  const cible = legales.find((entite) => entite.id === cibleId);
  if (!cible) return { ok: false, raison: 'cible' };
  duel.destructionsEnAttente.shift();
  if (!allie && !duel.destructionsEnAttente.length && (duel.pvp || duel.moba || cote === 'joueur')
    && attendreEffetCreature(duel, cote, attente.carteId, attente.sourceEntiteId, cible.id, 'destruction', null, null, null, { sourceMort: attente.sourceMort })) {
    if (attente.mobaLane) duel.effetCreatureEnAttente.mobaLane = attente.mobaLane;
    if (!duel.pvp && !duel.moba) {
      const repondante = choisirSourceContreIA(duel, autre(cote));
      if (repondante) return rpgActiverEffetReponse(duel, autre(cote), repondante.id, { reprendre: false });
      duel.effetCreatureEnAttente = null;
      duel.fenetreReponse = false;
    } else return { ok: true, cible, effetEnAttente: true };
  }
  if (allie) exilerPourFinDeTour(duel, cote, cible, attente.carteId);
  else appliquer(duel, cote, carte.destruction, cible.id, null, cardColors(carte), 'effet-creature', attente.carteId, null,
    { sourceMort: attente.sourceMort, mobaLane: attente.mobaLane, projectileSource: { cote, id: attente.sourceEntiteId } });
  rpgActionsEtat(duel);
  traiterEffetsMortEnFile(duel);
  reprendreTransitionRetours(duel);
  return { ok: true, cible };
}

/**
 * L'attente du contresort de Boualem : quand un sort ou un effet adverse prend
 * Boualem pour cible, c'est **celui qui joue Boualem** — pas le lanceur — qui
 * choisit la nouvelle cible. Le moteur a déjà consommé le contresort ; ici le
 * contrôleur désigne la créature de son camp qui encaisse, et l'effet repart
 * exactement tel qu'il avait été lancé. Sans cible légale, l'effet se dissipe.
 */
/** Cibles proposées pour une redirection, géométrie comprise. */
export function rpgCiblesContresortBoualem(duel) {
  const a = duel?.boualemEnAttente;
  if (!a) return [];
  return ciblesContresortBoualem(duel, a.cote, a.cibleId, a.sourceElement, a.sourceType, a.effet ?? a.effetActivation ?? null,
    a.optionsActivation && a.effet?.type === 'combat' ? a.sauf : null, a.sourceActivation, a.sourceCote, a.sourceEffet,
    Boolean(a.optionsActivation?.ciblageActivation), Boolean(a.optionsActivation?.cibleUniqueActivation)).map(({ entite }) => entite.id);
}

export function rpgResoudreContresortBoualem(duel, cote, cibleId) {
  const attente = duel.boualemEnAttente;
  if (!attente || attente.cote !== cote) return { ok: false, raison: 'aucune-attente' };
  const legales = ciblesContresortBoualem(duel, cote, attente.cibleId, attente.sourceElement, attente.sourceType, attente.effet ?? attente.effetActivation ?? null, attente.optionsActivation && attente.effet?.type === 'combat' ? attente.sauf : null, attente.sourceActivation, attente.sourceCote, attente.sourceEffet, Boolean(attente.optionsActivation?.ciblageActivation), Boolean(attente.optionsActivation?.cibleUniqueActivation));
  if (!legales.length) {
    duel.boualemEnAttente = null;
    duel.log.push('Boualem contre l’effet qui le ciblait ; aucune nouvelle cible légale, l’effet est annulé.');
    return { ok: false, raison: 'aucune-cible' };
  }
  const cible = legales.find(({ entite }) => entite.id === cibleId);
  if (!cible) return { ok: false, raison: 'cible' };
  duel.boualemEnAttente = null;
  duel.log.push(`Boualem contre l’effet qui le ciblait : il est relancé sur ${cible.entite.name}.`);
  if (attente.effet) {
    const optionsActivation = attente.optionsActivation ? { ...attente.optionsActivation,
      cibleUniqueActivation: Boolean(attente.optionsActivation.cibleUniqueActivation && cible.camp === autre(attente.sourceCote)) } : null;
    appliquer(duel, attente.sourceCote, attente.effet, cible.entite.id,
      attente.sauf ?? null, attente.sourceElement, attente.sourceType, attente.sourceCarteId,
      cible.camp, attente.sourceEffet ? { sourceArrivee: attente.sourceEffet } : optionsActivation);
  } else if (attente.montant !== null && attente.montant !== undefined) {
    if (!paradeZoneBloque(duel, cible.entite, attente.sourceType, cible.camp, attente.sourceCote, attente.couleur)) {
      const blessure = rpgBlesserCreature(duel, cible.camp, cible.entite.id, attente.montant, attente.couleur, null, attente.sourceType, attente.sourceCarteId, null, attente.sourceCote);
      etourdirApresBlessure(duel, cible.camp, cible.entite.id, blessure, attente.effetActivation);
    }
    duel.log.push(`${attente.sourceNom ?? 'La capacité'} inflige ${attente.montant} blessures à ${cible.entite.name}.`);
  }
  rpgActionsEtat(duel);
  reprendreTransitionRetours(duel);
  return { ok: true, cible };
}

/**
 * Fait tomber une attente de Boualem devenue impossible : son camp s'est vidé
 * (ou s'est entièrement protégé) entre le contresort et la désignation. Rend
 * `true` quand quelque chose a été dissipé — la table relance alors le tour
 * du sorcier mis en pause.
 */
export function rpgDissiperContresortBoualem(duel) {
  const attente = duel.boualemEnAttente;
  if (!attente) return false;
  const legales = ciblesContresortBoualem(duel, attente.cote, attente.cibleId, attente.sourceElement, attente.sourceType, attente.effet ?? attente.effetActivation ?? null, attente.optionsActivation && attente.effet?.type === 'combat' ? attente.sauf : null, attente.sourceActivation, attente.sourceCote, attente.sourceEffet, Boolean(attente.optionsActivation?.ciblageActivation), Boolean(attente.optionsActivation?.cibleUniqueActivation));
  if (legales.length) return false;
  duel.boualemEnAttente = null;
  duel.log.push('Boualem contre l’effet qui le ciblait ; aucune nouvelle cible légale, l’effet est annulé.');
  reprendreTransitionRetours(duel);
  return true;
}

/**
 * Joue une arme depuis la main, à partir du tour correspondant à son coût
 * imprimé, sans mana. Elle s'attache directement à une créature alliée
 * désignée (héros et jetons compris) — pas de pose au sol,
 * pas de déplacement ensuite. La protection contre la couleur de l'arme
 * refuse l'attachement, comme elle refuse un bouclier ami. Une créature déjà
 * armée voit son ancienne arme partir au cimetière (voir `attacherArme`).
 * Le sorcier peut répondre par un contresort « carte », comme pour une
 * créature : l'arme part alors au cimetière sans jamais être portée.
 */
export const rpgArmeCompatible = (arme, entite) => {
  if (!arme || !entite) return true;
  if (cardById(entite.carteId)?.kind === 'site') return false;
  const estDistance = Boolean(entite.distance || entite.coupRapide);
  if (arme.porteeArme === 'melee' && estDistance) return false;
  if (arme.porteeArme === 'distance' && !estDistance) return false;
  return true;
};

export function rpgJouerArme(duel, cote, carteId, cibleId = null, options = {}) {
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  const camp = duel[cote];
  const carte = armeById(carteId);
  if (!carte) return { ok: false, raison: 'inconnue' };
  if (equipementRetire(carteId)) return { ok: false, raison: 'equipement-retire' };
  const attenteMoba = duel.moba && options.resoudreArmeMoba && duel.mobaSortEnAttente;
  const dejaPayee = Boolean(attenteMoba && attenteMoba.cote === cote && attenteMoba.carteId === carteId && attenteMoba.cibleId === cibleId);
  if (options.resoudreArmeMoba && !dejaPayee) return { ok: false, raison: 'timing' };
  if (!dejaPayee && !camp.main.includes(carteId)) return { ok: false, raison: 'pas-en-main' };
  // Une annonce de Conquête a déjà été vérifiée ; sa résolution ne revalide
  // pas le seuil. Les équipements amenés par effet utilisent une autre voie.
  if (!dejaPayee && limiteTourArme(duel, carte)) return { ok: false, raison: 'tour-insuffisant' };
  let cible = camp.creatures.find((entite) => entite.id === cibleId) ?? null;
  // Arme vivante (la Lame des ergs) : jouable la table vide — elle fait
  // naître le chien de sable qui la portera. Aucun porteur désigné n'est
  // alors exigé ; la création du jeton n'a pas de cible, Boualem ne peut pas
  // la contrer, et l'arme s'attache au dernier jeton arrivé.
  if (!cible && (!carte.armeVivante || (duel.moba && !options.mobaPlacementArme))) return { ok: false, raison: 'cible' };
  if (cible && cible.mur) return { ok: false, raison: 'mur' };
  if (cible && !rpgArmeCompatible(carte, cible)) return { ok: false, raison: 'portee' };
  if (cible && rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  if (!dejaPayee && !rpgPeutPayer(camp, carte)) return { ok: false, raison: 'mana' };
  if (!dejaPayee && duel.moba && options.annoncerArmeMoba) {
    payer(duel, cote, carte);
    camp.main.splice(camp.main.indexOf(carteId), 1);
    duel.mobaSortEnAttente = { cote, carteId, cibleId, cibleCote: cote, cibleNom: cible?.name ?? 'Chien de sable', armeMoba: true,
      ...(!cible ? { placementArmeVivante: { ...options.mobaPlacementArme } } : {}) };
    duel.fenetreReponse = true;
    duel.log.push(`${carte.name} est annoncée ${cible ? `sur ${cible.name}` : 'avec un nouveau Chien de sable'}.`);
    return { ok: true, sortEnAttente: true };
  }
  if (!dejaPayee && cote === 'joueur' && !duel.annonce && !duel.pvp) {
    const effetIA = choisirEffetReponseIA(duel, { cote, carteId });
    if (effetIA) return effetIA;
    const contreIA = choisirContreIA(duel, carte);
    if (contreIA) return contrerAnnonce(duel, 'sorcier', contreIA, { cote: 'joueur', carteId });
  }
  if (!dejaPayee && cote === 'sorcier' && !duel.annonce && !duel.pvp && !duel.moba) {
    const effetJoueur = choisirEffetReponseIA(duel, { cote, carteId }, 'joueur');
    if (effetJoueur) return effetJoueur;
  }
  if (!dejaPayee) {
    payer(duel, cote, carte);
    camp.main.splice(camp.main.indexOf(carteId), 1);
  }
  const porteurCree = !cible;
  if (porteurCree) {
    const avant = new Set(camp.creatures.map((entite) => entite.id));
    appliquer(duel, cote, {
      type: 'jetons',
      jeton: carte.armeVivante.jeton,
      nombre: Math.max(1, Math.floor(Number(carte.armeVivante.nombre) || 1)),
    }, null, null, cardColors(carte), null, carte.id, null,
    duel.moba ? { mobaPlacementJeton: options.mobaPlacementArme } : {});
    cible = camp.creatures.find((entite) => !avant.has(entite.id)) ?? null;
    if (!cible) {
      return { ok: false, raison: 'cible' };
    }
    // L'arrivée du porteur ne passe pas par rpgJouerCreature : elle doit
    // néanmoins appliquer toutes les auras et résonances déjà présentes.
    rafraichirAuras(duel);
  }
  return resoudreAttachementArme(duel, cote, carte, cible, porteurCree);

}

function resoudreAttachementArme(duel, cote, carte, cible, porteurCree = false) {
  const camp = duel[cote];
  // Le prix de l'attachement (la Hache de la banquise) : l'arme mord son
  // porteur AVANT de lui donner quoi que ce soit. Une morsure alliée ne
  // déclenche pas l'Esquive ; la parade accordée ensuite ne bloque que les
  // sorts. Un porteur qui succombe emporte l'arme au cimetière avec lui.
  if (Math.max(0, Number(carte.blessurePorteur) || 0) > 0) {
    const morsure = Math.max(0, Number(carte.blessurePorteur) || 0);
    duel.log.push(`${carte.name} mord ${cible.name} en s’attachant (${morsure} dégât${morsure > 1 ? 's' : ''}).`);
    rpgBlesserCreature(duel, cote, cible.id, morsure, carte.element, null, 'capacite', carte.id, null, cote);
    if (!camp.creatures.some((entite) => entite.id === cible.id)) {
      camp.cimetiere.push(carte.id);
      duel.log.push(`${carte.name} emporte son porteur : l’arme tombe au cimetière.`);
      rpgActionsEtat(duel);
      return { ok: true, entite: null };
    }
  }
  // Le Lien du Berger : l'arme couvre son porteur sans changer de chiffres.
  // `lien.donne` se fusionne avec le `donne` imprimé, et c'est la fiche
  // fusionnée que lit `attacherArme` (bouclier, esquive, Envol…).
  const lienActif = lienSatisfait(carte, camp.creatures);
  const donneLie = lienActif && carte.lien?.donne
    ? { ...carte.donne, ...carte.lien.donne }
    : carte.donne;
  attacherArme(duel, cote, cible, { ...carte, donne: donneLie });
  const bonusSigne = (valeur) => {
    const nombre = Number(valeur) || 0;
    return nombre < 0 ? `−${Math.abs(nombre)}` : `+${nombre}`;
  };
  const bonus = `${bonusSigne(carte.bonus?.atk)}/${bonusSigne(carte.bonus?.def)}`;
  duel.log.push(porteurCree
    ? `${carte.name} fait naître son propre porteur et s’attache à ${cible.name} (${bonus}).`
    : `${cote === 'joueur' ? 'Vous attachez' : 'Le sorcier attache'} ${carte.name} à ${cible.name} (${bonus}).`);
  // L'arrivée de l'arme elle-même peut porter un effet (le Bâton des
  // citernes appelle son premier serpent en s'attachant).
  if (carte.arrivee) {
    appliquer(duel, cote, carte.arrivee, null, cible.id, carte.element, null, carte.id);
    appliquerAuraSable(duel, cote);
    majResonance(duel);
  }
  // Le Lien de l'arme se pose tout de suite si son ancre est déjà en jeu (et
  // reste à 0 sinon) : c'est le même calcul que celui du rafraîchissement des
  // auras, appliqué ici pour que la carte posée affiche déjà ses bons chiffres.
  appliquerLiensArmes(duel);
  rpgActionsEtat(duel);
  return { ok: true, entite: cible };
}

/**
 * Capacité activée d'une arme portée (le Bâton des citernes : 3 manas pour
 * un serpent ; la Jitte d’Amayas : un compteur de sable pour l'un de ses
 * trois modes). Ce n'est pas une carte : rien à annoncer, rien à contrer —
 * une décision de son tour, puis trois tours de recharge indépendants de la
 * capacité propre du porteur.
 *
 * `options.mode` choisit un mode quand l'arme en propose plusieurs
 * (`activation.modes`) ; `options.cibleId` désigne la créature visée par un
 * mode qui demande une cible (le Trait de sable de la Jitte).
 *
 * @returns {{ok: true, entite: object} | {ok: false, raison: string}}
 */
/** Cibles légales des armes à activation ciblée, communes au moteur et aux interfaces. */
export function rpgCiblesArmeLegales(duel, cote, entiteId) {
  const porteur = duel?.[cote]?.creatures.find(e => e.id === entiteId);
  const carte = armeCarteDe(porteur);
  if (!['tous', 'ennemi', 'allie'].includes(carte?.activation?.cible)) return [];
  const camps = carte.activation.cible === 'tous' ? [cote, autre(cote)] : carte.activation.cible === 'allie' ? [cote] : [autre(cote)];
  return camps.flatMap(camp => duel[camp].creatures
    .filter(e => !siteProtege(e) && !rpgEstProtegee(e, cardColors(carte))
      && (!duel.moba || mobaPartageVoie(duel.moba, porteur.mobaLane, e.mobaLane)))
    .map(e => e.id));
}

export function rpgActiverArme(duel, cote, entiteId, options = {}) {
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  if (duel.tour !== cote) return { ok: false, raison: 'tour' };
  if (duel.annonce) return { ok: false, raison: 'annonce' };
  const camp = duel[cote];
  const entite = camp.creatures.find((candidate) => candidate.id === entiteId);
  if (!entite) return { ok: false, raison: 'absente' };
  if (estEtourdie(entite)) return { ok: false, raison: 'etourdie' };
  if (entite.attaquee) return { ok: false, raison: 'deja-attaquee' };
  const carte = armeCarteDe(entite);
  const activation = carte?.activation;
  if (!activation) return { ok: false, raison: 'aucune-activation' };
  const mode = activation.modes?.find((candidate) => candidate.id === options.mode) ?? null;
  if (activation.modes?.length && !mode) return { ok: false, raison: 'mode' };
  if (rpgActivationArmeRechargeRestante(entite) > 0) return { ok: false, raison: 'deja-activee' };
  if (activation.cible && !rpgCiblesArmeLegales(duel, cote, entiteId).includes(options.cibleId)) return { ok: false, raison: 'cible' };
  const cout = Math.max(0, Number(activation.cout) || 0);
  const compteurs = Math.max(0, Number(activation.compteurs) || 0);
  if (compteurs && (entite.arme?.compteurs ?? 0) < compteurs) return { ok: false, raison: 'compteurs' };
  if (!rpgPeutPayer(camp, { cost: cout })) return { ok: false, raison: 'mana' };
  if (cout) payer(duel, cote, { cost: cout });
  if (compteurs) entite.arme.compteurs = Math.max(0, (entite.arme.compteurs ?? 0) - compteurs);
  const prix = compteurs
    ? `${compteurs} compteur${compteurs > 1 ? 's' : ''} de sable`
    : 'sans coût de mana';
  duel.log.push(`${cote === 'joueur' ? 'Vous activez' : 'Le sorcier active'} ${carte.name} (${prix})${mode ? ` — ${mode.label}` : ''}.`);
  rpgConsommerInfiltration(entite);
  rpgMarquerActivationArmeUtilisee(entite);
  journaliserFlashCarte(duel, cote, entite.id, carte.id, 'activation');
  const campCible = activation.cible && camp.creatures.some(e => e.id === options.cibleId) ? cote : null;
  appliquer(duel, cote, mode ? mode.effet : activation.effet, options.cibleId ?? null, entite.id, carte.element,
    activation.cible ? 'capacite' : null, carte.id, campCible,
    activation.cible ? { activationAssociee: true } : null);
  appliquerAuraSable(duel, cote);
  majResonance(duel);
  rpgActionsEtat(duel);
  return { ok: true, entite };
}

/** L'arme portée par cette créature a-t-elle de quoi s'activer, tout de suite ? */
export function rpgPeutActiverArme(duel, cote, entiteId) {
  const entite = duel?.[cote]?.creatures.find((candidate) => candidate.id === entiteId);
  const activation = armeCarteDe(entite)?.activation;
  if (!activation || estEtourdie(entite) || entite.attaquee || duel.tour !== cote || duel.annonce) return false;
  if (rpgActivationArmeRechargeRestante(entite) > 0) return false;
  if (activation.cible && !rpgCiblesArmeLegales(duel, cote, entiteId).length) return false;
  const compteurs = Math.max(0, Number(activation.compteurs) || 0);
  if (compteurs && (entite.arme?.compteurs ?? 0) < compteurs) return false;
  return rpgPeutPayer(duel[cote], { cost: Math.max(0, Number(activation.cout) || 0) });
}

/**
 * Les modes d'activation de l'arme portée, tels que l'interface peut les
 * présenter : un bouton par mode, avec son prix et son libellé.
 */
export function rpgModesArme(duel, cote, entiteId) {
  const entite = duel?.[cote]?.creatures.find((candidate) => candidate.id === entiteId);
  const activation = armeCarteDe(entite)?.activation;
  if (!activation) return [];
  return (activation.modes ?? [{ id: null, label: null, description: null, effet: activation.effet }]);
}

// Gelé (Poigne de givre, Verglas) : la créature ni n'attaque ni ne bloque.
// Les Murs et `nePeutPasAttaquer` ne peuvent jamais attaquer,
// même prêts. Défenseur interdit l’attaque, mais pas le blocage ou les ripostes.
// Rapidité permet d’attaquer ou d’activer son effet dès l’arrivée, sauf au tour d’ouverture.
export const rpgPeutAttaquer = (entite) => entite && !estSite(entite) && cibleAttaquePermiseDefenseur(entite)
  && entite.ready && !entite.attaquee && !entite.defensePreparee && !estNeutraliseeEnCombat(entite) && !rpgSouffreMalInvocation(entite)
  && !entite.interditePremierTour
  && !(entite.empecheAttaqueToursRestants > 0) && !entite.mur && !entite.nePeutPasAttaquer;
const pret = rpgPeutAttaquer;
// Toute créature qui n'a pas attaqué peut bloquer dès son arrivée.
// Le gel, lui, ferme aussi la défense.
const peutBloquer = (entite) => entite && !estSite(entite)
  && !entite.reponseEngagee && !entite.attaquee && !estNeutraliseeEnCombat(entite)
  && !(entite.empecheBlocageToursRestants > 0);
// Pour la résolution d'un combat déjà déclaré : un bloqueur gelé après sa
// déclaration reste bloquant (comme un attaquant gelé reste attaquant avec
// 0 de force). On ignore donc gel et empêche-blocage pour retrouver le
// bloqueur déjà assigné.
const peutBloquerPourResolution = (entite) => entite && !estSite(entite) && !entite.attaquee;

/**
 * Qui peut bloquer qui :
 * — Attaque ciblée : l'attaquant qui frappe une créature (`frappeRapide` vrai)
 *   voit son attaque s'arrêter sur sa frappe — il n'y a plus rien à bloquer ;
 * — Infiltration : l'attaquant ne peut pas être bloqué du tout, par personne.
 *   Elle peut être permanente (imprimée, ou conférée par l'arme portée) ou
 *   accordée jusqu'à la fin du tour (le ralliement de Tin Hinan) ;
 * — Envol : un attaquant volant ne peut être bloqué que par une créature volante.
 */
export function rpgPeutBloquerAttaquant(bloqueur, attaquant, frappeRapide = false) {
  if (!bloqueur || !attaquant || estEtourdie(bloqueur) || bloqueur.reponseEngagee || estSite(bloqueur) || estSite(attaquant)) return false;
  // Seul MOBA attribue une voie aux entités : les blocages obligatoires
  // utilisent eux aussi ce prédicat et restent dans leur voie.
  if ((bloqueur.mobaLane || attaquant.mobaLane) && bloqueur.mobaLane !== attaquant.mobaLane) return false;
  if (frappeRapide) return false;
  if (!peutViserEnCombat(bloqueur, attaquant)) return false;
  return !attaquant.envol || Boolean(bloqueur.envol);
}

/**
 * Blocage forcé (l'Appât de la meute, l'Embuscade) : le défenseur doit
 * **déclarer** chaque créature marquée par le camp attaquant, en l'assignant
 * à un attaquant qu'elle peut légalement bloquer. Le moteur ne complète pas
 * l'affectation à sa place : sans cette déclaration, le combat n'est pas
 * recevable. Une créature marquée qui n'a aucun blocage légal (Envol,
 * Infiltration, Protection, frappe d’Attaque ciblée déjà dirigée contre une
 * créature…) n'a évidemment rien à déclarer.
 */
export function rpgBlocageForceValide(
  duel,
  cote,
  attaquantIds = [],
  blocages = {},
  ciblesAttaque = {},
) {
  if (!duel?.[cote] || !duel?.[autre(cote)]) return true;
  const adv = autre(cote);
  const ids = [...new Set(attaquantIds ?? [])];
  const attaquants = duel[cote].creatures.filter((entite) => ids.includes(entite.id));
  const frappeSurCreature = (attaquant) => Boolean(ciblesAttaque?.[attaquant?.id]);
  const assignations = new Map();
  for (const attaquant of attaquants) {
    const idsBloqueurs = blocages?.[attaquant.id] ?? [];
    const liste = Array.isArray(idsBloqueurs) ? idsBloqueurs : [idsBloqueurs];
    for (const bloqueurId of liste) {
      if (bloqueurId && !assignations.has(bloqueurId)) assignations.set(bloqueurId, attaquant);
    }
  }
  const legal = (bloqueur, attaquant) => Boolean(bloqueur && attaquant)
    && !frappeSurCreature(attaquant)
    && rpgPeutBloquerAttaquant(bloqueur, attaquant, false)
    && !rpgEstProtegee(attaquant, cardColors(ficheCapacitesEntite(bloqueur)));
  const forces = duel[adv].creatures
    .filter((entite) => peutBloquer(entite) && entite.blocageForce?.par === cote);
  for (const bloqueurForce of forces) {
    const ciblesLegales = attaquants.filter((attaquant) => legal(bloqueurForce, attaquant));
    if (!ciblesLegales.length) continue;
    const attaquantAssigne = assignations.get(bloqueurForce.id);
    if (!attaquantAssigne || !legal(bloqueurForce, attaquantAssigne)) return false;
  }
  return true;
}

/** Combat entre créatures : dégâts mutuels et capacités liées au combat. */
export function rpgAttaquerCreature(duel, cote, entiteId, cibleId) {
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  const attaquant = duel[cote].creatures.find((e) => e.id === entiteId);
  const cible = duel[autre(cote)].creatures.find((e) => e.id === cibleId);
  if (!attaquant || !cible) return { ok: false, raison: 'absente' };
  if (!pret(attaquant)) return { ok: false, raison: 'pas-pret' };
  if (!cibleAttaquePermiseDefenseur(attaquant, cible)) return { ok: false, raison: 'cible' };
  if (!peutViserEnCombat(attaquant, cible)) return { ok: false, raison: 'infiltration' };
  if (!duel.moba && duel.modeMana === RPG_MODE_MANA_ESSAI
    && !rpgCiblesIndividuellesClassique(duel, cote, entiteId).cibles.includes(cibleId)) return { ok: false, raison: 'cible' };
  const sansReponse = frappeSansReponse(attaquant, cible);
  const ciblee = Boolean(attaquant.coupRapide);
  const infiltrationAnnoncee = Boolean(attaquant.infiltration);
  rpgConsommerInfiltration(attaquant);
  // Toute attaque déclarée passe par une bannière : celle du Daimyō grandit
  // l'attaquant Samouraï avant les blessures, comme dans `rpgLancerAttaque`.
  appliquerBannieresAttaque(duel, cote, [attaquant]);
  attaquant.attaquee = true;
  declencherArmureAttaque(duel, cote, attaquant, cible);
  if (!duel[cote].creatures.some(e => e.id === entiteId)
    || !duel[autre(cote)].creatures.some(e => e.id === cibleId)) return { ok: true };

  gelerAdversaireDePorteur(duel, attaquant, cible);
  if (!sansReponse) gelerAdversaireDePorteur(duel, cible, attaquant);
  const carteAttaquant = ficheCapacitesEntite(attaquant);
  const carteCible = ficheCapacitesEntite(cible);
  const couleursAttaquant = cardColors(carteAttaquant);
  const couleursCible = cardColors(carteCible);
  const degatsAvantCombat = [];
  ajouterDegatsCapaciteAvantCombat(degatsAvantCombat, cote, carteAttaquant, cible, attaquant, 'attaque');
  if (!ciblee) ajouterDegatsCapaciteAvantCombat(degatsAvantCombat, autre(cote), carteCible, attaquant, cible, 'blocage');
  // Attaque ciblée et Infiltration ne déclenchent pas les effets de blocage
  // contre l'attaquant ; la Contre-attaque explicite garde son déclenchement.
  appliquerDegatsDeCombatSimultanes(duel, sansReponse
    ? degatsAvantCombat.filter((coup) => !(coup.cote === cote && coup.entiteId === attaquant.id))
    : degatsAvantCombat);
  if (!sansReponse && !ciblee) resoudreCapaciteBlocage(duel, autre(cote), cible.id, attaquant.id);
  // Les capacités déclenchées à la déclaration se résolvent avant les
  // blessures de combat ; seules ces dernières sont annulées par le renvoi.
  if (tenterRenvoiSphere(duel, cote, attaquant, autre(cote), cible)
    || (!sansReponse && tenterRenvoiSphere(duel, autre(cote), cible, cote, attaquant))) {
    rpgActionsEtat(duel);
    return { ok: true };
  }

  const coupsNormaux = [];
  // La Traque du Chasseur paie aussi dans ce duel de créatures : il y
  // « attaque » bel et bien sa cible.
  const traque = bonusTraquePirates(attaquant, cible);
  if (duel[cote].creatures.some((entite) => entite.id === attaquant.id)) {
    coupsNormaux.push({
      cote: autre(cote), entiteId: cible.id, amount: estNeutraliseeEnCombat(attaquant) ? 0
        : carteAttaquant?.critiqueEnInfiltration && infiltrationAnnoncee
          ? tirerCoupCritique(duel, rpgAttaquantPourInfiltration(attaquant, infiltrationAnnoncee), attaquant.atk + traque, hasardParDuel.get(duel) ?? Math.random, cible).force
          : attaquant.atk + traque,
      infiltrationAnnoncee, attaqueDeclaree: true, rapide: ciblee,
      sourceElement: couleursAttaquant, sourceType: 'attaque',
      sourceCote: cote, sourceId: attaquant.id,
    });
    if (traque > 0) duel.log.push(`Traque : ${attaquant.name} gagne +${traque}/+0 contre ${cible.name} pour ce combat.`);
  }
  if (!sansReponse && !ciblee && !(attaquant.distance && !cible.distance && !cible.coupRapide && !cible.contreAttaque)
    && duel[autre(cote)].creatures.some((entite) => entite.id === cible.id)) {
    coupsNormaux.push({
      cote, entiteId: attaquant.id, amount: estNeutraliseeEnCombat(cible) ? 0 : cible.atk,
      sourceElement: couleursCible, sourceType: 'attaque',
      sourceCote: autre(cote), sourceId: cible.id,
    });
  }
  const esquivesCombat = appliquerDegatsDeCombatSimultanes(duel, coupsNormaux) ?? [];
  esquivesCombat.push(...riposteMeleeApresTir(duel, cote, attaquant, cible, { sansReponse: sansReponse || ciblee }));
  // La Contre-attaque explicite est la seule blessure de retour permise par
  // Attaque ciblée ; elle se déclenche même si la frappe a détruit sa porteuse.
  const coupCible = coupsNormaux.find((coup) => coup.rapide && coup.contreAttaqueAtteinte);
  if (coupCible) riposteDeContreAttaque(duel, cible, { type: 'creature', cote, entiteId: attaquant.id });
  // Le renvoi de la Tour des Flots se résout après les blessures : l’attaquant
  // a d’abord le temps d’infliger les siennes à la Tour.
  if (!sansReponse && !ciblee) resoudreCapaciteBlocage(duel, autre(cote), cible.id, attaquant.id, true, cible);
  // Contre-attaque : le duel de créatures rend les coups esquivés.
  for (const esquive of esquivesCombat ?? []) {
    const defenseur = duel[esquive.cote]?.creatures.find((entite) => entite.id === esquive.entiteId);
    if (!defenseur || (defenseur.id === cible.id && sansReponse)) continue;
    riposteDeContreAttaque(duel, defenseur, esquive.source);
  }
  rpgActionsEtat(duel);
  croissanceApresCombat(duel, [[cote, attaquant, cible], [autre(cote), cible, attaquant]]);
  return { ok: true };
}

/** Cible automatique pour l'IA et les effets globaux ; l'interface laisse
 *  le joueur choisir la cible des sorts qui la demandent. Le choix est
 *  tactique : un kill sur la meilleure valeur, la menace principale, ou le
 *  sorcier quand c'est le meilleur coup (surtout quand il est létal). */
export function rpgCibleAuto(duel, cote, carte, sourceId = null) {
  if (carte?.arrivee?.type === 'exil-temporaire') {
    return duel[cote].creatures.find((entite) => entite.id !== sourceId && !estSite(entite))?.id ?? null;
  }
  if (carte?.arrivee?.type === 'renvoi-ou-destruction') {
    const attaquants = duel.combatDeclare?.cote === autre(cote) && duel.tour !== cote
      ? duel.combatDeclare.attaquants : null;
    return duel[autre(cote)].creatures.find((entite) => !estSite(entite)
      && (!attaquants || attaquants.includes(entite.id))
      && !rpgEstProtegee(entite, cardColors(carte)))?.id ?? null;
  }
  if (rpgArriveeExigeAttaquant(duel, carte)) {
    const combat = duel.combatDeclare;
    if (combat?.cote !== autre(cote)) return null;
    return duel[autre(cote)].creatures.find((c) => combat.attaquants.includes(c.id) && !rpgEstProtegee(c, cardColors(carte)))?.id ?? null;
  }
  return choisirCibleAutoIA(duel, cote, carte, { sourceId });
}

/** Un contre ne vise que la carte que le sorcier vient d'annoncer. `cible` : 'carte'
 *  (n'importe quelle carte), 'sort' ou 'sort-ou-activation' (magies seulement
 *  dans cette branche ; les activations passent par effetCreatureEnAttente).
 *  `contre` restreint les couleurs visées. */
function contreCorrespond(effet, carte) {
  if (['effet-creature', 'activation'].includes(effet.cible)) return false;
  if (['sort', 'sort-ou-activation', 'sort-ou-effet-creature'].includes(effet.cible) && !magieById(carte.id)) return false;
  // Écueil : ne contre que les créatures (héros et jetons compris) — jamais
  // un sort, jamais une arme. Le cas `carte` (le Contresort des abîmes)
  // accepte tout, `sort` (le Silence d’écume) les seules magies.
  if (effet.cible === 'creature') {
    const kind = carte?.kind ?? 'creature';
    if (kind !== 'creature' && kind !== 'hero') return false;
  }
  if (effet.contre && !cardColors(carte).some((couleur) => effet.contre.includes(couleur))) return false;
  return true;
}

/**
 * Un contre n'a de sens que face à une annonce adverse qu'il peut viser.
 * L'interface s'en sert pour ne pas allumer une carte injouable : sans ça, le
 * joueur tape sa carte, confirme, et rien ne se passe — indéfiniment.
 *
 * @returns {boolean} vrai si la carte n'est pas un contre, ou si elle a une
 *   annonce adverse légale à contrer maintenant.
 */
export function rpgContreJouable(duel, cote, carte) {
  if (rpgCarteEmbuscade(carte) && carte?.contreAnnonceCreature) return true;
  if (duel.moba && carte?.contreAnnonceCreature) return duel.tour === cote;
  if (carte?.contreAnnonceCreature) return duel.tour === cote
    || (duel.fenetreReponse && annonceCreatureDepuisMain(duel, cote, duel.annonce));
  if (carte?.effet?.type !== 'contresort') return true;
  const annonce = duel.annonce;
  if (!annonce || annonce.cote === cote) return false;
  const visee = duelCardById(annonce.carteId) ?? magieById(annonce.carteId) ?? armeById(annonce.carteId);
  return Boolean(visee && contreCorrespond(carte.effet, visee));
}

/** Une créature peut-elle être désignée par ce sort ? Même porte que le
 *  lancement (`rpgLancerMagie`) et que l'allumage des cibles sur la table :
 *  pas un Site, pas protégée contre la couleur du sort, et jamais le Serpent
 *  du monde, qu'aucune magie ne peut viser. */
function entiteCiblableParSort(entite, carte) {
  return Boolean(entite)
    && (rpgSortViseUneZone(carte) || rpgCibleSortVisible(entite))
    && !rpgEstProtegee(entite, cardColors(carte))
    && !rpgEstProtegeeDesSorts(entite, cardColors(carte))
    && !siteProtege(entite)
    && !(['retour-main', 'renvoi-main'].includes(carte?.effet?.type) && estSite(entite))
    && cibleRespecteCoutMax(carte, entite);
}

/** Portées qui frappent une zone sans désigner une seule créature. Même si
 *  l'interface transmet un `cibleId` pour l'animation, ces sorts ne sont pas
 *  des sorts « ciblants » : la parade ne les annule pas en entier — elle
 *  n'épargne que sa porteuse, au fil de la résolution (`paradeZoneBloque`). */
const CIBLES_SORT_ZONE = new Set([
  'creatures-adverses', 'toutes-alliees', 'toutes-creatures', 'toutes-autres', 'toutes',
]);

/**
 * Le sort balaie-t-il tout un camp plutôt qu'une cible désignée ? La table s'en
 * sert pour couvrir un côté entier du plateau — la tempête de sable de zone —
 * au lieu de dessiner une lame par carte. Exporté pour que l'animation lise
 * exactement la même table de cibles que la résolution du sort.
 */
export const rpgSortViseUneZone = (carte) => CIBLES_SORT_ZONE.has(carte?.effet?.cible);

/**
 * Le bouclier d'une créature est une parade à usage unique : elle bloque le
 * premier sort ADVERSE qui la désigne. La créature reste une cible légale —
 * c'est même ainsi que la parade se consume — mais le sort ne résout rien.
 * Un sort du camp de la créature (renfort, Parade de verre, Défi du Jarl sur
 * son propre champion) ne peut pas être bloqué. Les sorts de zone, eux, ne
 * sont pas annulés ici : ils se résolvent et chaque parade n'épargne que sa
 * propre porteuse (voir `paradeZoneBloque`).
 */
function bouclierQuiBloque(duel, cote, cibleId) {
  if (!cibleId || cibleId === 'sorcier') return null;
  const visee = duel[autre(cote)].creatures.find((entite) => entite.id === cibleId);
  return rpgBouclierEstActif(visee) ? visee : null;
}

/**
 * Ce sort a-t-il, là, tout de suite, de quoi se lancer ?
 *
 * Un sort qui désigne une créature — dégâts ou malus sur une adverse, bouclier
 * ou renvoi sur une alliée, les deux champions du Défi du Jarl — n'a aucune
 * cible valide quand la table ne porte aucune créature qu'il peut légalement
 * viser : le moteur refuserait le lancement (`raison: 'cible'`), donc la main
 * ne doit pas l'allumer. C'est l'équivalent, pour les cibles, de
 * `rpgContreJouable` pour les contres : sans ça, le joueur tape une carte
 * illuminée, confirme, et rien ne se passe.
 *
 * Les sorts qui ne désignent rien (zone, pioche, soin du sorcier, dégâts
 * adressés au sorcier adverse…) gardent toujours une cible valide : ils se
 * lancent quelle que soit la table. La Réanimation, elle, désigne au
 * cimetière : sans créature à y relever, elle n'a pas de cible non plus.
 *
 * @returns {boolean} vrai si la carte n'est pas un sort, ou si elle a au
 *   moins une cible légale maintenant.
 */
export function rpgSortACibleValide(duel, cote, carte) {
  if (carte?.kind !== 'magie') return true;
  if (carte.effet?.type === 'contresort') return rpgContreJouable(duel, cote, carte);
  if (carte.effet?.type === 'equiper-cimetiere') return duel[cote].cimetiere.some((id) => !equipementRetire(id) && carteEstArme(cardById(id)))
    && duel[cote].creatures.some((entite) => !entite.mur && entiteCiblableParSort(entite, carte));
  if (carte.renfortUneFois && renfortDejaJoue(duel[cote], carte.id)) return false;
  if (carte.effet?.type === 'renfort-choisi') return true;
  if (carte.effet?.type === 'renfort-ascension') {
    const plan = planRenfortAscension(duel[cote], carte.effet);
    return Boolean(emplacementRenfort(duel, cote) && plan.length
      && (!duel.moba || plan.some((choix) => CARTES_COMBAT_AUDITEES.has(choix.id))));
  }
  if (carte.effet?.type === 'reanimation') {
    return candidatsReanimation(duel, cote, carte.effet).length > 0
      && (!carte.effet.renfortAscension || Boolean(emplacementRenfort(duel, cote)));
  }
  const adv = autre(cote);
  const aCibleAlliee = duel[cote].creatures.some((entite) => entiteCiblableParSort(entite, carte));
  const aCibleEnnemie = duel[adv].creatures.some((entite) => entiteCiblableParSort(entite, carte));
  // Le Défi du Jarl désigne deux créatures : sans champion des deux côtés,
  // le duel n'a pas lieu.
  if (carte.effet?.type === 'combat' && carte.effet?.sourceCible === 'creature-amie') {
    return aCibleAlliee && aCibleEnnemie;
  }
  if (carte.effet?.type === 'degats' && carte.effet?.cible === 'creature') {
    // Certains sorts peuvent aussi frapper le sorcier adverse directement.
    return aCibleEnnemie || Boolean(carte.cibles?.includes('sorcier'));
  }
  if (carte.effet?.type === 'buff' && carte.effet.cible === 'creature') return aCibleAlliee || aCibleEnnemie;
  if (carte.effet?.type === 'destruction-cible') {
    return aCibleAlliee || aCibleEnnemie;
  }
  if (carte.effet?.type === 'destruction-arme') {
    return duel[adv].creatures.some((entite) => entiteCiblableParSort(entite, carte)
      && armesPortees(entite).length > 0);
  }
  if (['debuff', 'empeche-blocage', 'blocage-force'].includes(carte.effet?.type)) return aCibleEnnemie;
  if (carte.effet?.type === 'retour-main') {
    if (carte.effet.cible === 'toutes-autres') return true;
    return carte.effet.cible === 'creature-amie' ? aCibleAlliee : aCibleEnnemie;
  }
  if (['bouclier', 'arme'].includes(carte.effet?.type) && carte.effet?.cible === 'creature-amie') return aCibleAlliee;
  if (carte.effet?.cible === 'creature-amie') return aCibleAlliee;
  if (carte.effet?.cible === 'creature') return aCibleEnnemie;
  return true;
}

/** Contrer : répond à une annonce adverse (ou à la carte du joueur que l'IA contre).
 * La carte visée et le contre paient tous deux leur coût, puis vont au cimetière
 * sans résoudre l'effet de la carte visée (Déflection fait aussi piocher).
 * Son propriétaire récupère la moitié du coût imprimé en or, arrondie à l’inférieur.
 * `annonce` : { cote, carteId } ; par défaut l'annonce en cours du sorcier. */
function contrerAnnonce(duel, cote, carte, annonce = duel.annonce, source = null) {
  const camp = duel[cote];
  if (!annonce || annonce.cote === cote) return { ok: false, raison: 'rien-a-contrer' };
  const cible = duelCardById(annonce.carteId) ?? magieById(annonce.carteId) ?? armeById(annonce.carteId);
  if (!cible || !contreCorrespond(carte.effet, cible)) return { ok: false, raison: 'cible' };
  const cout = source ? coutActivation(ficheCapacitesEntite(source).activation) : carte;
  if (!rpgPeutPayer(camp, cout)) return { ok: false, raison: 'mana' };
  const campAnnonce = duel[annonce.cote];
  // MOBA reserves its announced spell and pays all costs before responses.
  const reserveMoba = Boolean(duel.moba && (annonce === duel.mobaSortEnAttente || annonce === duel.mobaCreatureEnAttente));
  if (source && !reserveMoba && !(campAnnonce[zoneDeJeu(cible)] ?? []).includes(cible.id)) return { ok: false, raison: 'pas-en-main' };
  if (!reserveMoba && !rpgPeutPayer(campAnnonce, cible)) return { ok: false, raison: 'mana' };
  if (!reserveMoba && annonce.invocationSpeciale && MOBA_EMBUSCADES_IMPRIMEES[cible.id]?.cout && (annonce.choixCoutInvocation == null || !rpgCoutInvocationSpecialeDisponible(duel, annonce.cote, cible.id, annonce.choixCoutInvocation))) return { ok: false, raison: 'condition-embuscade' };

  // Les matériaux d'Ascension restent dus si l'annonce est contrée.
  let materiauxReponse = [];
  if (source && duelCardById(cible.id)) {
    if (estCarteAscension(cible)) {
      const ids = annonce.sacrificeIds ?? (annonce.cote === 'sorcier' && !duel.pvp
        ? (combinaisonsAscension(campAnnonce, cible)[0] ?? []).map((e) => e.id) : []);
      materiauxReponse = ids.map((id) => campAnnonce.creatures.find((e) => e.id === id));
      if (materiauxReponse.some((e) => !e) || !validerMateriauxAscension(campAnnonce, cible, ids).ok)
        return { ok: false, raison: 'sacrifice' };
    }
  }

  // Payer la carte lancée, même si elle est immédiatement contrecarrée, puis
  // payer le contresort. Les cartes du joueur restent en main jusque-là ; les
  // annonces du sorcier ne paient normalement qu'à leur résolution.
  if (!reserveMoba) {
    payer(duel, annonce.cote, cible);
    marquerInvocationMoba(duel, annonce.cote, cible, Boolean(annonce.invocationSpeciale));
    if (annonce.invocationSpeciale) rpgPayerCoutInvocationSpeciale(duel, annonce.cote, cible.id, annonce.choixCoutInvocation);
  }
  payer(duel, cote, cout);
  if (source) {
    rpgConsommerInfiltration(source);
    journaliserFlashCarte(duel, cote, source.id, source.carteId, 'reponse');
  }
  if (materiauxReponse.length) {
    for (const victime of materiauxReponse) {
      duel.log.push(`${annonce.cote === 'joueur' ? 'Vous sacrifiez' : 'Le sorcier sacrifie'} ${victime.name} pour invoquer ${cible.name}.`);
      if (duel.moba) mobaRetirer(duel.moba, annonce.cote, victime.id);
      sacrifierCreature(duel, annonce.cote, victime);
    }
  }
  // Un boss contré retourne dans sa réserve : le gardien devra le repayer.
  if (!estBossTour(cible)) {
    const main = campAnnonce[zoneDeJeu(cible)] ?? [];
    if (!reserveMoba && main.includes(annonce.carteId)) main.splice(main.indexOf(annonce.carteId), 1);
    duel[annonce.cote].cimetiere.push(annonce.carteId);
  }
  rembourserCarteContree(duel, annonce.cote, cible);
  if (source) {
    rpgMarquerActivationUtilisee(source);
    source.aActiveEffetCeTour = true;
    source.reponseEngagee = true;
    source.contrePrepare = false;
    source.ready = false;
  } else {
    camp.main.splice(camp.main.indexOf(carte.id), 1);
    camp.cimetiere.push(carte.id);
  }
  if (annonce === duel.annonce) {
    duel.annonce = null;
    duel.fenetreReponse = false;
  } else if (reserveMoba) {
    if (annonce === duel.mobaSortEnAttente) duel.mobaSortEnAttente = null;
    else duel.mobaCreatureEnAttente = null;
    duel.fenetreReponse = false;
  }
  // Le Lien d'un contresort se lit ici : la carte ne passe pas par la
  // résolution ordinaire des magies (elle rend la main tout de suite), donc
  // c'est `contrerAnnonce` qui applique son renfort — la Déflection du Serpent
  // du monde pioche deux cartes au lieu d'une.
  const lienActif = !source && lienSatisfait(carte, camp.creatures);
  const effetContre = source ? carte.effet : effetLie(carte, lienActif);
  if (lienActif) {
    duel.log.push(`Lien — ${duelCardById(carte.lien.ancre)?.name ?? 'l’ancre'} renforce ${carte.name}.`);
  }
  for (let i = 0; i < (effetContre.pioche ?? 0); i += 1) rpgPiocher(duel, cote);
  duel.log.push(cote === 'joueur'
    ? `Vous contrez ${cible.name} avec ${carte.name}.`
    : `Le sorcier contre ${cible.name} avec ${carte.name}.`);
  journaliserAnimationCombat(duel, { type: 'projectile-combat', variante: 'contre',
    source: source ? { type: 'creature', cote, entiteId: source.id } : { type: 'sorcier', cote },
    cible: { type: 'sorcier', cote: annonce.cote, ...(annonce.laneId ? { mobaVoies: [annonce.laneId] } : {}) } });
  return { ok: true, contre: true, parIA: cote === 'sorcier', carteContree: annonce.carteId, carteContre: carte.id };
}

/** L'IA peut contrer une carte sans coût imprimé, ou une carte de coût 2 ou plus. */
function choisirContreIA(duel, carte) {
  if (!carte || (carte.cost != null && carte.cost < 2)) return null;
  const candidats = duel.sorcier.main
    .map((id) => cardById(id))
    .filter((c) => ((c?.effet?.type === 'contresort' && contreCorrespond(c.effet, carte))
      || (c?.contreAnnonceCreature && !rpgCarteEmbuscade(c) && duelCardById(carte.id) && !jetonById(carte.id)
        && carte.kind !== 'site' && invocationPossible(duel, 'sorcier', c)))
      && rpgPeutPayer(duel.sorcier, c));
  return candidats[0] ?? null;
}

/**
 * La cible SUPPLÉMENTAIRE qu'un Lien exige (le Poids de la Barbe Noire, qui
 * désigne en plus une créature adverse pour -3/-3).
 *
 * `null` quand le Lien n'en demande pas, ou quand son ancre n'est pas en jeu.
 * Sinon la créature désignée si elle est légale — une créature adverse, ni
 * protégée par la couleur du sort, ni protégée des sorts. Sans désignation
 * (l'IA, un sort poussé sans cible), la meilleure proie est retenue : le Lien
 * frappe toujours, il ne se contente pas de ne rien faire.
 */
function cibleDuLien(duel, cote, carte, cibleId, { auto = false } = {}) {
  const lien = carte?.lien;
  if (!lien?.cible || !lien?.debuff) return null;
  if (!lienSatisfait(carte, duel[cote].creatures)) return null;
  const adv = autre(cote);
  const legales = duel[adv].creatures.filter((entite) => entite.pv > 0
    && rpgCibleSortVisible(entite)
    && !estSite(entite)
    && !rpgEstProtegee(entite, cardColors(carte))
    && !rpgEstProtegeeDesSorts(entite, cardColors(carte), 'magie'));
  if (!legales.length) return null;
  const designee = cibleId && cibleId !== 'sorcier'
    ? legales.find((entite) => entite.id === cibleId)
    : null;
  if (designee) return designee;
  return auto ? legales.slice().sort((a, b) => (b.atk ?? 0) - (a.atk ?? 0))[0] : null;
}

/** Déplace une arme choisie du cimetière vers un porteur, avec ses effets
 * d'attachement et sa propre règle de Lien, comme Mémoire de l'armurerie. */
function equiperDepuisCimetiere(duel, cote, porteur, armeId) {
  const camp = duel[cote];
  const index = camp.cimetiere.lastIndexOf(armeId);
  const arme = cardById(armeId);
  if (index < 0 || equipementRetire(armeId) || !carteEstArme(arme) || !porteur || !camp.creatures.includes(porteur)) return false;
  retirerCarteCimetiere(camp, index);
  noterSortieCimetiere(duel, cote, arme.id, 'jeu', porteur.id);
  if (arme.kind === 'arme') resoudreAttachementArme(duel, cote, arme, porteur);
  else {
    appliquer(duel, cote, arme.effet, porteur.id, null, cardColors(arme), null, arme.id);
    appliquerLiensArmes(duel);
  }
  return true;
}

/** Lancer une magie : sorcellerie pendant son tour, sort de réponse aussi hors de son tour. */
export function rpgLancerMagie(duel, cote, carteId, cibleId = null, cibleAllieeId = null, options = null) {
  if (sortTransfere(carteId)) return { ok: false, raison: 'sort-transfere' };
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  const camp = duel[cote];
  const adv = autre(cote);
  const carte = magieById(carteId);
  if (!carte) return { ok: false, raison: 'inconnue' };
  if (carte.effet?.type === 'arme' && cardById(camp.creatures.find(e => e.id === cibleId)?.carteId)?.kind === 'site') return { ok: false, raison: 'cible' };
  const attenteMoba = duel.moba && options?.resoudreSortMoba && duel.mobaSortEnAttente;
  const dejaPayee = Boolean(attenteMoba && attenteMoba.cote === cote && attenteMoba.carteId === carteId
    && attenteMoba.cibleId === cibleId && (attenteMoba.cibleSecondaireId ?? null) === (cibleAllieeId ?? null));
  if (!dejaPayee && !camp.main.includes(carteId)) return { ok: false, raison: 'pas-en-main' };
  // Ces nouveaux soutiens sont des sorcelleries : aucune invocation gratuite
  // pendant une réponse, un choix obligatoire, le mulligan ou une partie finie.
  if (carte.renfortUneFois && !timingAscensionValide(duel, cote, { resolutionMoba: dejaPayee })) return { ok: false, raison: 'timing' };
  if (!dejaPayee && carte.renfortUneFois && renfortDejaJoue(camp, carteId)) return { ok: false, raison: 'renfort-limite' };
  if (carte.effet.type === 'renfort-ascension' && (!planRenfortAscension(camp, carte.effet).length || !emplacementRenfort(duel, cote))) return { ok: false, raison: 'cible' };
  // Sort de réponse : le camp qui n'a pas la main peut le jouer pendant une
  // fenêtre de réponse (blocage, fin de tour), joueur comme sorcier.
  const fenetreEphémère = cote !== duel.tour
    && (duel.fenetreReponse || (duel.pvp && duel.phase === 'blocage' && duel.combatDeclare?.cote === autre(cote)))
    && carte.instant;
  if (duel.tour !== cote && !fenetreEphémère) return { ok: false, raison: 'timing' };
  // La faveur du Kraken : le Prix en PV reste dû — et un contresort, qui ne vit qu'en réponse à une annonce,
  // n'entre pas dans la faveur.
  const lancementGratuit = duel.magieGratuite?.cote === cote && carte.effet.type !== 'contresort';
  const prixMoba = Boolean(duel.moba && (carte.prixPv ?? 0) > 0);
  if (prixMoba && !dejaPayee && typeof options?.payerPrixPv !== 'function') return { ok: false, raison: 'prix-voie' };
  if (dejaPayee) {
    // Le coût a déjà été acquitté lors de l'annonce.
  } else if (lancementGratuit) {
    if (!prixMoba && (carte.prixPv ?? 0) > 0 && camp.pv <= carte.prixPv) return { ok: false, raison: 'mana' };
  } else if (!rpgPeutPayer(camp, carte, { ignorerPrixPv: prixMoba })) return { ok: false, raison: 'mana' };
  if (carte.effet.type === 'contresort') return contrerAnnonce(duel, cote, carte, options?.contrerCreatureMoba && duel.moba ? duel.mobaCreatureEnAttente : options?.contrerSortMoba && duel.moba ? duel.mobaSortEnAttente : duel.annonce);
  if (!rpgSortViseUneZone(carte)) {
    for (const id of [cibleId, cibleAllieeId]) {
      const visee = [...camp.creatures, ...duel[adv].creatures].find(e => e.id === id);
      if (visee && !rpgCibleSortVisible(visee)) return { ok: false, raison: 'infiltration' };
    }
  }
  if (carte.effet.type === 'equiper-cimetiere') {
    const porteur = camp.creatures.find((entite) => entite.id === cibleId);
    if (!porteur || porteur.mur || !entiteCiblableParSort(porteur, carte)) return { ok: false, raison: 'cible' };
    if (!carteEstArme(cardById(cibleAllieeId)) || !camp.cimetiere.includes(cibleAllieeId)) return { ok: false, raison: 'arme-cimetiere' };
  }
  // Le Serpent du monde : protégé contre les magies et les sorcelleries —
  // aucun sort ne peut le viser, quel que soit le camp du lanceur.
  for (const idVise of [cibleId, cibleAllieeId]) {
    // A paid MOBA Poids no longer targets its former Link creature if its
    // anchor has left before resolution. Its lane transfer remains valid.
    if (duel.moba && carteId === 'le-poids' && !lienSatisfait(carte, camp.creatures)) continue;
    if (!idVise || idVise === 'sorcier') continue;
    const visee = [...duel.joueur.creatures, ...duel.sorcier.creatures]
      .find((entite) => entite.id === idVise);
    if (rpgEstProtegeeDesSorts(visee, cardColors(carte)) || siteProtege(visee)) return { ok: false, raison: 'protection' };
  }

  // Le Lien qui exige une cible supplémentaire : sans créature adverse
  // légale, le sort ne se lance pas — et le mana reste entier, comme pour un
  // renvoi sans cible. Une créature désignée mais protégée est refusée.
  if (carte.lien?.cible && carte.lien?.debuff && lienSatisfait(carte, camp.creatures)) {
    const advLien = autre(cote);
    const legales = duel[advLien].creatures.filter((entite) => entite.pv > 0
      && rpgCibleSortVisible(entite)
      && !estSite(entite)
      && !rpgEstProtegee(entite, cardColors(carte))
      && !rpgEstProtegeeDesSorts(entite, cardColors(carte), 'magie'));
    if (!legales.length) return { ok: false, raison: 'cible' };
    if (cibleId && cibleId !== 'sorcier' && !legales.some((entite) => entite.id === cibleId)) {
      return { ok: false, raison: 'cible' };
    }
  }
  if (carte.effet.type === 'degats' && carte.effet.cible === 'creature') {
    if (carte.effet.choixDegats && cibleAllieeId) {
      const premiere = duel[adv].creatures.find((entite) => entite.id === cibleId);
      const seconde = duel[adv].creatures.find((entite) => entite.id === cibleAllieeId);
      if (!premiere || !seconde || premiere.id === seconde.id) return { ok: false, raison: 'cible' };
      if (rpgEstProtegee(premiere, cardColors(carte)) || rpgEstProtegee(seconde, cardColors(carte))) return { ok: false, raison: 'protection' };
    }
    if (cibleId === 'sorcier') {
      if (!carte.cibles?.includes('sorcier')) return { ok: false, raison: 'cible' };
    } else {
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (!cible) return { ok: false, raison: 'cible' };
      if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
    }
  }
  if (['bouclier', 'arme'].includes(carte.effet.type) && carte.effet.cible === 'creature-amie') {
    const cible = camp.creatures.find((entite) => entite.id === cibleId);
    if (!cible) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  if (carte.effet.type === 'retour-main' && carte.effet.cible !== 'toutes-autres') {
    // Le renvoi exige une créature sur la table : `creature` vise le camp
    // adverse, `creature-amie` le camp du lanceur. Sans cible légale, le sort
    // ne se lance pas et le mana n'est pas payé.
    const campCible = carte.effet.cible === 'creature-amie' ? camp : duel[adv];
    const cible = campCible.creatures.find((entite) => entite.id === cibleId);
    if (!cible || estSite(cible)) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  if (carte.effet.type === 'debuff' || carte.effet.type === 'empeche-blocage') {
    // Le venin de la Vipère (et sa sœur d'ébène Bakunawa, en sort) exige une
    // créature adverse à marquer ; la protection contre l'eau la refuse.
    const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
    if (!cible) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  if (carte.effet.type === 'buff' && ['creature', 'creature-amie'].includes(carte.effet.cible)) {
    const candidats = carte.effet.cible === 'creature-amie' ? camp.creatures : [...camp.creatures, ...duel[adv].creatures];
    const cible = candidats.find(e => e.id === cibleId);
    if (!cible || estSite(cible)) return { ok: false, raison: 'cible' };
    if (!entiteCiblableParSort(cible, carte)) return { ok: false, raison: 'protection' };
  }
  if (carte.effet.type === 'destruction-cible') {
    const cible = [...camp.creatures, ...duel[adv].creatures].find((entite) => entite.id === cibleId);
    if (!cible || siteProtege(cible) || !cibleRespecteCoutMax(carte, cible)) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte)) || rpgEstProtegeeDesSorts(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  if (carte.effet.type === 'destruction-arme') {
    // Brise-lame : sans créature adverse équipée, le sort ne se lance pas et
    // le mana reste entier, comme un renvoi sans cible.
    const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
    if (!cible || !armesPortees(cible).length) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  if (carte.effet.type === 'reanimation') {
    // La Réanimation ne se lance qu'avec une créature au cimetière — le mana
    // reste entier, comme pour un renvoi sans cible.
    if (!candidatsReanimation(duel, cote, carte.effet).length
      || (carte.effet.renfortAscension && !emplacementRenfort(duel, cote))) return { ok: false, raison: 'cible' };
  }
  const creatureRetourneeEnMain = carte.effet.type === 'retour-main'
    ? (carte.effet.cible === 'creature-amie'
      ? camp.creatures.find((entite) => entite.id === cibleId)
      : duel[adv].creatures.find((entite) => entite.id === cibleId)
        ?? camp.creatures.find((entite) => entite.id === cibleId))
    : null;
  if (carte.effet.type === 'combat' && carte.effet.sourceCible === 'creature-amie') {
    // Le Défi du Jarl : deux désignations — votre champion, puis la créature
    // adverse. Sans les deux, le duel n'a pas lieu et le mana reste entier.
    const champion = camp.creatures.find((entite) => entite.id === cibleAllieeId);
    const adverse = duel[adv].creatures.find((entite) => entite.id === cibleId);
    if (!champion || !adverse) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(champion, cardColors(carte)) || rpgEstProtegee(adverse, cardColors(carte))) {
      return { ok: false, raison: 'protection' };
    }
  }
  if (carte.effet.type === 'blocage-force') {
    // L’Appât de la meute exige une créature adverse à marquer.
    const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
    if (!cible) return { ok: false, raison: 'cible' };
    if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
  }
  // **La zone du sort.** Un sort de masse ne balaie plus la table : il tombe
  // sur la zone que le lanceur désigne (`options.zone`, voir `rpgZones.js`).
  // Une zone d'une autre forme est refusée — la carte impose la sienne — et
  // l'absence de zone laisse le moteur prendre la plus rentable (IA, PvP
  // automatique, réponses). Le MOBA garde ses voies : pas de zone chez lui.
  const formeZoneSort = duel.moba ? null : zoneFormeCarte(carteId);
  if (formeZoneSort && options?.zone) {
    const zoneVoulue = options.zone;
    if (zoneVoulue.forme !== formeZoneSort || !zoneValide(zoneVoulue)) return { ok: false, raison: 'zone' };
  }
  const zoneSort = formeZoneSort ? (zoneValide(options?.zone) ? options.zone : null) : null;
  const optionsSort = zoneSort ? { ...(options ?? {}), zone: zoneSort } : options;

  if (!dejaPayee && cote === 'joueur' && !duel.annonce && !duel.pvp) {
    const effetIA = choisirEffetReponseIA(duel, { cote, carteId, cibleId, cibleSecondaireId: cibleAllieeId, ...(zoneSort ? { zone: zoneSort } : {}) });
    if (effetIA) {
      if (lancementGratuit) duel.magieGratuite = null;
      if (carte.renfortUneFois) marquerRenfort(camp, carteId);
      return effetIA;
    }
    const contreIA = choisirContreIA(duel, carte);
    if (contreIA) {
      // Même contrecarré, le sort gratuit a été lancé : la faveur du Kraken
      // est consommée.
      if (lancementGratuit) duel.magieGratuite = null;
      if (carte.renfortUneFois) marquerRenfort(camp, carteId);
      return contrerAnnonce(duel, 'sorcier', contreIA, { cote: 'joueur', carteId });
    }
  }
  if (!dejaPayee && cote === 'sorcier' && !duel.annonce && !duel.pvp && !duel.moba) {
    const effetJoueur = choisirEffetReponseIA(duel, { cote, carteId, cibleId, cibleSecondaireId: cibleAllieeId, ...(zoneSort ? { zone: zoneSort } : {}) }, 'joueur');
    if (effetJoueur) {
      if (lancementGratuit) duel.magieGratuite = null;
      if (carte.renfortUneFois) marquerRenfort(camp, carteId);
      return effetJoueur;
    }
  }

  if (dejaPayee) {
    // La carte est déjà hors de la main et son coût est réglé.
  } else if (lancementGratuit) {
    // La faveur du Kraken : pas de mana — seul le Prix en PV, s'il existe.
    if ((carte.prixPv ?? 0) > 0) {
      if (prixMoba) options.payerPrixPv(carte.prixPv);
      else camp.pv = Math.max(1, camp.pv - carte.prixPv);
      rpgNoterPrixPv(duel, cote, carte.prixPv);
      duel.log.push(`${cote === 'joueur' ? 'Vous payez' : 'Le sorcier paie'} ${carte.prixPv} PV${prixMoba ? ' de voie' : ''} pour ${carte.name ?? 'la carte'}.`);
    }
    duel.magieGratuite = null;
    duel.log.push(`${carte.name} est lancée grâce au Kraken.`);
  } else {
    payer(duel, cote, carte, options);
  }
  if (!dejaPayee) {
    camp.main.splice(camp.main.indexOf(carteId), 1);
    if (carte.renfortUneFois) marquerRenfort(camp, carteId);
  }
  if (!dejaPayee && options?.annoncerSortMoba && duel.moba) {
    const cibleVoie = cibleId === 'sorcier' || options.cibleVoieMoba;
    const cibleCote = (options.reanimationMoba ? cote : null) ?? options.ciblePiocheMoba ?? options.cibleMainMoba ?? options.cibleZoneMoba ?? (options.cibleCombatMoba ? 'tous' : null) ?? (options.cibleVoieAllieeMoba || camp.creatures.some((entite) => entite.id === cibleId) ? cote : adv);
    const cibleNomSimple = options.reanimationMoba ? `Cimetière → ${options.reanimationMoba.nomVoie}, emplacement ${options.reanimationMoba.slot + 1}` : cibleVoie ? options.nomVoieMoba : options.ciblePiocheMoba ? 'Pioche' : options.cibleMainMoba ? 'Main' : options.cibleCombatMoba ? 'Combat' : options.cibleZoneMoba ? 'Créatures' : duel[cibleCote].creatures.find((entite) => entite.id === cibleId)?.name ?? 'une créature';
    const doubleCible = cibleAllieeId && (carte.effet.choixDegats || carte.effet.sourceCible === 'creature-amie');
    const coteSecondeCible = carte.effet.sourceCible === 'creature-amie' ? cote : cibleCote;
    const cibleNom = doubleCible
      ? `${options.nomsCiblesMoba?.[0] ?? cibleNomSimple} + ${options.nomsCiblesMoba?.[1] ?? duel[coteSecondeCible].creatures.find((entite) => entite.id === cibleAllieeId)?.name ?? 'une créature'}` : (options.nomsCiblesMoba?.[0] ?? cibleNomSimple);
    duel.mobaSortEnAttente = {
      cote, carteId, cibleId,
      ...(doubleCible || carte.effet.type === 'equiper-cimetiere' ? { cibleSecondaireId: cibleAllieeId } : {}),
      ...(options.reanimationMoba ? { reanimationMoba: options.reanimationMoba } : {}),
      ...(options.mobaLane ? { laneId: options.mobaLane } : {}),
      ...(cibleVoie ? { laneId: options.laneMoba, cibleCote } : { cibleNom, cibleCote: doubleCible && carte.effet.sourceCible === 'creature-amie' ? 'tous' : cibleCote }),
    };
    duel.fenetreReponse = true;
    duel.log.push(options.ciblePiocheMoba || options.cibleMainMoba || options.cibleCombatMoba || options.cibleZoneMoba
      ? `${carte.name} concerne ${options.ciblePiocheMoba ? 'la pioche' : options.cibleMainMoba ? 'la main' : options.cibleCombatMoba ? 'le combat' : 'les créatures'} ${cibleCote === 'tous' ? 'des deux camps' : cibleCote === 'joueur' ? 'du joueur' : 'de l’IA'} : réponse ou passage avant sa résolution.`
      : `${carte.name} cible ${cibleNom} : réponse ou passage avant sa résolution.`);
    return { ok: true, sortEnAttente: true };
  }
  // Le bouclier de la créature visée bloque le sort : la carte est payée et
  // part au cimetière, mais AUCUN effet ne se résout — pas même la pioche ou
  // le gel attachés au sort. La parade tombe en entier. On place ce test
  // après le contre (un sort contrecarré n'use pas le bouclier) et après le
  // paiement (la parade bloque l'effet, pas le lancement). Un sort de zone
  // n'est jamais arrêté en entier : sa résolution épargne une à une les
  // créatures dont la parade est prête (`paradeZoneBloque`).
  // En MOBA, les deux impacts désignés de Feux sont indépendants : la
  // parade de l'un ne doit pas annuler l'autre. Le duel classique reste inchangé.
  const impactsIndependantsMoba = Boolean(duel.moba && options?.ciblesIndependantesMoba && carte.effet.choixDegats && cibleAllieeId);
  const ciblePoidsMobaInactive = duel.moba && carteId === 'le-poids' && !lienSatisfait(carte, camp.creatures);
  const bouclierBloquant = rpgSortViseUneZone(carte) || impactsIndependantsMoba || ciblePoidsMobaInactive ? null : bouclierQuiBloque(duel, cote, cibleId);
  if (bouclierBloquant) {
    const montant = briserBouclier(bouclierBloquant);
    if (carte.effet.type !== 'arme') camp.cimetiere.push(carteId);
    duel.log.push(`${cote === 'joueur' ? 'Vous lancez' : 'Le sorcier lance'} ${carte.name}.`);
    duel.log.push(`Le bouclier de ${bouclierBloquant.name} bloque ${carte.name} et tombe.`);
    rpgActionsEtat(duel);
    return {
      ok: true,
      bouclierBloque: true,
      bouclierEntityId: bouclierBloquant.id,
      bouclierMontant: montant,
      renvoiMain: false,
      renvoiEntityId: null,
    };
  }
  // Le bouclier coloré est lui aussi consommé à la résolution : le sort est
  // payé, mais son effet ciblé est entièrement arrêté sur la porteuse adverse.
  const cibleColoree = !rpgSortViseUneZone(carte) && !impactsIndependantsMoba && !ciblePoidsMobaInactive && cibleId
    ? duel[adv].creatures.find((entite) => entite.id === cibleId) : null;
  if (bouclierColoreCorrespond(cibleColoree, cardColors(carte))) {
    briserBouclierColore(duel, cibleColoree);
    if (carte.effet.type !== 'arme') camp.cimetiere.push(carteId);
    rpgActionsEtat(duel);
    return { ok: true, bouclierBloque: true, bouclierEntityId: cibleColoree.id, bouclierMontant: 1, renvoiMain: false, renvoiEntityId: null };
  }
  // Le Lien se lit **à la résolution** : l'ancre doit tenir sa place sur la
  // rangée du lanceur à cet instant précis. Une ancre tuée en réponse au sort
  // laisse donc le sort se résoudre au tarif imprimé — jouer son sort avant
  // de perdre son mythe est une vraie décision de tempo.
  const effetLieActif = lienSatisfait(carte, camp.creatures);
  const lienActif = effetLieActif;
  // Une arme-sort s'attache à l'imprimé : son Lien est ensuite tenu en
  // continu par `appliquerLiensArmes` (il retombe quand l'ancre s'en va),
  // exactement comme celui d'une arme du prototype.
  const effetBrut = carte.effet?.type === 'arme'
    ? carte.effet
    : effetLie(carte, effetLieActif);
  if (effetLieActif) {
    const ancre = duelCardById(carte.lien.ancre);
    duel.log.push(`Lien — ${ancre?.name ?? 'l’ancre'} renforce ${carte.name}.`);
  }
  const effet = effetBrut.type === 'degats'
    && effetBrut.cible === 'creature'
    && cibleId === 'sorcier'
    ? { ...effetBrut, cible: 'sorcier' }
    : effetBrut;
  // Pour un duel (`combat`), `sauf` porte le champion allié — le cas `combat`
  // d’`appliquer` lit sa source dans ce paramètre.
  if (effet.type === 'equiper-cimetiere') {
    const porteur = camp.creatures.find((entite) => entite.id === cibleId);
    equiperDepuisCimetiere(duel, cote, porteur, cibleAllieeId);
  } else appliquer(duel, cote, effet, cibleId,
    cibleAllieeId ?? null,
    cardColors(carte), 'magie', carteId, null, optionsSort);
  // Le Lien à cible supplémentaire (le Poids de la Barbe Noire) : la créature
  // désignée encaisse son malus APRÈS le transfert de vie. Le Lien se lit à la
  // résolution, comme tous les autres.
  if (lienActif && !duel.moba?.winner) {
    const cibleLien = cibleDuLien(duel, cote, carte, cibleId, { auto: !duel.moba || !cibleId });
    if (cibleLien && !paradeZoneBloque(duel, cibleLien, 'magie', adv, cote, cardColors(carte))) {
      appliquer(duel, cote, { type: 'debuff', ...carte.lien.debuff, cible: 'creature' },
        cibleLien.id, null, cardColors(carte), 'magie', carteId);
    }
  }
  if (carte.effet.type === 'arme') {
    // L'arme-sort vient de s'attacher : son Lien se relève dans la foulée.
    appliquerLiensArmes(duel);
  } else {
    camp.cimetiere.push(carteId);
  }
  duel.log.push(`${cote === 'joueur' ? 'Vous lancez' : 'Le sorcier lance'} ${carte.name}.`);
  const zoneJouee = formeZoneSort ? zoneSort ?? meilleureZone(duel, cote, formeZoneSort, null,
    formeZoneSort === 'rangee' ? campDeZoneImpose(carte.effet, cote) : null) : null;
  if (formeZoneSort) {
    if (zoneJouee) duel.log.push(`${carte.name} couvre ${libelleZone(zoneJouee)}.`);
  }
  rpgActionsEtat(duel);
  // Une Esquive annule le renvoi : la cible est toujours sur la table et la
  // page ne doit pas jouer son animation de retour en main.
  const renvoiEffectif = Boolean(creatureRetourneeEnMain && !creatureRetourneeEnMain.jeton
    && ![...duel.joueur.creatures, ...duel.sorcier.creatures]
      .some((entite) => entite.id === creatureRetourneeEnMain.id));
  return {
    ok: true,
    zone: formeZoneSort ? zoneJouee : null,
    renvoiMain: renvoiEffectif,
    renvoiEntityId: renvoiEffectif ? creatureRetourneeEnMain.id : null,
  };
}

/** Ouvre une fenêtre de réponse au contrôleur ciblé par la phase de combat. */
export function rpgOuvrirFenetreReponse(duel, cote = 'sorcier') {
  if (duel.tour !== cote) return false;
  duel.fenetreReponse = true;
  return true;
}

export function rpgFermerFenetreReponse(duel) {
  duel.fenetreReponse = Boolean(duel.effetCreatureEnAttente);
}

/** L’IA assigne ses bloqueurs avant que le joueur attaquant ne reçoive la priorité.
 *  Échanges favorables ou acceptables seulement, interposition forcée pour la survie. */
export function rpgChoisirBloqueurs(duel, cote, attaquantIds, ciblesAttaque = {}, options = {}) {
  return choisirBloqueursIA(duel, cote, attaquantIds, ciblesAttaque, options);
}

/** L’IA choisit, pour chaque attaquant rapide, la créature qu’il abat d’une
 *  frappe (l’attaque s’arrête là) — aucune entrée pour qui attaque le sorcier. */
export function rpgCiblesAttaqueRapide(duel, cote, attaquantIds, options = {}) {
  return choisirCiblesRapidesIA(duel, cote, attaquantIds, options);
}

/** Les créatures que le sorcier engage réellement à l’attaque : pas
 *  d’assaut suicidaire, conclusion immédiate quand le visage adverse tombe. */
export function rpgChoisirAttaquants(duel, cote = 'sorcier', options = {}) {
  return choisirAttaquantsIA(duel, cote, options);
}

/**
 * Résout une attaque déclarée. Un attaquant peut être bloqué par plusieurs
 * créatures, mais un bloqueur ne participe qu'à un seul combat. Chaque
 * bloqueur frappe l'attaquant ; l'attaquant répartit sa force entre ses
 * bloqueurs (répartition égale par défaut si aucune n'est fournie).
 * `blocages === null` laisse l'IA affecter automatiquement ses bloqueurs.
 *
 * `ciblesAttaque` porte le CHOIX de l’Attaque ciblée, attaquant par attaquant :
 * l'identifiant d'une créature adverse à frapper — la frappe tombe avant les
 * blessures de combat, l'attaque s'arrête là et l'attaquant n'est alors ni
 * bloqué ni porté sur le sorcier — ou rien du tout, et l'attaquant attaque
 * normalement. C'est aussi la seule phase d'attaque du camp pour ce tour : la
 * suivante est refusée (`raison: 'attaque-jouee'`) jusqu'au tour prochain.
 */
/**
 * Les déclencheurs des armes portées par des attaquants — le lot du Sable
 * (`docs/rpg/14-equipements-du-sable.md`) :
 *
 * — `porteurAttaque` : « quand le porteur attaque » (Boussole du Hoggar,
 *   Harnais du méhari) — il part pour tout attaquant déclaré, même si le
 *   combat l'emporte ;
 * — `porteurBlesse` / `porteurBlesseCreature` / `porteurBlesseSorcier` :
 *   « quand le porteur inflige des blessures de combat » (la Jitte d’Amayas
 *   compte, le Masque du guetteur pioche).
 *
 * @param {Array<{id: string, armeId: string|null, creature: number, sorcier: number}>} bilans
 */
function declencherArmesAttaquants(duel, cote, bilans, { seulementAttaque = false, inclureAttaque = true } = {}) {
  let declenche = false;
  const adv = autre(cote);
  for (const bilan of bilans) {
    if (duel.moba?.winner) break;
    const brut = bilan.armeId ? armeById(bilan.armeId) : null;
    if (!brut) continue;
    // Le Lien d'une arme se lit ici aussi : le Masque du guetteur pioche
    // **sans défausser** quand son Passeur est en jeu, et ce déclencheur se
    // résout au moment des blessures, pas à l'attachement de l'arme.
    const carte = carteLiee(brut, lienSatisfait(brut, duel[cote].creatures));
    const effets = [];
    if (inclureAttaque && carte.porteurAttaque) effets.push(carte.porteurAttaque);
    if (!seulementAttaque && carte.porteurBlesse && bilan.creature + bilan.sorcier > 0) effets.push(carte.porteurBlesse);
    if (!seulementAttaque && carte.porteurBlesseCreature && bilan.creature > 0) effets.push(carte.porteurBlesseCreature);
    if (!seulementAttaque && carte.porteurBlesseSorcier && bilan.sorcier > 0) effets.push(carte.porteurBlesseSorcier);
    for (const effet of effets) {
      // Retour-main avec chance sur chaque créature blessée (sphère de rotation :
      // 8 % par créature touchée par le porteur). Les cibles sont des
      // entites capturées avant que les dégâts de combat ne les retire
      // éventuellement du battlefield : une créature tuée par ce même combat
      // peut encore être renvoyée en main au lieu d'aller au cimetière.
      if (effet.type === 'retour-main' && effet.chance) {
        const cibles = bilan.cibles ?? [];
        let declencheUn = false;
        for (const cible of cibles) {
          const rng = hasardParDuel.get(duel) ?? Math.random;
          const jet = rng();
          if (jet >= effet.chance) continue;
          // Chercher la cible sur le battlefield adverse
          let cibleVivante = duel[adv].creatures.find((entite) => entite.id === cible.id);
          if (cibleVivante) {
            renvoyerEnMain(duel, adv, cibleVivante, cardColors(carte), null);
            declencheUn = true;
            continue;
          }
          // Déjà tuée par le combat : la sortir du cimetière pour la remettre en main.
          const carteIndex = duel[adv].cimetiere.indexOf(cible.carteId);
          if (carteIndex >= 0) {
            retirerCarteCimetiere(duel[adv], carteIndex);
            ajouterCarteEnMainOuReserve(duel[adv], cible.carteId);
            if (!estCarteAscension(cible.carteId)) noterSortieCimetiere(duel, adv, cible.carteId, 'main');
            duel.log.push(`${cible.name} revient ${estCarteAscension(cible.carteId) ? 'dans sa réserve d’Ascension' : 'dans la main de son propriétaire'} (sphère de rotation).`);
            declencheUn = true;
          }
        }
        if (declencheUn) declenche = true;
      } else {
        appliquer(duel, cote, effet, null, bilan.id, cardColors(carte), null, carte.id, null,
          duel.moba ? { mobaLane: bilan.mobaLane } : undefined);
        declenche = true;
      }
    }
  }
  if (!declenche) return;
  // Un déclencheur peut avoir créé un chien de sable ou une carte piochée :
  // les auras du camp se relisent comme après n'importe quelle arrivée.
  appliquerAuraSable(duel, cote);
  majResonance(duel);
}

export function rpgLancerAttaque(
  duel,
  cote,
  attaquantIds,
  blocages = null,
  repartitions = null,
  attaquantsBloques = null,
  ciblesAttaque = null,
  { attaqueDeclaree = false, bannieresAppliquees = false, prioritesRepartition = null, resoudreDegatsDirects = null, surTransfertMoba = null, validerBlocagesSeulement = false, blocagesDejaDeclares = false, tributDirectsPayes = null } = {},
) {
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  const adv = autre(cote);
  // La dérogation ne concerne que les blocages enregistrés par l'adaptateur.
  // Elle ne doit jamais assouplir les validations du duel classique.
  blocagesDejaDeclares = Boolean(blocagesDejaDeclares && duel.moba && attaqueDeclaree && duel.combatDeclare?.blocages);
  // Une seule phase d'attaque par tour : le camp qui a déjà résolu son combat
  // n'en déclare pas un second. Le drapeau n'est posé que sur une déclaration
  // acceptée (plus bas) : un refus ne consomme rien.
  if (duel.attaqueJouee === cote) return { ok: false, raison: 'attaque-jouee' };
  const ids = [...new Set(attaquantIds ?? [])];
  const attaquants = duel[cote].creatures.filter((e) => ids.includes(e.id));
  if (!attaquants.length) return { ok: false, raison: 'personne' };
  if (attaquants.length !== ids.length) return { ok: false, raison: 'absent' };
  for (const entite of attaquants) {
    // Le gel ou la perte de Rapidité après l’annonce ne retirent pas une
    // attaque déjà déclarée. Les autres restrictions restent en vigueur.
    const resolutionAnnonce = attaqueDeclaree && !estEtourdie(entite) && entite.ready && !entite.attaquee
      && !estSite(entite) && cibleAttaquePermiseDefenseur(entite) && !entite.mur && !entite.nePeutPasAttaquer
      && !(entite.empecheAttaqueToursRestants > 0)
      && (estNeutraliseeEnCombat(entite) || rpgSouffreMalInvocation(entite));
    if (!pret(entite) && !resolutionAnnonce) return { ok: false, raison: 'pas-pret' };
  }
  const adversairesAvantCombat = [...duel[adv].creatures];
  const forceCombat = (entite) => estNeutraliseeEnCombat(entite) ? 0 : entite.atk;

  const ciblesRapides = ciblesAttaque ?? (cote === 'sorcier'
    ? rpgCiblesAttaqueRapide(duel, cote, ids)
    : {});
  if (!ciblesRapides || typeof ciblesRapides !== 'object' || Array.isArray(ciblesRapides)
    || Object.keys(ciblesRapides).some((id) => !ids.includes(id))) {
    return { ok: false, raison: 'cible' };
  }
  const ciblesVisibles = (attaquant) => duel[adv].creatures.filter((entite) => !estSite(entite)
    && (!duel.moba || attaquant.mobaLane === 'center' || entite.mobaLane === attaquant.mobaLane)
    && peutViserEnCombat(attaquant, entite) && !rpgEstProtegee(entite, cardColors(ficheCapacitesEntite(attaquant))));
  for (const attaquant of attaquants) {
    const cibleId = ciblesRapides[attaquant.id];
    if (!cibleId) {
      // Le collectif peut opposer un Défenseur à des bloqueurs, jamais le
      // lancer contre un champ vide pour atteindre directement le sorcier.
      if (!attaqueDeclaree && !cibleAttaquePermiseDefenseur(attaquant) && !duel[adv].creatures.some((e) => !estSite(e)
        && cibleAttaquePermiseDefenseur(attaquant, e) && peutViserEnCombat(attaquant, e) && (!duel.moba || attaquant.mobaLane === 'center' || e.mobaLane === attaquant.mobaLane))) {
        return { ok: false, raison: 'cible-obligatoire' };
      }
      // La cible est choisie à la déclaration, pas à la résolution d'un
      // combat déjà annoncé (une créature peut arriver entre les deux).
      // L'Attaque ciblée frappe sans bloqueur : seul un Défenseur l'arrête.
      if (!attaqueDeclaree && attaquant.coupRapide && !choixAttaque(attaquant, ciblesVisibles(attaquant)).directe) {
        return { ok: false, raison: 'cible-obligatoire' };
      }
      continue;
    }
    // La cible a été choisie légalement à la déclaration : retirer l'arme
    // pendant la réponse ne doit pas bloquer la résolution du combat.
    if (!attaqueDeclaree && !attaquant.coupRapide) return { ok: false, raison: 'cible' };
    const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
    // Une cible disparue après déclaration annule la frappe sans viser le sorcier.
    if (!cible && !attaqueDeclaree) return { ok: false, raison: 'cible' };
    if (cible && (!attaqueDeclaree || !duel.moba) && rpgEstProtegee(cible, cardColors(ficheCapacitesEntite(attaquant)))) {
      return { ok: false, raison: 'protection' };
    }
    if (cible && !cibleAttaquePermiseDefenseur(attaquant, cible)) return { ok: false, raison: 'cible' };
    if (cible && !peutViserEnCombat(attaquant, cible)) return { ok: false, raison: 'infiltration' };
    if (cible && !attaqueDeclaree) {
      const cibles = !duel.moba && duel.modeMana === RPG_MODE_MANA_ESSAI
        ? rpgCiblesIndividuellesClassique(duel, cote, attaquant.id).cibles
        : choixAttaque(attaquant, ciblesVisibles(attaquant)).cibles.map((entite) => entite.id);
      if (!cibles.includes(cible.id)) return { ok: false, raison: 'defenseur' };
    }
  }

  // L'attaquant dont la frappe rapide a trouvé sa cible : son attaque s'arrête
  // sur cette frappe — rien à bloquer, et personne à interposer.
  const frappeSurCreature = (attaquant) => Boolean(ciblesRapides[attaquant?.id]);

  const bloqueursDisponiblesStrict = duel[adv].creatures.filter(peutBloquer);
  // Si le combat a déjà été déclaré (fenêtre de réponse), un bloqueur gelé
  // après coup reste bloquant : on le retrouve même s'il est gelé.
  const bloqueursDisponiblesPourValidation = attaqueDeclaree && !validerBlocagesSeulement
    ? duel[adv].creatures.filter(peutBloquerPourResolution)
    : bloqueursDisponiblesStrict;
  const bloqueursDisponibles = bloqueursDisponiblesStrict;
  const affectations = blocages === null
    ? rpgChoisirBloqueurs(duel, cote, ids, ciblesRapides)
    : Object.fromEntries(Object.entries(blocages).map(([attaquantId, idsBloqueurs]) => [
      attaquantId,
      Array.isArray(idsBloqueurs) ? idsBloqueurs : idsBloqueurs ? [idsBloqueurs] : [],
    ]));
  // Blocage forcé (l’Appât de la meute, l’Embuscade) : l’affectation doit
  // déjà déclarer chaque créature marquée qui a un blocage légal. Le moteur
  // valide cette déclaration plus bas, sans assigner le bloqueur à la place
  // du défenseur.
  // Blocage obligatoire (Tours de défense) : les créatures avec doitBloquer: true
  // DOIVENT bloquer une créature attaquante si elles le peuvent.
  // Une créature à la fois « doit bloquer » et marquée par l’Appât ne profite
  // pas de cette assignation permanente : le marqueur exige sa déclaration.
  const bloqueursObligatoires = bloqueursDisponiblesStrict.filter((entite) => entite.doitBloquer
    && entite.blocageForce?.par !== cote);
  for (const bloqueurOblig of blocagesDejaDeclares ? [] : bloqueursObligatoires) {
    const dejaAssigne = Object.values(affectations).some((idsBloqueurs) => idsBloqueurs.includes(bloqueurOblig.id));
    if (dejaAssigne) continue;
    const candidats = attaquants
      .filter((attaque) => rpgPeutBloquerAttaquant(bloqueurOblig, attaque, frappeSurCreature(attaque))
        && !rpgEstProtegee(attaque, cardColors(duelCardById(bloqueurOblig.carteId))))
      .sort((a, b) => (b.atk ?? 0) - (a.atk ?? 0));
    if (!candidats.length) continue;
    affectations[candidats[0].id] = [...(affectations[candidats[0].id] ?? []), bloqueurOblig.id];
  }
  const attaquantsDejaBloques = new Set((attaquantsBloques
    ?? Object.entries(affectations).filter(([, idsBloqueurs]) => idsBloqueurs.length).map(([id]) => id))
    .filter((id) => ids.includes(id)));

  const bloqueursUtilises = new Set();
  for (const [attaquantId, idsBloqueurs] of Object.entries(affectations)) {
    if (!ids.includes(attaquantId)) return { ok: false, raison: 'blocage' };
    // Sa frappe a une cible : l'attaque s'arrête dessus, rien à bloquer.
    const frappeRapide = frappeSurCreature(attaquants.find((entite) => entite.id === attaquantId));
    if (frappeRapide && idsBloqueurs.length) return { ok: false, raison: 'blocage' };
    if (new Set(idsBloqueurs).size !== idsBloqueurs.length) return { ok: false, raison: 'bloqueur' };
    const attaquant = attaquants.find((entite) => entite.id === attaquantId);
    for (const bloqueurId of idsBloqueurs) {
      const bloqueur = bloqueursDisponiblesPourValidation.find((entite) => entite.id === bloqueurId);
      if (!bloqueur || bloqueursUtilises.has(bloqueurId)) return { ok: false, raison: 'bloqueur' };
      if (!blocagesDejaDeclares && !rpgPeutBloquerAttaquant(bloqueur, attaquant, frappeRapide)) {
        return { ok: false, raison: frappeRapide ? 'blocage' : attaquant.infiltration ? 'infiltration' : 'envol' };
      }
      if (!blocagesDejaDeclares && rpgEstProtegee(attaquant, cardColors(ficheCapacitesEntite(bloqueur)))) {
        return { ok: false, raison: 'protection' };
      }
      bloqueursUtilises.add(bloqueurId);
    }
  }

  // Vérification des bloqueurs obligatoires (Tours de défense) : toutes les
  // créatures avec doitBloquer: true DOIVENT avoir bloqué si elles le pouvaient
  const bloqueursObligatoiresNonUtilises = (blocagesDejaDeclares ? [] : bloqueursDisponiblesStrict)
    .filter((entite) => entite.doitBloquer && !bloqueursUtilises.has(entite.id));
  for (const bloqueurOblig of bloqueursObligatoiresNonUtilises) {
    // Vérifier s'il y avait au moins un attaquant qu'il pouvait bloquer
    const avaitCible = attaquants.some(
      (attaque) => rpgPeutBloquerAttaquant(bloqueurOblig, attaque, frappeSurCreature(attaque))
        && !rpgEstProtegee(attaque, cardColors(duelCardById(bloqueurOblig.carteId)))
    );
    if (avaitCible) {
      return { ok: false, raison: 'doit-bloquer' };
    }
  }

  // Blocage forcé : le défenseur doit avoir déclaré chaque bloqueur marqué
  // qui pouvait légalement s'interposer.
  if (!blocagesDejaDeclares && !rpgBlocageForceValide(duel, cote, ids, affectations, ciblesRapides)) {
    return { ok: false, raison: 'blocage-force' };
  }


  // La déclaration MOBA peut suspendre le combat avant les blessures. Elle ne
  // déclenche aucune capacité et ne consomme ni hasard ni état de la partie.
  if (validerBlocagesSeulement) {
    return { ok: true, blocages: Object.fromEntries(Object.entries(affectations).map(([id, bloqueurs]) => [id, [...bloqueurs]])) };
  }

  // La déclaration est légale : la bannière du Daimyō (et de tout porteur du
  // même déclenché) grandit chaque Samouraï engagé AVANT que les blessures ne
  // soient calculées — le partage et la frappe du tour lisent donc la force
  // augmentée. Le contrôle des répartitions fournies par l'appelant, plus bas,
  // compare au total de l'attaquant tel qu'il est ici : une répartition figée
  // sur les statistiques d'avant la bannière est refusée. Une répartition
  // refusée est une erreur d'appel (l'interface laisse le moteur partager) :
  // la table est alors rendue telle qu'elle était, bannière comprise.
  // Le porteur d'une arme qui attaque emporte ses déclencheurs : on note ici
  // QUI portait QUOI, parce que l'arme peut tomber au cimetière pendant le
  // combat — le déclenchement part quand même, il appartient à l'attaque et
  // pas à la survie, comme à Magic.
  const porteursDeclencheurs = attaquants.map((entite) => ({
    id: entite.id,
    armeId: entite.arme?.carteId ?? null,
    mobaLane: entite.mobaLane,
  }));
  const avantBanniere = attaquants.map((entite) => ({
    entite, atk: entite.atk, def: entite.def, pv: entite.pv, pvMax: entite.pvMax, journal: duel.log.length,
  }));
  const annulerBanniere = () => {
    for (const etat of avantBanniere) {
      etat.entite.atk = etat.atk;
      etat.entite.def = etat.def;
      etat.entite.pv = etat.pv;
      etat.entite.pvMax = etat.pvMax;
    }
    duel.log.length = avantBanniere[0].journal;
  };
  // Une résolution précédée d'une vraie déclaration a déjà reçu la bannière
  // au verrouillage des attaquants (`rpgAppliquerBannieresAttaque`) : elle ne
  // se déclenche pas une seconde fois ici. Les appels directs la reçoivent
  // toujours avant les blessures.
  if (!bannieresAppliquees) appliquerBannieresAttaque(duel, cote, attaquants);

  // Les capacités déclenchées par les blocages précèdent même le partage des
  // blessures. Prévoir aussi les destructions en chaîne, boucliers et protections
  // sur une copie pour qu'une répartition invalide ne modifie jamais la partie.
  let degatsAvantCombat = [];
  // L’Attaque ciblée frappe AVANT les blessures de combat : la créature désignée à
  // la déclaration encaisse les dégâts d'attaque sans riposte ordinaire (sauf
  // Contre-attaque explicite). C'est un choix — et il coupe court : l'attaquant
  // qui a frappé s'arrête là, il n'est ni bloqué, ni échangé, et ne touche pas
  // le sorcier (`attaquantsArretes`).
  const rngCombat = hasardParDuel.get(duel) ?? Math.random;
  // `cibles` : les créatures réellement frappées. Un Coup critique y est
  // garanti dès que l'une d'elles est déjà blessée.
  const forceCombatAvecCritique = (entite, cibles = null) => tirerCoupCritique(duel, entite, forceCombat(entite) + bonusAttaqueContreType(entite, cibles), rngCombat, cibles);
  const creaturesVisees = (ids = []) => ids
    .map((id) => duel[adv].creatures.find((entite) => entite.id === id))
    .filter(Boolean);
  const frappesRapides = [];
  for (const attaquant of attaquants) {
    const cibleRapideId = ciblesRapides[attaquant.id];
    if (!cibleRapideId) continue;
    const cible = duel[adv].creatures.find((entite) => entite.id === cibleRapideId);
    // La Traque du Chasseur : sa frappe rapide contre une proie de la course
    // porte le +N/+0 — un attaquant gelé, lui, ne frappe de toute façon pas.
    const traque = cible && !estNeutraliseeEnCombat(attaquant) ? bonusTraquePirates(attaquant, cible) : 0;
    let degatsRapide = forceCombat(attaquant) + traque + bonusAttaqueContreType(attaquant, cible);
    let critiqueRapide = false;
    let critiqueRapideFois = 1;
    let critiqueRapideGaranti = false;
    if (cible && !estNeutraliseeEnCombat(attaquant) && (attaquant.coupCritique
      || (attaquant.infiltration && ficheCapacitesEntite(attaquant)?.critiqueEnInfiltration))) {
      const tirage = tirerCoupCritique(duel, attaquant, degatsRapide, rngCombat, cible);
      degatsRapide = tirage.force;
      critiqueRapide = tirage.critique;
      critiqueRapideFois = tirage.fois;
      critiqueRapideGaranti = tirage.garanti;
    }
    frappesRapides.push(!cible
      ? { attaquantId: attaquant.id, attaquant: attaquant.name, cibleId: cibleRapideId, cible: null, degats: 0, annule: true }
      : {
        attaquantId: attaquant.id,
        attaquant: attaquant.name,
        cibleId: cible.id,
        cible: cible.name,
        degats: rpgDegatsApresReductionDistance(cible, attaquant, degatsRapide),
        traque,
        critique: critiqueRapide,
        critiqueFois: critiqueRapideFois,
        critiqueGaranti: critiqueRapideGaranti,
      });
    if (!cible) continue;
    degatsAvantCombat.push({
      cote: adv,
      entiteId: cible.id,
      amount: degatsRapide,
      sourceElement: cardColors(ficheCapacitesEntite(attaquant)),
      sourceType: 'attaque',
      sourceCote: cote, sourceId: attaquant.id,
      // Marque la frappe rapide : sa Contre-attaque est résolue une seule
      // fois, juste après les blessures de la frappe.
      rapide: true, attaqueDeclaree: true,
    });
    // L'Attaque ciblée arrête l'attaque sans volée de réponse. Seule la
    // capacité explicite Contre-attaque peut frapper l'attaquant (résolue après
    // les blessures, ou après une esquive).
  }
  // Les attaquants dont la frappe a trouvé sa cible : leur attaque s'arrête sur
  // cette frappe. Elle ne connaît ni blocage, ni blessures de combat, ni dégâts
  // au sorcier. Une cible disparue entre-temps annule la frappe (`annule`)
  // sans rediriger l'attaque vers le sorcier.
  const attaquantsArretes = new Set(frappesRapides.map((frappe) => frappe.attaquantId));
  for (const attaquant of attaquants) {
    for (const bloqueurId of affectations[attaquant.id] ?? []) {
      const bloqueur = bloqueursDisponiblesPourValidation.find((entite) => entite.id === bloqueurId);
      if (!estNeutraliseeEnCombat(attaquant)) ajouterDegatsCapaciteAvantCombat(degatsAvantCombat, cote, ficheCapacitesEntite(attaquant), bloqueur, attaquant, 'attaque-bloquee');
      if (bloqueur && !estNeutraliseeEnCombat(bloqueur) && !frappeSansReponse(attaquant, bloqueur)) ajouterDegatsCapaciteAvantCombat(degatsAvantCombat, adv, ficheCapacitesEntite(bloqueur), attaquant, bloqueur, 'blocage');
    }
  }
  // Une Attaque ciblée est aussi un combat contre une créature : la Sphère
  // peut y renvoyer l'un des deux protagonistes avant la frappe, même ratée.
  // Cette étape doit être jouée sur la copie de validation puis rejouée avec
  // les mêmes jets, afin que les blocages et leur partage voient le bon état.
  const sphereCibleeMoba = duel.moba && frappesRapides.some((frappe) => {
    const attaquant = duel[cote].creatures.find((entite) => entite.id === frappe.attaquantId);
    const cible = duel[adv].creatures.find((entite) => entite.id === frappe.cibleId);
    return armeCarteDe(attaquant)?.id === 'sphere-de-rotation' || armeCarteDe(cible)?.id === 'sphere-de-rotation';
  });
  const resoudreSpheresCiblees = (etat, frappes, coups) => {
    const disparus = new Set();
    for (const frappe of frappes) {
      if (frappe.annule) continue;
      const attaquant = etat[cote].creatures.find((entite) => entite.id === frappe.attaquantId);
      const cible = etat[adv].creatures.find((entite) => entite.id === frappe.cibleId);
      if (!attaquant || !cible) {
        frappe.annule = true; frappe.degats = 0;
        if (disparus.has(frappe.attaquantId)) frappe.annulationSphere = 'attaquant';
        else if (disparus.has(frappe.cibleId)) frappe.annulationSphere = 'cible';
        continue;
      }
      if (tenterRenvoiSphere(etat, cote, attaquant, adv, cible)) disparus.add(cible.id);
      else if (!frappeSansReponse(attaquant, cible) && tenterRenvoiSphere(etat, adv, cible, cote, attaquant)) disparus.add(attaquant.id);
      if (disparus.has(attaquant.id) || disparus.has(cible.id)) {
        frappe.annule = true; frappe.degats = 0;
        frappe.annulationSphere = disparus.has(attaquant.id) ? 'attaquant' : 'cible';
      }
    }
    return { disparus, coups: coups.filter((coup) => !disparus.has(coup.sourceId) && !disparus.has(coup.entiteId)
      && (!coup.rapide || !frappes.some((frappe) => frappe.attaquantId === coup.sourceId && frappe.annule))) };
  };
  const ciblesArmures = attaquants.flatMap(a => (ciblesRapides[a.id]
    ? [ciblesRapides[a.id]] : (affectations[a.id] ?? [])).map(cibleId => ({ attaquantId: a.id, cibleId })));
  const armureExplosive = ciblesArmures.some(({ cibleId }) => armeCarteDe(duel[adv].creatures.find(e => e.id === cibleId))?.reactionAttaque?.type === 'bris-degats');
  const resoudreArmures = (etat, frappes, coups) => {
    if (!armureExplosive) return coups;
    for (const { attaquantId, cibleId } of ciblesArmures) {
      declencherArmureAttaque(etat, cote, etat[cote].creatures.find(e => e.id === attaquantId), etat[adv].creatures.find(e => e.id === cibleId));
    }
    const vivants = new Set(['joueur', 'sorcier'].flatMap(side => etat[side].creatures.map(e => e.id)));
    for (const frappe of frappes) if (!vivants.has(frappe.attaquantId) || !vivants.has(frappe.cibleId)) {
      frappe.annule = true; frappe.degats = 0;
    }
    return coups.filter(coup => vivants.has(coup.entiteId) && (!coup.sourceId || vivants.has(coup.sourceId)));
  };
  const apresCapacites = degatsAvantCombat.length || sphereCibleeMoba || armureExplosive ? JSON.parse(JSON.stringify(duel)) : duel;
  if (degatsAvantCombat.length || sphereCibleeMoba || armureExplosive) {
    // La copie sert à valider la répartition, la partie réelle à la résoudre.
    // Enregistrer puis rejouer les jets évite qu’une Esquive réussie sur la
    // copie soit différente sur la table (ce qui ferait disparaître une
    // riposte ou invaliderait un blocage à cause du seul hasard).
    const rngSource = hasardParDuel.get(duel) ?? Math.random;
    const jets = [];
    hasardParDuel.set(apresCapacites, () => {
      const jet = rngSource();
      jets.push(jet);
      return jet;
    });
    const frappesSimulees = frappesRapides.map(frappe => ({ ...frappe }));
    const coupsApresArmures = resoudreArmures(apresCapacites, frappesSimulees, degatsAvantCombat);
    const coupsSimules = sphereCibleeMoba
      ? resoudreSpheresCiblees(apresCapacites, frappesSimulees, coupsApresArmures).coups
      : coupsApresArmures;
    appliquerDegatsDeCombatSimultanes(apresCapacites, coupsSimules);
    for (const attaquant of attaquants) {
      for (const bloqueurId of affectations[attaquant.id] ?? []) {
        const bloqueur = apresCapacites[adv].creatures.find((e) => e.id === bloqueurId);
        if (!frappeSansReponse(attaquant, bloqueur)) resoudreCapaciteBlocage(apresCapacites, adv, bloqueurId, attaquant.id);
      }
    }
    let rejoues = 0;
    hasardParDuel.set(duel, () => (rejoues < jets.length ? jets[rejoues++] : rngSource()));
  }
  const attaquantsApresCapacites = apresCapacites[cote].creatures.filter((entite) => ids.includes(entite.id));
  const bloqueursApresCapacites = new Set(apresCapacites[adv].creatures.map((entite) => entite.id));
  const blocagesApresCapacites = Object.fromEntries(attaquantsApresCapacites.map((entite) => [
    entite.id,
    (affectations[entite.id] ?? []).filter((id) => bloqueursApresCapacites.has(id)),
  ]));

  // Prépare et valide toutes les répartitions avant de modifier la partie.
  const forcesAttaquant = new Map();
  const critiquesAttaquant = new Map();
  for (const attaquant of attaquantsApresCapacites) {
    const res = forceCombatAvecCritique(attaquant, creaturesVisees(blocagesApresCapacites[attaquant.id]));
    forcesAttaquant.set(attaquant.id, res.force);
    if (res.critique) critiquesAttaquant.set(attaquant.id, res);
  }
  const repartitionFinale = {};
  for (const attaquant of attaquantsApresCapacites) {
    const idsBloqueurs = blocagesApresCapacites[attaquant.id] ?? [];
    if (!idsBloqueurs.length) continue;
    const forceAttaquant = forcesAttaquant.get(attaquant.id) ?? forceCombat(attaquant);
    if (idsBloqueurs.length === 1) {
      repartitionFinale[attaquant.id] = { [idsBloqueurs[0]]: forceAttaquant };
      continue;
    }

    const saisie = repartitions?.[attaquant.id];
    const distribution = {};
    if (saisie == null) {
      // Priorité choisie par l'attaquant en solo : on calcule après capacités
      // préalables et critique, avec les bloqueurs encore présents. Si la
      // cible a disparu, revenir au partage automatique plutôt que refuser.
      const prioritaire = prioritesRepartition?.[attaquant.id];
      if (prioritaire && idsBloqueurs.includes(prioritaire)) {
        for (const bloqueurId of idsBloqueurs) distribution[bloqueurId] = bloqueurId === prioritaire ? forceAttaquant : 0;
      } else if (duel.moba && attaquant.overkill) {
        // MOBA has no allocation UI. Assign enough to each blocker before
        // routing the remainder to the lane; an even split can otherwise
        // leave a blocker alive while simultaneously claiming excess damage.
        let reste = forceAttaquant;
        for (const bloqueurId of idsBloqueurs) {
          const bloqueur = bloqueursDisponiblesPourValidation.find((entite) => entite.id === bloqueurId);
          const requis = Math.max(0, bloqueur?.pv ?? 0);
          distribution[bloqueurId] = Math.min(reste, requis);
          reste -= distribution[bloqueurId];
        }
        distribution[idsBloqueurs[0]] += reste;
      } else {
        const quotient = Math.floor(forceAttaquant / idsBloqueurs.length);
        let reste = forceAttaquant - quotient * idsBloqueurs.length;
        for (const bloqueurId of idsBloqueurs) {
          distribution[bloqueurId] = quotient + (reste > 0 ? 1 : 0);
          reste -= reste > 0 ? 1 : 0;
        }
      }
    } else {
      if (Object.keys(saisie).some((id) => !idsBloqueurs.includes(id))) {
        annulerBanniere();
        return { ok: false, raison: 'repartition' };
      }
      for (const bloqueurId of idsBloqueurs) {
        const amount = Number(saisie[bloqueurId] ?? 0);
        if (!Number.isInteger(amount) || amount < 0) {
          annulerBanniere();
          return { ok: false, raison: 'repartition' };
        }
        distribution[bloqueurId] = amount;
      }
      if (Object.values(distribution).reduce((total, amount) => total + amount, 0) !== forceAttaquant) {
        annulerBanniere();
        return { ok: false, raison: 'repartition' };
      }
    }
    repartitionFinale[attaquant.id] = distribution;
  }

  // Un appel atomique sans déclaration séparée paie ici, une fois toutes les
  // validations réussies. Les vrais combats à réponse réutilisent l'état payé
  // à l'annonce et ne débitent jamais une seconde fois.
  const paiementsTribut = attaqueDeclaree
    ? { ...(tributDirectsPayes ?? duel.combatDeclare?.tributDirectsPayes ?? {}) }
    : {};
  if (!attaqueDeclaree) {
    for (const attaquant of attaquants) {
      // Une attaque contre une créature, une attaque déjà bloquée ou un coup
      // Overkill ne paie pas le Tribut et ne reçoit pas son bonus.
      if (ciblesRapides[attaquant.id] || attaquant.overkill || !cibleAttaquePermiseDefenseur(attaquant)
        || attaquantsDejaBloques.has(attaquant.id) || (affectations[attaquant.id] ?? []).length) continue;
      paiementsTribut[attaquant.id] = rpgPayerTributDirect(duel, cote, attaquant,
        duel.moba ? mobaVoieCombat(duel.moba, cote, attaquant.mobaLane) : null);
    }
  }
  // Une réponse peut retirer l'attaquant ou rediriger son attaque vers une
  // créature. Ces déclarations déjà payées seront annulées avant les contacts.
  for (const [attaquantId, paiement] of Object.entries(paiementsTribut)) {
    if (!paiement?.paye) continue;
    const attaquant = duel[cote].creatures.find((entite) => entite.id === attaquantId);
    if (!attaquant || !ids.includes(attaquantId) || ciblesRapides[attaquantId]
      || attaquant.overkill || !cibleAttaquePermiseDefenseur(attaquant)) {
      rpgRembourserTributDirect(duel, cote, attaquant, paiement,
        paiement.voie ?? (duel.moba ? mobaVoieCombat(duel.moba, cote, attaquant?.mobaLane) : null),
        ciblesRapides[attaquantId] ? 'l’attaque est redirigée vers une créature' : 'l’attaque n’atteint pas directement le sorcier');
    }
  }

  // Le combat historique se résout d'un seul tenant ; garder l'état pour
  // les calculs, puis le consommer même en cas de fin de partie anticipée.
  try {
  const resume = {
    frappeSorcier: 0,
    furies: [],
    paires: [],
    coupsRapides: frappesRapides,
    blocages: affectations,
    repartitions: repartitionFinale,
    attaquantsBloques: [...attaquantsDejaBloques],
    attaquantsLiberes: [],
    // Chaque coup critique porté pendant le combat : `{ entiteId, fois }`.
    // La table y lit ses cinématiques de coups critiques,
    // frappes ciblées, combats bloqués et attaques directes confondus.
    critiques: [],
  };
  const enregistrerCritique = (entite, fois, garanti = false) => {
    if (!entite || !fois) return;
    resume.critiques.push({ entiteId: entite.id, carteId: entite.carteId, fois, ...(garanti ? { garanti: true } : {}) });
    journaliserAnimationCombat(duel, { type: 'coup-critique', entiteId: entite.id, carteId: entite.carteId, fois });
  };
  // Les critiques des volées rendues par une cible qui tire, elles aussi.
  for (const frappe of frappesRapides) {
    if (frappe.reponse?.critique) {
      enregistrerCritique(
        duel[adv].creatures.find((entite) => entite.id === frappe.reponse.cibleId),
        frappe.reponse.fois,
        frappe.reponse.garanti,
      );
    }
  }
  // Les critiques des Attaques ciblées sont déjà dans les frappes rapides.
  for (const frappe of frappesRapides) {
    if (frappe.critique) {
      enregistrerCritique(
        duel[cote].creatures.find((entite) => entite.id === frappe.attaquantId),
        frappe.critiqueFois,
        frappe.critiqueGaranti,
      );
    }
  }
  const degatsCombat = [];
  const coupsSorcier = [];
  // Les contacts MOBA ne comptent que les frappes réellement appliquées : une
  // conquête peut retirer les autres attaquants de cette voie immédiatement.
  const coupsMobaEffectifs = [];
  const enregistrerDegatsCombat = (coups, coteCible, entiteId, amount, sourceElement, sourceType, coteSource, sourceId) => {
    coups.push({
      cote: coteCible,
      entiteId,
      amount,
      sourceElement,
      sourceType,
      coteSource,
      sourceId,
      attaqueDeclaree: coteSource === cote && sourceType === 'attaque',
    });
  };
  const etatsCiblesRapides = new Map(frappesRapides.map((frappe) => {
    const cible = duel[adv].creatures.find((entite) => entite.id === frappe.cibleId);
    return [frappe.cibleId, cible ? { ...cible } : null];
  }));
  const destructionsAvantFrappes = rpgNombreDestructions(duel);
  // La déclaration passe à l'histoire : la phase d'attaque de ce camp est jouée,
  // aucun second combat ne s'ouvrira avant le tour suivant (`rpgFinDeTour`).
  duel.attaqueJouee = cote;
  degatsAvantCombat = resoudreArmures(duel, frappesRapides, degatsAvantCombat);
  let renvoisCiblesSphere = new Set();
  if (sphereCibleeMoba) {
    const resolution = resoudreSpheresCiblees(duel, frappesRapides, degatsAvantCombat);
    degatsAvantCombat = resolution.coups;
    renvoisCiblesSphere = resolution.disparus;
    const annules = new Set(frappesRapides.filter((frappe) => frappe.annule).map((frappe) => frappe.attaquantId));
    resume.critiques = resume.critiques.filter((critique) => !annules.has(critique.entiteId));
  }
  // Les jets de gel sont résolus seulement après validation de la répartition,
  // pour qu'une déclaration invalide ne modifie jamais le duel.
  for (const frappe of frappesRapides) {
    if (frappe.annule) continue;
    gelerAdversaireDePorteur(duel,
      duel[cote].creatures.find((e) => e.id === frappe.attaquantId),
      duel[adv].creatures.find((e) => e.id === frappe.cibleId));
  }
  for (const attaquant of attaquants) {
    if (attaquantsArretes.has(attaquant.id)) continue;
    for (const bloqueurId of affectations[attaquant.id] ?? []) {
      const bloqueur = duel[adv].creatures.find((e) => e.id === bloqueurId);
      if (!bloqueur) continue;
      gelerAdversaireDePorteur(duel, attaquant, bloqueur);
      if (!frappeSansReponse(attaquant, bloqueur)) gelerAdversaireDePorteur(duel, bloqueur, attaquant);
    }
  }
  // Appliquer réellement cette étape une seule fois, avant les blessures normales.
  const bloqueursDetruitsParFrappeCiblee = new Set();
  // Seules les blessures réellement reçues déclenchent les armes en MOBA :
  // l'esquive, la protection, la lumière et le brouillard les empêchent.
  const blessuresArmesMoba = new Map();
  const noterBlessureArmeMoba = (coup, degats) => {
    if (duel.moba && coup.sourceType === 'attaque' && coup.sourceCote === cote && coup.cote === adv) {
      blessuresArmesMoba.set(coup.sourceId, (blessuresArmesMoba.get(coup.sourceId) ?? 0) + degats);
    }
  };
  appliquerDegatsDeCombatSimultanes(duel, degatsAvantCombat, {
    critiques: resume.critiques,
    onBlessure: noterBlessureArmeMoba,
    onMort: (entite, blessure) => {
      // Les capacités et frappes sont simultanées : ne pas attribuer à la
      // frappe une mort qu'elle n'aurait pas causée sans ces capacités.
      const degatsRapides = blessure.coups.reduce((total, coup) => total + (coup.rapide ? coup.amount : 0), 0);
      if (blessure.cote === adv && degatsRapides >= entite.pv + blessure.montant) {
        bloqueursDetruitsParFrappeCiblee.add(entite.id);
      }
    },
  });
  for (const frappe of frappesRapides) {
    if (frappe.annule) continue;
    const source = attaquants.find(e => e.id === frappe.attaquantId);
    const cible = duel[adv].creatures.find(e => e.id === frappe.cibleId);
    const esquivesRiposte = riposteMeleeApresTir(duel, cote, source, cible, {
      sansReponse: Boolean(source?.coupRapide) || frappeSansReponse(source, cible), voieCombat: source?.mobaLane,
      onBlessure: (hit, montant) => (resume.blessures ??= []).push({ entiteId: hit.entiteId, sourceId: hit.sourceId, montant }),
      onFurie: (entite, camp) => resume.furies.push({ entiteId: entite.id, carteId: entite.carteId, cote: camp }),
    });
    for (const esquive of esquivesRiposte) {
      const defenseur = duel[esquive.cote]?.creatures.find(e => e.id === esquive.entiteId);
      if (defenseur) riposteDeContreAttaque(duel, defenseur, esquive.source);
    }
  }
  if (duel.moba?.winner) return { ok: true, resume };
  const ciblesRapidesDetruites = new Set(rpgDestructionsDepuis(duel, destructionsAvantFrappes).map((evenement) => evenement.entityId));
  for (const attaquant of attaquants) {
    for (const bloqueurId of affectations[attaquant.id] ?? []) {
      const bloqueur = duel[adv].creatures.find((e) => e.id === bloqueurId);
      if (!frappeSansReponse(attaquant, bloqueur)) resoudreCapaciteBlocage(duel, adv, bloqueurId, attaquant.id);
    }
  }
  // MOBA : résoudre les Sphères des combats bloqués avant la répartition et
  // les dégâts de voie. Un bloqueur peut aussi renvoyer l'attaquant : aucune
  // de ses autres frappes, y compris l'Overkill, ne doit alors partir. Les
  // Attaques ciblées sont résolues plus haut.
  const bloqueursRenvoyesParSphere = new Set();
  let renvoiSphereMoba = false;
  if (duel.moba) {
    for (const attaquant of attaquants) {
      if (attaquantsArretes.has(attaquant.id)) continue;
      for (const bloqueurId of blocagesApresCapacites[attaquant.id] ?? []) {
        const bloqueur = duel[adv].creatures.find((entite) => entite.id === bloqueurId);
        if (!bloqueur || !duel[cote].creatures.some((entite) => entite.id === attaquant.id)) continue;
        if (tenterRenvoiSphere(duel, cote, attaquant, adv, bloqueur)) {
          bloqueursRenvoyesParSphere.add(bloqueurId);
          renvoiSphereMoba = true;
        } else if (!frappeSansReponse(attaquant, bloqueur) && tenterRenvoiSphere(duel, adv, bloqueur, cote, attaquant)) {
          renvoiSphereMoba = true;
        }
      }
    }
    if (renvoiSphereMoba) for (const attaquant of attaquants) {
      if (!duel[cote].creatures.some((entite) => entite.id === attaquant.id)) continue;
      // Le renvoi peut retirer une aura ou une Résonance à n'importe quel
      // attaquant. Relire sa force après tous les renvois sans rejeter le dé
      // de critique déjà lancé pour ce combat.
      const force = forceCombat(attaquant) * (critiquesAttaquant.get(attaquant.id)?.fois ?? 1);
      forcesAttaquant.set(attaquant.id, force);
      const restants = (blocagesApresCapacites[attaquant.id] ?? [])
        .filter((id) => duel[adv].creatures.some((entite) => entite.id === id));
      blocagesApresCapacites[attaquant.id] = restants;
      // L'interface MOBA ne permet pas de répartition manuelle. Refaire le
      // partage automatique sur les bloqueurs encore présents.
      if (restants.length && repartitions?.[attaquant.id] == null) {
        const distribution = {};
        if (attaquant.overkill) {
          let reste = force;
          for (const id of restants) {
            const bloqueur = duel[adv].creatures.find((entite) => entite.id === id);
            distribution[id] = Math.min(reste, Math.max(0, bloqueur?.pv ?? 0));
            reste -= distribution[id];
          }
          distribution[restants[0]] += reste;
        } else {
          const quotient = Math.floor(force / restants.length);
          let reste = force % restants.length;
          for (const id of restants) {
            distribution[id] = quotient + (reste > 0 ? 1 : 0);
            if (reste > 0) reste -= 1;
          }
        }
        repartitionFinale[attaquant.id] = distribution;
      }
    }
  }
  // La Traque du Chasseur, côté combat bloqué : ses frappes contre les proies
  // de la course portent le bonus — noté ici, journalisé après l’échange.
  const traquesCombat = [];
  for (const attaquant of attaquants) {
    attaquant.attaquee = true;
    if (!duel[cote].creatures.some((entite) => entite.id === attaquant.id)) continue;
    // Sa frappe rapide a touché : l'attaque s'arrête là, sans blocage, sans
    // blessures de combat et sans dégâts au sorcier.
    if (attaquantsArretes.has(attaquant.id)) continue;
    const idsBloqueurs = blocagesApresCapacites[attaquant.id] ?? [];
    if (!idsBloqueurs.length) {
      // Si le dernier bloqueur est détruit par une Attaque ciblée pendant ce
      // combat, l'attaquant reprend sa course. Une disparition par une autre
      // cause ne libère pas un attaquant déjà bloqué.
      const bloqueursDeclares = affectations[attaquant.id] ?? [];
      const libreParFrappe = bloqueursDeclares.length > 0
        && bloqueursDeclares.every((id) => bloqueursDetruitsParFrappeCiblee.has(id));
      const overkillSphere = duel.moba && attaquant.overkill && bloqueursDeclares.length > 0
        && bloqueursDeclares.every((id) => bloqueursRenvoyesParSphere.has(id) || renvoisCiblesSphere.has(id) || bloqueursDetruitsParFrappeCiblee.has(id));
      const frappeDirecteAutorisee = cibleAttaquePermiseDefenseur(attaquant)
        && (!attaquantsDejaBloques.has(attaquant.id) || libreParFrappe || overkillSphere);
      if (frappeDirecteAutorisee) {
        if (libreParFrappe) {
          resume.attaquantsLiberes.push(attaquant.id);
          duel.log.push(`${attaquant.name} poursuit son attaque : son bloqueur a été détruit par une Attaque ciblée.`);
        }
        const resultatForceDirecte = forcesAttaquant.has(attaquant.id) ? null : forceCombatAvecCritique(attaquant);
        if (resultatForceDirecte?.critique) critiquesAttaquant.set(attaquant.id, resultatForceDirecte);
        const forceDirect = forcesAttaquant.get(attaquant.id) ?? resultatForceDirecte?.force ?? forceCombat(attaquant);
        const multiplicateurCritique = critiquesAttaquant.get(attaquant.id)?.fois ?? resultatForceDirecte?.fois ?? 1;
        const paiementTribut = paiementsTribut[attaquant.id];
        const bonusTribut = paiementTribut?.paye && !estNeutraliseeEnCombat(attaquant)
          ? Math.max(0, Number(paiementTribut.montant) || 0) * multiplicateurCritique : 0;
        coupsSorcier.push({ attaquantId: attaquant.id, amount: forceDirect + bonusTribut });
        if (critiquesAttaquant.has(attaquant.id)) {
          const info = critiquesAttaquant.get(attaquant.id);
          duel.log.push(libelleCritique(attaquant.name, info.fois, info.garanti));
          enregistrerCritique(attaquant, info.fois, info.garanti);
        }
      } else {
        rpgRembourserTributDirect(duel, cote, attaquant, paiementsTribut[attaquant.id],
          paiementsTribut[attaquant.id]?.voie ?? (duel.moba ? mobaVoieCombat(duel.moba, cote, attaquant.mobaLane) : null),
          'l’attaque est restée bloquée');
      }
      continue;
    }
    rpgRembourserTributDirect(duel, cote, attaquant, paiementsTribut[attaquant.id],
      paiementsTribut[attaquant.id]?.voie ?? (duel.moba ? mobaVoieCombat(duel.moba, cote, attaquant.mobaLane) : null),
      'l’attaque est bloquée');

    const bloqueurs = idsBloqueurs.map((id) => bloqueursDisponiblesPourValidation.find((entite) => entite.id === id)).filter(Boolean);
    if (critiquesAttaquant.has(attaquant.id)) {
      const info = critiquesAttaquant.get(attaquant.id);
      duel.log.push(libelleCritique(attaquant.name, info.fois, info.garanti));
      enregistrerCritique(attaquant, info.fois, info.garanti);
    }
    const carteAttaquant = ficheCapacitesEntite(attaquant);
    const couleursAttaquant = cardColors(carteAttaquant);
    // L'excédent d'Overkill est infligé au sorcier plutôt qu'une seconde fois
    // aux bloqueurs. Sans cette répartition, Vol de vie soigne sur les mêmes
    // points deux fois. Ne retire que l'excès effectivement percé.
    let excesARepartir = attaquant.overkill
      ? Math.max(0, (forcesAttaquant.get(attaquant.id) ?? forceCombat(attaquant))
        - bloqueurs.reduce((total, bloqueur) => total + Math.max(0, bloqueur.pv), 0))
      : 0;
    const blessuresAuxBloqueurs = {};
    for (const bloqueur of bloqueurs) {
      const assigne = repartitionFinale[attaquant.id][bloqueur.id] ?? 0;
      const retire = Math.min(excesARepartir, Math.max(0, assigne - Math.max(0, bloqueur.pv)));
      blessuresAuxBloqueurs[bloqueur.id] = assigne - retire;
      excesARepartir -= retire;
    }
    for (const bloqueur of bloqueurs) {
      const carteBloqueur = ficheCapacitesEntite(bloqueur);
      const couleursBloqueur = cardColors(carteBloqueur);
      const resBloqueur = forceCombatAvecCritique(bloqueur, attaquant);
      const forceBloqueur = resBloqueur.force;
      if (resBloqueur.critique) {
        duel.log.push(libelleCritique(bloqueur.name, resBloqueur.fois, resBloqueur.garanti, attaquant.name));
        enregistrerCritique(bloqueur, resBloqueur.fois, resBloqueur.garanti);
      }

      enregistrerDegatsCombat(
        degatsCombat,
        adv,
        bloqueur.id,
        blessuresAuxBloqueurs[bloqueur.id],
        couleursAttaquant,
        'attaque',
        cote,
        attaquant.id,
      );

      // Une attaque avec Infiltration ne reçoit aucun coup en retour : le bloqueur
      // encaisse sans rendre, même s'il porte une riposte.
      if (!frappeSansReponse(attaquant, bloqueur)) {
        enregistrerDegatsCombat(
          degatsCombat,
          cote,
          attaquant.id,
          forceBloqueur,
          couleursBloqueur,
          'attaque',
          adv,
          bloqueur.id,
        );
      }
    }
    // La Traque : le +N/+0 s’ajoute aux blessures portées à la première
    // proie qui bloque — la répartition déclarée (qui partage la force
    // imprimée) reste donc valide, le bonus frappe en sus, simultané au
    // reste du combat.
    const proieTraquee = estNeutraliseeEnCombat(attaquant)
      ? null
      : bloqueurs.find((bloqueur) => bonusTraquePirates(attaquant, bloqueur) > 0);
    const bonusTraque = proieTraquee ? bonusTraquePirates(attaquant, proieTraquee) : 0;
    if (proieTraquee && bonusTraque > 0) {
      enregistrerDegatsCombat(
        degatsCombat,
        adv,
        proieTraquee.id,
        bonusTraque,
        couleursAttaquant,
        'attaque',
        cote,
        attaquant.id,
      );
      traquesCombat.push({ attaquant: attaquant.name, cible: proieTraquee.name, bonus: bonusTraque });
    }
    // Overkill (le Serpent du monde) : comme le Piétinement — la force qui
    // dépasse ce qu'il faut pour terrasser les bloqueurs continue sa course
    // jusqu'au sorcier défenseur. Le bouclier n'encaisse plus de dégâts :
    // seuls les PV comptent dans le calcul de l'excédent.
    if (attaquant.overkill) {
      const encaissable = bloqueurs.reduce((total, bloqueur) => total
        + Math.max(0, bloqueur.pv), 0);
      const forceOverkill = forcesAttaquant.get(attaquant.id) ?? forceCombat(attaquant);
      const exces = Math.max(0, forceOverkill + bonusTraque - encaissable);
      if (exces > 0) {
        coupsSorcier.push({ attaquantId: attaquant.id, amount: exces, overkill: attaquant.name, percee: bloqueurs[0]?.id });
      }
    }
    resume.paires.push([attaquant.name, ...bloqueurs.map((bloqueur) => bloqueur.name)]);
  }

  const blessuresDirectesButin = new Map();
  for (const coup of coupsSorcier) {
    const sourceAvantFrappe = duel[cote].creatures.find((entite) => entite.id === coup.attaquantId);
    if (!sourceAvantFrappe) continue;
    // A conquest may immediately empty the hold and remove its Butin bonus.
    // Contact triggers must read the attacker as it was when it struck.
    const sourceAuContact = duel.moba ? { ...sourceAvantFrappe } : sourceAvantFrappe;
    // Le Grand Voile blanc avale aussi les coups portés au sorcier.
    if (duel.brouillardCombat || (duel.moba && duel.brouillardCombatVoies?.includes(sourceAvantFrappe.mobaLane))) continue;
    resume.frappeSorcier += coup.amount;
    // Un mode de plateau peut router chaque coup direct vers une cible autre
    // que le sorcier. Sans adaptateur, le chemin classique est inchangé.
    const blessureSorcier = resoudreDegatsDirects
      ? resoudreDegatsDirects(coup)
      : rpgInfligerSorcier(duel, adv, coup.amount);
    if (!coup.overkill && blessureSorcier?.recus > 0) {
      blessuresDirectesButin.set(coup.attaquantId, (blessuresDirectesButin.get(coup.attaquantId) ?? 0) + blessureSorcier.recus);
    }
    if (duel.moba && resoudreDegatsDirects && blessureSorcier?.recus > 0) {
      coupsMobaEffectifs.push({ attaquantId: coup.attaquantId, amount: blessureSorcier.recus,
        sourceExileeParConquete: blessureSorcier.sourceExileeParConquete ? sourceAuContact : null });
    }
    if (blessureSorcier?.terminerCombat) return { ok: true, resume };
    const sourceVol = duel[cote].creatures.find((entite) => entite.id === coup.attaquantId);
    if (sourceVol?.volDeVie) gagnerVieDepuisCreature(duel, cote, sourceVol, Math.ceil(blessureSorcier.recus / 2));
    if (coup.overkill) {
      if (coup.percee && blessureSorcier?.recus > 0) journaliserOverkill(duel, { cote, id: coup.attaquantId }, { cote: adv, id: coup.percee }, [],
        { sorcier: true, voie: duel.moba ? sourceAvantFrappe.mobaLane : null });
      duel.log.push(`Overkill : ${coup.overkill} perce les bloqueurs — ${coup.amount} dégâts ${resoudreDegatsDirects ? 'à la voie' : 'au sorcier'}.`);
    }
  }

  // Les montants normaux restent simultanés, mais une source éliminée par
  // une capacité préalable ne peut plus infliger ses blessures de combat.
  let coupsNormaux = degatsCombat
    .filter((coup) => duel[coup.coteSource].creatures.some((entite) => entite.id === coup.sourceId))
    .map(({ coteSource, sourceId, ...coup }) => ({ ...coup, amount: estNeutraliseeEnCombat(duel[coteSource].creatures.find((entite) => entite.id === sourceId)) ? 0 : coup.amount, sourceCote: coteSource, sourceId }));
  // Capturer les cibles des armes avant que les morts ne soient retirées du battlefield
  // par `appliquerDegatsDeCombatSimultanes`.
  const ciblesParAttaquant = new Map();
  for (const coup of coupsNormaux) {
    if (coup.sourceCote !== cote || coup.cote !== adv || !coup.entiteId) continue;
    const cible = duel[adv].creatures.find((entite) => entite.id === coup.entiteId);
    if (!cible) continue;
    const liste = ciblesParAttaquant.get(coup.sourceId) ?? [];
    if (!liste.some((c) => c.id === cible.id)) liste.push(cible);
    ciblesParAttaquant.set(coup.sourceId, liste);
  }
  // Sphère de rotation : avant d'assigner les dégâts de combat, 8 % de
  // chances de renvoyer chaque créature adverse combattue dans la main de
  // son propriétaire. La créature renvoyée ne subit ni n'inflige de dégâts.
  const boulesRenvoies = new Set();
  for (const [attaquantId, cibles] of ciblesParAttaquant) {
    // The MOBA blocked-fight pass above already resolved these triggers.
    if (duel.moba) continue;
    const attaquant = duel[cote].creatures.find((e) => e.id === attaquantId);
    if (!attaquant || !attaquant.arme || attaquant.arme.carteId !== 'sphere-de-rotation') continue;
    for (const cible of cibles) {
      // Un bouclier ou une protection peut intercepter la capacité : dans ce
      // cas la créature reste au combat et ses blessures ne sont pas annulées.
      if (tenterRenvoiSphere(duel, cote, attaquant, adv, cible)) boulesRenvoies.add(cible.id);
    }
  }
  // Retire les dégâts infligés par des créatures renvoyées en main.
  if (boulesRenvoies.size > 0) {
    coupsNormaux = coupsNormaux.filter((coup) => !boulesRenvoies.has(coup.sourceId));
    // Rebuild ciblesParAttaquant without bounced creatures so declencherArmesAttaquants
    // ne voit pas de cible invalide.
    for (const [attaquantId, cibles] of ciblesParAttaquant) {
      ciblesParAttaquant.set(
        attaquantId,
        cibles.filter((cible) => !boulesRenvoies.has(cible.id))
      );
    }
  }
  // Les cibles des frappes réellement assignées vibrent au moment du choc :
  // bloqueurs et Attaques ciblées, mais jamais une frappe ratée, annulée ou
  // de force nulle. Le journal survit à la mort de la carte et au réseau PvP.
  const impacts = new Set([
    ...frappesRapides.filter((frappe) => !frappe.annule && frappe.degats > 0)
      .map((frappe) => frappe.cibleId),
    ...coupsNormaux.filter((coup) => coup.cote === adv && coup.sourceCote === cote && coup.amount > 0)
      .map((coup) => coup.entiteId),
  ]);
  if (!duel.brouillardCombat) {
    for (const entiteId of impacts) {
      if (duel[adv].creatures.some((entite) => entite.id === entiteId)
        || etatsCiblesRapides.has(entiteId)) {
        journaliserAnimationCombat(duel, { type: 'impact-combat', cible: { type: 'creature', cote: adv, entiteId } });
      }
    }
  }
  const esquivesCombat = appliquerDegatsDeCombatSimultanes(duel, coupsNormaux, {
    critiques: resume.critiques,
    onBlessure: noterBlessureArmeMoba,
    onFurie: (entite, coteBlessure) => resume.furies.push({
      entiteId: entite.id,
      carteId: entite.carteId,
      cote: coteBlessure,
    }),
  });
  if (duel.moba?.winner) return { ok: true, resume };
  // Les capacités de retour en main des Tours des Flots sont retardées jusqu’à
  // ce que les blessures normales aient été assignées et résolues.
  for (const attaquant of attaquants) {
    for (const bloqueurId of affectations[attaquant.id] ?? []) {
      const bloqueurSnapshot = bloqueursDisponiblesPourValidation.find((entite) => entite.id === bloqueurId);
      if (!frappeSansReponse(attaquant, bloqueurSnapshot)) resoudreCapaciteBlocage(duel, adv, bloqueurId, attaquant.id, true, bloqueurSnapshot);
    }
  }
  // Contre-attaque : une attaque esquivée pendant l'échange est rendue à son
  // auteur, une seule fois par défenseur, après les blessures simultanées.
  for (const esquive of esquivesCombat ?? []) {
    const defenseur = duel[esquive.cote]?.creatures.find((entite) => entite.id === esquive.entiteId);
    const source = attaquants.find((entite) => esquive.source?.cote === cote && entite.id === esquive.source.entiteId);
    if (!defenseur || (source && frappeSansReponse(source, defenseur))) continue;
    riposteDeContreAttaque(duel, defenseur, esquive.source);
  }
  for (const coup of resume.coupsRapides) {
    duel.log.push(coup.annule
      ? `${coup.attaquant} ne trouve plus sa cible : son Attaque ciblée est annulée.`
      : `${coup.attaquant} inflige ${coup.degats} dégâts à ${coup.cible} avec Attaque ciblée${coup.traque ? ` (Traque +${coup.traque}/+0)` : ''}${coup.critique ? ` — Coup critique${coup.critiqueGaranti ? ' garanti' : ''} ×${coup.critiqueFois} !` : ''}.`);
  }
  for (const frappe of frappesRapides) {
    if (!frappe.reponse) continue;
    duel.log.push(`${frappe.reponse.cible} répond à la volée de ${frappe.attaquant} (${frappe.reponse.degats} dégâts).`);
  }
  for (const traque of traquesCombat) {
    duel.log.push(`Traque : ${traque.attaquant} gagne +${traque.bonus}/+0 contre ${traque.cible} pour ce combat.`);
  }
  // La Contre-attaque exige un coup réellement porté (ou esquivé).
  for (const frappe of frappesRapides) {
    if (frappe.annule) continue;
    const defenseur = duel[adv].creatures.find((entite) => entite.id === frappe.cibleId)
      ?? (ciblesRapidesDetruites.has(frappe.cibleId) ? etatsCiblesRapides.get(frappe.cibleId) : null);
    if (!defenseur) continue;
    const coup = degatsAvantCombat.find((candidate) => candidate.rapide
      && candidate.sourceId === frappe.attaquantId && candidate.entiteId === frappe.cibleId);
    const sourceAttaquant = duel[cote].creatures.find((entite) => entite.id === frappe.attaquantId);
    if (!coup?.contreAttaqueAtteinte || frappeSansReponse(sourceAttaquant, defenseur)) continue;
    riposteDeContreAttaque(duel, defenseur, {
      type: 'creature', cote, entiteId: frappe.attaquantId,
    });
  }
  duel.log.push(resume.paires.length || resume.coupsRapides.length
    ? `Combat : ${attaquants.length} attaquant(s), ${resume.paires.length} bloqué(s), ${resume.frappeSorcier} dégâts directs.`
    : `${attaquants.length} créature(s) frappent ${resoudreDegatsDirects ? 'leur voie' : 'le sorcier'} (${resume.frappeSorcier}).`);
  if (duel.brouillardCombat) {
    duel.log.push('Le grand voile blanc absorbe les dégâts de combat.');
  }
  // Bilan des blessures portées par chaque attaquant, armes du Sable
  // comprises : l’Attaque ciblée compte, la riposte des bloqueurs non
  // (`coupsNormaux` contient les deux sens), et le Grand Voile blanc efface
  // tout ce qui visait le sorcier.
  const ajouterBlessure = (carnet, id, montant) => carnet.set(id, (carnet.get(id) ?? 0) + Math.max(0, Number(montant) || 0));
  const blessuresCreatures = new Map();
  for (const frappe of frappesRapides) {
    if (!frappe.annule) ajouterBlessure(blessuresCreatures, frappe.attaquantId, frappe.degats);
  }
  for (const coup of coupsNormaux) {
    if (coup.cote !== adv) continue;
    ajouterBlessure(blessuresCreatures, coup.sourceId, coup.amount);
  }
  const blessuresSorcier = new Map();
  if (!duel.brouillardCombat) {
    for (const coup of (duel.moba && resoudreDegatsDirects ? coupsMobaEffectifs : coupsSorcier)) ajouterBlessure(blessuresSorcier, coup.attaquantId, coup.amount);
  }
  if (duel.moba?.winner) return { ok: true, resume };
  declencherArmesAttaquants(duel, cote, porteursDeclencheurs.map(({ id, armeId, mobaLane }) => ({
    id,
    armeId,
    mobaLane,
    creature: (duel.moba ? blessuresArmesMoba : blessuresCreatures).get(id) ?? 0,
    sorcier: blessuresSorcier.get(id) ?? 0,
    cibles: ciblesParAttaquant.get(id) ?? [],
  })));
  // Butin : chaque frappe directe rapporte 1 or au contrôleur.
  // Les blessures d’Overkill ne sont pas une frappe directe. Tribut : même
  // contact, même bilan, transfert de vie à la clé.
  const bilansContact = porteursDeclencheurs.map(({ id }) => ({
    id,
    sorcier: blessuresSorcier.get(id) ?? 0,
    direct: coupsSorcier.some((coup) => coup.attaquantId === id && !coup.overkill),
    tributDeclare: paiementsTribut[id],
    ...(duel.moba ? { sourceExileeParConquete: coupsMobaEffectifs.find((coup) => coup.attaquantId === id)?.sourceExileeParConquete } : {}),
  }));
  declencherButins(duel, cote, bilansContact.map((bilan) => ({ ...bilan, sorcier: blessuresDirectesButin.get(bilan.id) ?? 0 })));
  declencherTributs(duel, cote, bilansContact, surTransfertMoba);
  if (duel.moba?.winner) return { ok: true, resume };
  // L’attaque est passée : le blocage forcé « lors de votre prochaine attaque »
  // (l’Appât de la meute) a été dépensé par celle-ci.
  for (const entite of duel[adv].creatures) {
    if (entite.blocageForce?.par === cote && entite.blocageForce?.portee === 'attaque') {
      entite.blocageForce = null;
    }
  }
  // Le combat est derrière nous : le joueur actif entre en deuxième phase
  // principale (ses attaquants restent engagés jusqu'à son prochain tour).
  if (cote === duel.tour) duel.phase = 'principale2';
  rpgActionsEtat(duel);
  const duelsSurvie = [];
  for (const attaquant of attaquants) {
    const adversaires = new Set([...coupsNormaux.flatMap((coup) =>
      coup.sourceId === attaquant.id && coup.cote === adv ? [coup.entiteId]
        : coup.entiteId === attaquant.id && coup.cote === cote ? [coup.sourceId] : []),
      ...frappesRapides.filter((frappe) => frappe.attaquantId === attaquant.id && !frappe.annule).map((frappe) => frappe.cibleId)]);
    for (const id of adversaires) {
      const cible = adversairesAvantCombat.find((entite) => entite.id === id);
      if (cible) duelsSurvie.push([cote, attaquant, cible], [adv, cible, attaquant]);
    }
  }
  croissanceApresCombat(duel, duelsSurvie);
  return { ok: true, resume };
  } finally {
    for (const attaquant of attaquants) rpgConsommerInfiltration(attaquant);
  }
}

/** Une mêlée ne rend un tir qu'après l'avoir subi et seulement si elle
 * survit. Ce n'est ni un blocage, ni Contre-attaque, ni une nouvelle attaque
 * déclarée : pas de boucle de réponses et pas de consommation de son action. */
function riposteMeleeApresTir(duel, cote, attaquant, cible, { sansReponse = false, voieCombat = null, calculForce = null, onBlessure = null, onFurie = null, secondaires = false, critiques = [] } = {}) {
  const adv = autre(cote);
  const survivante = duel[adv].creatures.find(e => e.id === cible?.id);
  const assaillant = duel[cote].creatures.find(e => e.id === attaquant?.id);
  if (!attaquant?.distance || !survivante || survivante.pv <= 0 || !assaillant || assaillant.pv <= 0
    || survivante.distance || survivante.coupRapide || survivante.contreAttaque || estSite(survivante)
    || sansReponse || estNeutraliseeEnCombat(survivante) || duel.moba?.winner) return [];
  const force = calculForce ? calculForce(survivante, 0, assaillant) : survivante.atk;
  const coups = [{ cote, entiteId: assaillant.id, amount: force,
    sourceElement: cardColors(ficheCapacitesEntite(survivante)), sourceType: 'attaque',
    sourceCote: adv, sourceId: survivante.id, voieCombat }];
  duel.log.push(`${survivante.name} survit au tir et riposte contre ${assaillant.name}.`);
  const coupPrincipal = coups[0], percees = [];
  const esquives = appliquerDegatsDeCombatSimultanes(duel, coups, {
    critiques,
    onFurie,
    onBlessure: (hit, montant) => {
      onBlessure?.(hit, montant);
      if (hit.typeSecondaire === 'overkill') percees.push(hit.entiteId);
      if (!secondaires || hit !== coupPrincipal) return;
      const ajouter = (entite, amount, typeSecondaire) => coups.push({ ...coupPrincipal, entiteId: entite.id, amount, typeSecondaire });
      const exces = survivante.overkill ? Math.max(0, force - Math.max(0, Number(assaillant.def) || 0)) : 0;
      if (exces > 0) for (const derriere of ciblesDerriereOverkill(duel, cote, assaillant)) ajouter(derriere, exces, 'overkill');
      if (survivante.fauchage || ficheCapacitesEntite(survivante)?.fauchage || armeCarteDe(survivante)?.donne?.fauchage) {
        const montantFauchage = Math.floor(force / 2);
        if (montantFauchage > 0 && duel.lignes) {
          journaliserAnimationCombat(duel, {
            type: 'fauchage', source: { type: 'creature', cote: adv, entiteId: survivante.id },
            cible: { type: 'creature', cote, entiteId: assaillant.id, emplacement: assaillant.emplacement,
              campPose: assaillant.campPose ?? cote, largeurCases: largeurEntite(assaillant) },
          });
          for (const voisine of ciblesFauchage(duel, cote, assaillant)) ajouter(voisine, montantFauchage, 'fauchage');
        }
      }
    },
  }) ?? [];
  journaliserOverkill(duel, { cote: adv, id: survivante.id }, { cote, id: assaillant.id }, percees);
  return esquives;
}

/** Échange individuel commun : mêlées et volées croisées ordinaires sont
 * simultanées ; une mêlée ne répond à un tir ordinaire qu'après y avoir survécu.
 * Attaque ciblée n'a pas de réponse ordinaire, sauf Contre-attaque explicite.
 * Les adaptateurs valident les cibles. */
function resoudreEchangeIndividuel(duel, cote, attaquantId, cibleId, ciblee, { resoudreDegatsDirects, surTransfertMoba, voieAttaque = null, classique = false, infiltrationAnnoncee = duel?.combatDeclare?.cibleIndividuelle?.infiltrationAnnoncee, tributDeclare = duel?.combatDeclare?.cibleIndividuelle?.tributDeclare } = {}) {
  if (!duel || !['joueur', 'sorcier'].includes(cote) || typeof resoudreDegatsDirects !== 'function') return { ok: false, raison: 'combat' };
  const adv = autre(cote);
  const attaquant = duel[cote].creatures.find((e) => e.id === attaquantId);
  let cible = cibleId === null ? null : duel[adv].creatures.find((e) => e.id === cibleId);
  if (!attaquant || (cibleId !== null && !cible) || !cibleAttaquePermiseDefenseur(attaquant, cible)) return { ok: false, raison: 'cible' };
  const resume = { frappeSorcier: 0, furies: [], paires: [], coupsRapides: [], blocages: {}, repartitions: {}, attaquantsBloques: [], attaquantsLiberes: [], critiques: [], blessures: [] };
  const rng = hasardParDuel.get(duel) ?? Math.random;
  const calculForce = (entite, bonus = 0, cibles = null) => {
    const base = estNeutraliseeEnCombat(entite) ? 0 : Math.max(0, Number(entite.atk) || 0) + bonus + bonusAttaqueContreType(entite, cibles);
    const resultat = tirerCoupCritique(duel, rpgAttaquantPourInfiltration(entite, entite.id === attaquantId && infiltrationAnnoncee), base, rng, cibles);
    if (resultat.critique) {
      resume.critiques.push({ entiteId: entite.id, carteId: entite.carteId, fois: resultat.fois, ...(resultat.garanti ? { garanti: true } : {}) });
      journaliserAnimationCombat(duel, { type: 'coup-critique', entiteId: entite.id, carteId: entite.carteId, fois: resultat.fois });
    }
    return resultat.force;
  };
  const armeId = attaquant.arme?.carteId ?? null;
  const lane = voieAttaque ?? attaquant.mobaLane;
  const sourceAuContact = { ...attaquant };
  let degatsCreature = 0;
  let degatsVoie = 0;
  let sourceExileeParConquete = null;
  let annule = false;
  let combatEntreCreatures = false;
  if (classique) {
    declencherArmesAttaquants(duel, cote, [{ id: attaquantId, armeId, creature: 0, sorcier: 0 }], { seulementAttaque: true });
  }
  if (cible) {
    declencherArmureAttaque(duel, cote, attaquant, cible);
    if (!duel[cote].creatures.some(e => e.id === attaquantId)
      || !duel[adv].creatures.some(e => e.id === cibleId) || duel.moba?.winner) {
      duel.log.push(`${attaquant.name} ne peut plus poursuivre son attaque après le bris de l’armure.`);
      return { ok: true, annule: true, resume };
    }
    const cibleAvant = { ...cible };
    const sansReponse = estSite(cible) || frappeSansReponse(rpgAttaquantPourInfiltration(attaquant, infiltrationAnnoncee), cible);
    // **Le contact.** Une attaque de mêlée est un duel : les deux créatures
    // frappent ensemble, la cible déclenche ses capacités « au blocage », et
    // son porteur peut geler ou renvoyer l'attaquant. Un tir n'a pas de
    // contact : l'Attaque ciblée n'en a jamais eu, et « À distance » frappe de
    // loin. Une mêlée survivante lui répond ensuite, sans déclencher les
    // capacités « au blocage ». Les autres tireurs gardent leur échange
    // simultané. La portée du tir reste inchangée (voir `rpgLignes.js`).
    const auContact = !ciblee && !attaquant.distance;
    // **Échange ordinaire À distance.** Deux tireurs qui se visent se répondent
    // dans le même échange, sans capacités « au blocage », gel du porteur adverse
    // ni renvoi après les blessures. Face à une mêlée, la réponse ordinaire est
    // différée jusqu'après le tir et exige que la cible ait survécu. Attaque
    // ciblée ne donne lieu à aucune réponse ordinaire.
    const echangeDeTireurs = !ciblee && Boolean(attaquant.distance) && Boolean(cible.distance) && !cible.contreAttaque;
    // Attaque ciblée et Infiltration suppriment toute attaque en réponse,
    // quelle que soit la capacité ou le mot-clé de la cible. Les tirs ordinaires
    // gardent l'échange simultané entre deux créatures À distance.
    const riposte = !sansReponse && (auContact || echangeDeTireurs);
    // En MOBA, une attaque normale contre une créature est l'unique duel :
    // la cible y déclenche ses effets « au blocage », sans phase de blocage
    // séparée. Les deux capacités frappent ensemble AVANT l'échange normal.
    // Une Attaque ciblée n'est pas un duel et ne déclenche pas ces effets.
    if (auContact) {
      const coupsAvantCombat = [];
      if (!estNeutraliseeEnCombat(attaquant)) ajouterDegatsCapaciteAvantCombat(coupsAvantCombat, cote, ficheCapacitesEntite(attaquant), cible, attaquant, 'attaque-bloquee');
      if (!estNeutraliseeEnCombat(cible)) ajouterDegatsCapaciteAvantCombat(coupsAvantCombat, adv, ficheCapacitesEntite(cible), attaquant, cible, 'blocage');
      // Une attaque avec Infiltration ne reçoit rien : la capacité « au blocage » de
      // la victime ne le touche pas, ses propres déclencheurs restent entiers.
      if (sansReponse) {
        for (let i = coupsAvantCombat.length - 1; i >= 0; i -= 1) {
          if (coupsAvantCombat[i].entiteId === attaquant.id) coupsAvantCombat.splice(i, 1);
        }
      }
      if (coupsAvantCombat.length) {
        const sourcesPresentees = new Set();
        for (const coup of coupsAvantCombat) {
          const source = duel[coup.sourceCote].creatures.find((e) => e.id === coup.sourceId);
          if (!source || sourcesPresentees.has(source.id)) continue;
          presenterEffet(duel, coup.sourceCote, source.carteId);
          sourcesPresentees.add(source.id);
        }
        resume.effetsAvantCombat = [];
        appliquerDegatsDeCombatSimultanes(duel, coupsAvantCombat, {
          onBlessure: (coup, montant) => resume.effetsAvantCombat.push({ entiteId: coup.entiteId, sourceId: coup.sourceId, montant }),
          onFurie: (entite, camp) => resume.furies.push({ entiteId: entite.id, carteId: entite.carteId, cote: camp }),
        });
      }
      if (!duel.moba?.winner && duel[cote].creatures.some((e) => e.id === attaquantId)
        && duel[adv].creatures.some((e) => e.id === cibleId) && !sansReponse) resoudreCapaciteBlocage(duel, adv, cibleId, attaquantId);
    }
    // Une capacité peut tuer l'un ou les deux combattants : aucun coup
    // normal, retour de Sphère ni transfert Overkill ne part dans ce cas.
    if (duel.moba?.winner || !duel[cote].creatures.some((e) => e.id === attaquantId)
      || !duel[adv].creatures.some((e) => e.id === cibleId)) {
      if (!ciblee) resume.paires.push([attaquant.name, cible.name]);
    } else if (tenterRenvoiSphere(duel, cote, attaquant, adv, cible)
      || (!sansReponse && tenterRenvoiSphere(duel, adv, cible, cote, attaquant))) {
      annule = true;
    } else {
      cible = duel[adv].creatures.find((e) => e.id === cibleId);
      combatEntreCreatures = true;
      gelerAdversaireDePorteur(duel, attaquant, cible);
      if (auContact && !sansReponse) gelerAdversaireDePorteur(duel, cible, attaquant);
      // Le gel se résout avant les blessures des deux côtés, sans favoriser
      // l'attaquant ; les deux forces sont ensuite déterminées avant l'échange.
      const bonusElement = estNeutraliseeEnCombat(attaquant) ? 0 : (() => {
        const regle = ficheCapacitesEntite(attaquant)?.bonusContreElement;
        const carteCible = regle && cible ? ficheCapacitesEntite(cible) : null;
        return carteCible && cardColors(carteCible).includes(regle.element) ? (regle.amount ?? 1) : 0;
      })();
      const traque = (estNeutraliseeEnCombat(attaquant) ? 0 : bonusTraquePirates(attaquant, cible)) + bonusElement;
      const force = calculForce(attaquant, traque, cible);
      if (ciblee) resume.coupsRapides.push({ attaquantId, attaquant: attaquant.name, cibleId, cible: cible.name,
        degats: rpgDegatsApresReductionDistance(cible, attaquant, force) });
      else resume.paires.push([attaquant.name, cible.name]);
      const defense = Math.max(0, Number(cible.def) || 0);
      const exces = attaquant.overkill ? Math.max(0, force - defense) : 0;
      const coup = { cote: adv, entiteId: cible.id, amount: force - exces,
        sourceElement: cardColors(ficheCapacitesEntite(attaquant)), sourceType: 'attaque', sourceCote: cote, sourceId: attaquant.id, voieCombat: lane, infiltrationAnnoncee: Boolean(infiltrationAnnoncee), attaqueDeclaree: true, rapide: ciblee, contreDistance: !ciblee && Boolean(attaquant.distance) };
      const coups = [coup];
      // La riposte de la créature visée : le duel de mêlée, ou la volée
      // rendue par un autre tireur.
      const coupRiposte = riposte ? { cote, entiteId: attaquant.id, amount: calculForce(cible, 0, attaquant),
        sourceElement: cardColors(ficheCapacitesEntite(cible)), sourceType: 'attaque', sourceCote: adv, sourceId: cible.id, voieCombat: lane } : null;
      if (coupRiposte) coups.push(coupRiposte);
      let touche = false;
      const percees = { [attaquant.id]: [], [cible.id]: [] };
      const esquives = appliquerDegatsDeCombatSimultanes(duel, coups, {
        critiques: resume.critiques,
        onBlessure: (hit, amount) => {
          resume.blessures.push({ entiteId: hit.entiteId, sourceId: hit.sourceId, montant: amount });
          if (hit.typeSecondaire === 'overkill') percees[hit.sourceId].push(hit.entiteId);
          if (hit === coup) { touche = true; degatsCreature += amount; }
          // Les coups secondaires sont ajoutés avant le bilan simultané :
          // les morts de la cible ou du Jarl n'annulent pas les blessures.
          if (!duel.moba && (hit === coup || hit === coupRiposte)) {
            const source = hit === coup ? attaquant : cible;
            const victime = hit === coup ? cible : attaquant;
            const campVictime = hit === coup ? adv : cote;
            const campSource = hit === coup ? cote : adv;
            const forceInitiale = hit === coup ? force : hit.amount;
            const ajouter = (entite, montant, type) => coups.push({
              cote: campVictime, entiteId: entite.id, amount: montant,
              sourceElement: hit.sourceElement, sourceType: 'attaque', sourceCote: campSource,
              sourceId: source.id, voieCombat: lane, typeSecondaire: type,
            });
            const excedent = hit === coup ? exces
              : source.overkill ? Math.max(0, forceInitiale - Math.max(0, Number(victime.def) || 0)) : 0;
            if (excedent > 0) {
              for (const derriere of ciblesDerriereOverkill(duel, campVictime, victime)) ajouter(derriere, excedent, 'overkill');
            }
            if (source.fauchage || ficheCapacitesEntite(source)?.fauchage || armeCarteDe(source)?.donne?.fauchage) {
              const montant = Math.floor(forceInitiale / 2);
              if (montant > 0 && duel.lignes) {
                journaliserAnimationCombat(duel, {
                  type: 'fauchage',
                  source: { type: 'creature', cote: campSource, entiteId: source.id },
                  cible: { type: 'creature', cote: campVictime, entiteId: victime.id,
                    emplacement: victime.emplacement, campPose: victime.campPose ?? campVictime,
                    largeurCases: largeurEntite(victime) },
                });
                for (const voisine of ciblesFauchage(duel, campVictime, victime)) ajouter(voisine, montant, 'fauchage');
              }
            }
          }
        },
        onFurie: (entite, camp) => resume.furies.push({ entiteId: entite.id, carteId: entite.carteId, cote: camp }),
      });
      // Un choc de créatures réellement résolu, transmis aussi au PvP :
      // ni cible disparue, ni esquive ou dégâts nuls ne secouent
      // l'arène. Une seule entrée suffit pour les blessures simultanées.
      if (resume.blessures.some((blessure) => blessure.montant > 0)) {
        journaliserAnimationCombat(duel, { type: 'choc-creatures' });
      }
      for (const esquive of esquives ?? []) {
        const defenseur = duel[esquive.cote]?.creatures.find((e) => e.id === esquive.entiteId);
        if (defenseur && !(defenseur.id === cibleId && sansReponse)) riposteDeContreAttaque(duel, defenseur, esquive.source);
      }
      if (ciblee || attaquant.distance) {
        const defenseur = duel[adv].creatures.find((e) => e.id === cibleId) ?? cibleAvant;
        if (!sansReponse && coup.contreAttaqueAtteinte) riposteDeContreAttaque(duel, defenseur, { type: 'creature', cote, entiteId: attaquantId });
      }
      // Les épines répondent aussi à une attaque de mêlée, en plus de la
      // riposte ordinaire. L'instantané garde l'armure si le porteur meurt.
      const defenseurEpines = duel[adv].creatures.find((e) => e.id === cibleId) ?? cibleAvant;
      if (!sansReponse && !ciblee && defenseurEpines && attaquantId) {
        const totalEpines = armesPortees(defenseurEpines).reduce((acc, armeId) => acc + (Number(armeById(armeId)?.epines) || 0), 0);
        const assaillant = duel[cote]?.creatures?.find((c) => c.id === attaquantId);
        if (totalEpines > 0 && assaillant && assaillant.pv > 0) {
          const blessure = appliquerDegatsDirectsAvecArmure(assaillant, totalEpines);
          declencherBonusBlessureReelle(duel, assaillant, blessure.degatsReels);
          duel.log.push(`Épines : ${defenseurEpines.name} inflige ${totalEpines} dégât${totalEpines > 1 ? 's' : ''} à ${assaillant.name}.`);
          if (assaillant.pv <= 0) enterrer(duel, cote, assaillant, cardColors(duelCardById(defenseurEpines.carteId)), null, { cote: adv, id: defenseurEpines.id }, adv);
        }
      }
      journaliserOverkill(duel, { cote: adv, id: cible.id }, { cote, id: attaquant.id }, percees[cible.id]);
      const signalerPercee = (sorcier) => journaliserOverkill(duel, { cote, id: attaquant.id }, { cote: adv, id: cible.id },
        percees[attaquant.id], { sorcier, voie: duel.moba ? lane : null });
      if (!(exces > 0 && touche && !duel.moba?.winner)) signalerPercee(false);
      else {
        const frappe = resoudreDegatsDirects(exces);
        degatsVoie = frappe?.recus ?? 0;
        signalerPercee(degatsVoie > 0);
        if (classique && frappe?.absorbes > 0) resume.frappeSorcierAbsorbee = frappe.absorbes;
        sourceExileeParConquete = frappe?.sourceExileeParConquete ? sourceAuContact : null;
        resume.frappeSorcier = degatsVoie;
        if (attaquant.volDeVie && degatsVoie > 0 && !duel.moba?.winner) gagnerVieDepuisCreature(duel, cote, attaquant, Math.ceil(degatsVoie / 2));
      }
      // Les renvois « après les blessures » suivent l'échange ordinaire en
      // Duel comme en MOBA, même si le bloqueur a été détruit par ce coup.
      if (auContact && !sansReponse && !duel.moba?.winner) resoudreCapaciteBlocage(duel, adv, cibleId, attaquantId, true, cibleAvant);
      const esquivesRiposte = riposteMeleeApresTir(duel, cote, attaquant, cible, {
        sansReponse: sansReponse || ciblee, voieCombat: lane, calculForce, secondaires: !duel.moba, critiques: resume.critiques,
        onBlessure: (hit, montant) => resume.blessures.push({ entiteId: hit.entiteId, sourceId: hit.sourceId, montant }),
        onFurie: (entite, camp) => resume.furies.push({ entiteId: entite.id, carteId: entite.carteId, cote: camp }),
      });
      for (const esquive of esquivesRiposte) {
        const defenseur = duel[esquive.cote]?.creatures.find(e => e.id === esquive.entiteId);
        if (defenseur) riposteDeContreAttaque(duel, defenseur, esquive.source);
      }
    }
  } else if (!duel.brouillardCombat && !duel.brouillardCombatVoies?.includes(lane)) {
    const bonusTribut = tributDeclare?.paye && !estNeutraliseeEnCombat(attaquant)
      ? Math.max(0, Number(tributDeclare.montant) || 0) : 0;
    const force = calculForce(attaquant, bonusTribut);
    const critique = resume.critiques.find((coup) => coup.entiteId === attaquantId);
    if (critique) duel.log.push(libelleCritique(attaquant.name, critique.fois, critique.garanti));
    const frappe = resoudreDegatsDirects(force);
    degatsVoie = frappe?.recus ?? 0;
    if (classique && frappe?.absorbes > 0) resume.frappeSorcierAbsorbee = frappe.absorbes;
    sourceExileeParConquete = frappe?.sourceExileeParConquete ? sourceAuContact : null;
    resume.frappeSorcier = degatsVoie;
    if (attaquant.volDeVie && degatsVoie > 0 && !duel.moba?.winner) gagnerVieDepuisCreature(duel, cote, attaquant, Math.ceil(degatsVoie / 2));
  }
  if (annule) duel.log.push(`${attaquant.name} ne trouve plus sa cible : son attaque est annulée.`);
  else if (cibleId === null) duel.log.push(`${attaquant.name} frappe ${classique ? 'le sorcier adverse' : 'sa voie adverse'} (${degatsVoie} dégâts).`);
  else duel.log.push(`${attaquant.name} attaque ${cible?.name ?? 'sa cible'} (${degatsCreature} dégâts).`);
  if (!duel.moba?.winner && !annule) {
    declencherArmesAttaquants(duel, cote, [{ id: attaquantId, armeId, mobaLane: lane, creature: degatsCreature, sorcier: degatsVoie, cibles: [] }], { inclureAttaque: !classique });
    const bilans = [{ id: attaquantId, sorcier: degatsVoie, direct: cibleId === null,
      tributDeclare, sourceExileeParConquete }];
    declencherButins(duel, cote, bilans);
    declencherTributs(duel, cote, bilans, surTransfertMoba);
  }
  rpgActionsEtat(duel);
  if (combatEntreCreatures && !annule) croissanceApresCombat(duel, [[cote, attaquant, cible], [adv, cible, attaquant]]);
  return { ok: true, annule, resume };
}

/** Adaptateur MOBA : conserve la validation et les règles propres aux voies. */
export function rpgResoudreEchangeIndividuelMoba(duel, cote, attaquantId, cibleId, ciblee, options = {}) {
  if (!duel?.moba) return { ok: false, raison: 'combat' };
  return resoudreEchangeIndividuel(duel, cote, attaquantId, cibleId, ciblee, { ...options, classique: false });
}

/** Adaptateur classique solo ; l'appelant valide la déclaration et la cible. */
export function rpgResoudreEchangeIndividuelClassique(duel, cote, attaquantId, cibleId, ciblee) {
  const combat = duel?.combatDeclare;
  if (!duel || duel.moba || !combat?.cibleIndividuelle || combat.cote !== cote
    || duel.tour !== cote || duel.phase !== 'blocage' || !duel.fenetreReponse
    || combat.attaquants?.length !== 1 || combat.attaquants[0] !== attaquantId
    || combat.cibleIndividuelle.cibleId !== cibleId || combat.cibleIndividuelle.ciblee !== ciblee) {
    return { ok: false, raison: 'combat' };
  }
  return resoudreEchangeIndividuel(duel, cote, attaquantId, cibleId, ciblee, {
    classique: true,
    resoudreDegatsDirects: (montant) => rpgInfligerSorcier(duel, autre(cote), montant),
  });
}

/**
 * Résolution d'une attaque qui n'a pas été bloquée par une créature — le
 * raccourci d'une attaque isolée (les scénarios sans interface s'en servent).
 * L’Attaque ciblée garde son choix : avec `cibleCreatureId`, la créature frappe
 * la créature désignée et son attaque s'arrête là (`rpgLancerAttaque`) ;
 * sans cible, elle attaque le sorcier comme n'importe quelle créature.
 */
export function rpgAttaquerSorcier(duel, cote, entiteId, cibleCreatureId = null) {
  const attaquant = duel[cote].creatures.find((e) => e.id === entiteId);
  if (!attaquant) return { ok: false, raison: 'absente' };
  if (!pret(attaquant)) return { ok: false, raison: 'pas-pret' };
  const carte = ficheCapacitesEntite(attaquant);
  if (attaquant.coupRapide) {
    if (cibleCreatureId) {
      if (!duel.moba && duel.modeMana === RPG_MODE_MANA_ESSAI
        && !rpgCiblesIndividuellesClassique(duel, cote, entiteId).cibles.includes(cibleCreatureId)) return { ok: false, raison: 'cible' };
      const cible = duel[autre(cote)].creatures.find((entite) => entite.id === cibleCreatureId);
      if (!cible) return { ok: false, raison: 'cible' };
      if (rpgEstProtegee(cible, cardColors(carte))) return { ok: false, raison: 'protection' };
      return rpgLancerAttaque(duel, cote, [entiteId], { [entiteId]: [] }, null, [], { [entiteId]: cibleCreatureId });
    }
  } else if (cibleCreatureId) {
    return { ok: false, raison: 'cible' };
  }
  // Seul un Défenseur que l'attaquant peut viser protège le sorcier.
  const directePermise = !duel.moba
    ? rpgCiblesIndividuellesClassique(duel, cote, entiteId).directe
    : choixAttaque(attaquant, duel[autre(cote)].creatures.filter((e) => !estSite(e)
      && !rpgEstProtegee(e, cardColors(carte)) && peutViserEnCombat(attaquant, e)
      && !volanteHorsDePortee(attaquant, e))).directe;
  if (!directePermise) {
    return { ok: false, raison: 'cible-obligatoire' };
  }
  // Les combats collectifs historiques exigent encore un bloqueur forcé.
  // Le duel individuel à cases ne possède pas d'étape d'assignation : il
  // utilise la même décision d'attaque directe que sa déclaration normale.
  if ((duel.moba || duel.modeMana !== RPG_MODE_MANA_ESSAI)
    && !rpgBlocageForceValide(duel, cote, [entiteId], { [entiteId]: [] }, {})) {
    return { ok: false, raison: 'blocage-force' };
  }
  // L'attaque directe est une attaque comme une autre : la bannière grandit
  // l'attaquant avant sa frappe. L’Attaque ciblée, plus haut, est passée par
  // `rpgLancerAttaque` et a déjà reçu son déclenchement.
  appliquerBannieresAttaque(duel, cote, [attaquant]);
  const tributDeclare = rpgPayerTributDirect(duel, cote, attaquant);
  rpgConsommerInfiltration(attaquant);
  attaquant.attaquee = true;
  let frappeSorcier = 0;
  let contactButin = 0;
  if (duel.brouillardCombat) {
    // Le Grand Voile blanc : le coup s'égare, le sorcier ne prend rien.
    duel.log.push(`${attaquant.name} frappe dans le grand voile blanc : le sorcier ne prend rien.`);
  } else {
    const bonusTribut = tributDeclare.paye && !estNeutraliseeEnCombat(attaquant)
      ? Math.max(0, Number(tributDeclare.montant) || 0) : 0;
    const force = Math.max(0, Number(attaquant.atk) || 0) + bonusTribut;
    const coup = tirerCoupCritique(duel, attaquant, force, hasardParDuel.get(duel) ?? Math.random);
    frappeSorcier = coup.force;
    const blessureSorcier = rpgInfligerSorcier(duel, autre(cote), frappeSorcier);
    contactButin = blessureSorcier.recus;
    if (attaquant.volDeVie) gagnerVieDepuisCreature(duel, cote, attaquant, Math.ceil(blessureSorcier.recus / 2));
    if (coup.critique) duel.log.push(libelleCritique(attaquant.name, coup.fois, coup.garanti));
    duel.log.push(`${attaquant.name} frappe le sorcier ${autre(cote) === 'joueur' ? 'joueur' : 'ennemi'} (${frappeSorcier}).`);
  }
  // L'arme du Sable emporte ses déclencheurs : « attaque » et « blesse le
  // sorcier » (l’Attaque ciblée, plus haut, est passée par `rpgLancerAttaque`,
  // qui les a déjà réglés).
  declencherArmesAttaquants(duel, cote, [{
    id: attaquant.id,
    armeId: attaquant.arme?.carteId ?? null,
    creature: 0,
    sorcier: frappeSorcier,
  }]);
  declencherButins(duel, cote, [{ id: attaquant.id, sorcier: contactButin }]);
  declencherTributs(duel, cote, [{ id: attaquant.id, sorcier: frappeSorcier, direct: true, tributDeclare }]);

  rpgActionsEtat(duel);
  return { ok: true };
}

/** Un départ volontaire retire aussi un site encore protégé. */
/** Remplacement volontaire d'un monument par un autre du même emplacement. */
export function rpgRemplacerSite(duel, cote, entiteId) {
  const camp = duel?.[cote];
  const site = camp?.creatures.find((entite) => entite.id === entiteId && estSite(entite));
  if (!site || duel?.moba || duel.tour !== cote || !['principale', 'principale2'].includes(duel.phase)
    || duel.fin?.gagnant || duel.fin?.nul || duel.fenetreReponse || duel.finDeTour
    || duel.combatDeclare || duel.arriveeEnAttente || duel.effetCreatureEnAttente
    || duel.destructionsEnAttente?.length || duel.siteEnAttente) {
    return { ok: false, raison: 'remplacement-invalide' };
  }
  journaliserDestruction(duel, site, []);
  sacrifierSite(duel, cote, site.id);
  rafraichirAuras(duel);
  rpgActionsEtat(duel);
  return { ok: true, carteId: site.carteId };
}

function sacrifierSite(duel, cote, entiteId) {
  const camp = duel[cote];
  const site = camp?.creatures.find((entite) => entite.id === entiteId && estSite(entite));
  if (!site) return;
  camp.creatures = camp.creatures.filter((entite) => entite.id !== entiteId);
  if (duel.moba) mobaRetirer(duel.moba, cote, entiteId);
  camp.cimetiere.push(site.carteId);
  duel.log.push(`${site.name} est sacrifié et rejoint le cimetière.`);
}

/**
 * Don de Bimini : la cible est entièrement soignée après avoir grandi, puis
 * conserve définitivement les deux protections promises par la Source.
 */
export function rpgResoudreSiteCible(duel, cote, cibleId) {
  const attente = duel?.siteEnAttente;
  if (!attente || attente.cote !== cote || attente.recompense !== 'bimini') {
    return { ok: false, raison: 'attente' };
  }
  const cible = duel[cote]?.creatures.find((entite) => entite.id === cibleId);
  if (!cible || estSite(cible)) return { ok: false, raison: 'cible' };
  const pvAvant = Math.max(0, Number(cible.pv) || 0);
  const pvMaxAvant = Math.max(1, Number(cible.pvMax) || Number(cible.def) || 1);
  cible.atk = Math.max(0, (Number(cible.atk) || 0) + 3);
  cible.pvMax = pvMaxAvant + 3;
  cible.pv = plafondSoinCreature(cible, cible.pvMax);
  cible.def = cible.pv;
  cible.bouclier = 1;
  cible.bouclierDefenseAjoute = false;
  cible.bouclierEpuise = false;
  cible.tenaciteDisponible = true;
  journaliserSoin(duel, cote, Math.max(0, cible.pv - pvAvant), cible.id);
  duel.siteEnAttente = null;
  duel.log.push(`La Source de Bimini soigne entièrement ${cible.name} : elle gagne définitivement +3/+3 et Tenacité, ainsi qu’un bouclier à usage unique.`);
  // La Source reste éveillée après avoir accordé son don.
  // MOBA suspend les Heures restantes et la suite du début de tour jusqu'au
  // choix. Le duel classique conserve son déroulement historique.
  if (duel.moba && duel.mobaDebutTourEnAttente) continuerDebutTourMoba(duel);
  return { ok: true, cibleId: cible.id };
}

/** Une autre résolution prioritaire peut retirer la Source ou sa dernière
 * cible avant le choix. Ne laisse jamais un début de tour bloqué. */
export function rpgDissiperSiteSansCibleMoba(duel) {
  const attente = duel?.siteEnAttente;
  if (!duel?.moba || !attente || duel.moba.winner || duel.destructionsEnAttente?.length
    || duel.mobaRechercheEnAttente || duel.defausseEnAttente) return false;
  const camp = duel[attente.cote];
  const source = camp.creatures.find((entite) => entite.id === attente.entiteId);
  if (source && camp.creatures.some((entite) => !estSite(entite) && mobaVoiesCombat(duel.moba, entite.mobaLane).length > 0)) return false;
  duel.siteEnAttente = null;
  if (source) {
    duel.log.push('La Source de Bimini est atteinte, mais aucune créature ne peut boire son eau.');
  } else duel.log.push('La Source de Bimini a quitté la voie avant sa résolution.');
  if (duel.mobaDebutTourEnAttente) continuerDebutTourMoba(duel);
  return true;
}

/** Résout l'étape finale d'un Site lorsque sa dernière Heure est retirée. */
function resoudreSite(duel, cote, entite, carte) {
  const recompense = carte.site?.recompense;
  // Tous les sites légendaires restent en jeu après leur dernière Heure.
  entite.siteEveille = true;
  entite.indestructible = false;
  const pvSite = carte.site?.pv ?? 10;
  const blessuresFaille = entite.faillePvInitialises ? Math.max(0, (entite.pvMax ?? pvSite) - entite.pv) : 0;
  entite.pvMax = pvSite; entite.pv = entite.def = Math.max(0, pvSite - blessuresFaille);
  delete entite.faillePvInitialises;
  duel.log.push(`${carte.name} s’éveille avec ${entite.pv} PV.`);
  rafraichirAuras(duel);
  if (recompense === 'pioche') {
    const nombre = Math.max(0, Math.trunc(Number(carte.site?.pioche) || 0));
    let piochees = 0;
    for (let index = 0; index < nombre; index += 1) {
      if (rpgPiocher(duel, cote)) piochees += 1;
    }
    duel.log.push(`${carte.name} est découvert : ${cote === 'joueur' ? 'vous piochez' : 'le sorcier pioche'} ${piochees} carte${piochees > 1 ? 's' : ''}.`);
    return;
  }
  if (recompense === 'effets') {
    const options = duel.moba && entite.mobaLane ? {
      mobaLane: entite.mobaLane,
      resoudreSoinSorcier: ({ amount }) => {
        const events = soinsCreatureMoba.get(duel) ?? [];
        for (const laneId of mobaVoiesCombat(duel.moba, entite.mobaLane)) {
          const soin = mobaSoigner(duel.moba, cote, laneId, amount);
          if (soin.ok && soin.healing > 0) events.push({ side: cote, laneId, cardId: carte.id, ...soin });
        }
        soinsCreatureMoba.set(duel, events);
      },
      resoudreDegatsSorcier: ({ amount }) => {
        return mobaPerdreVieAdverse(duel, cote, entite.mobaLane, amount);
      },
    } : null;
    for (const effet of carte.site.effets ?? []) {
      if (duel.moba?.winner || !duel[cote].creatures.some((e) => e.id === entite.id)) break;
      if (effet.type === 'buff' && !(Number(effet.tours) > 0)) continue; // Aura permanente calculée séparément, bonus temporaires résolus ici.
      if (effet.type === 'debuff' && effet.cible === 'toutes-creatures') {
        const campAdverse = autre(cote);
        for (const cible of [...duel[campAdverse].creatures]) {
          if (estSite(cible) || (duel.moba && !mobaPartageVoie(duel.moba, entite.mobaLane, cible.mobaLane))) continue;
          appliquer(duel, cote, { ...effet, cible: 'creature' }, cible.id, entite.id,
            cardColors(carte), 'capacite', carte.id, campAdverse, options);
        }
        continue;
      }
      appliquer(duel, cote, effet, null, entite.id, cardColors(carte), 'capacite', carte.id, null, options);
    }
    return;
  }
  if (recompense !== 'bimini') return;
  const cibles = duel[cote].creatures.filter((candidate) => !estSite(candidate) && (!duel.moba || mobaVoiesCombat(duel.moba, candidate.mobaLane).length > 0));
  if (!cibles.length) {
    duel.log.push('La Source de Bimini est atteinte, mais aucune créature ne peut boire son eau.');
    return;
  }
  duel.siteEnAttente = { cote, entiteId: entite.id, carteId: carte.id, recompense: 'bimini' };
  if (cote === 'sorcier' && !duel.moba && !duel.pvp) {
    const cible = [...cibles].sort((a, b) =>
      ((b.atk ?? 0) + (b.pv ?? 0)) - ((a.atk ?? 0) + (a.pv ?? 0)))[0];
    rpgResoudreSiteCible(duel, cote, cible.id);
  } else {
    // En MOBA les deux camps passent par l'adaptateur : le plateau peut
    // déléguer le choix du sorcier à sa politique d'IA, comme pour le joueur.
    duel.log.push('La Source de Bimini est atteinte : choisissez une créature alliée à restaurer et consacrer.');
  }
}

/**
 * Les Heures tombent au début du tour du contrôleur ; un Site s’éveille
 * et conserve son effet continu en jeu.
 */
function resoudreHeures(duel, ids = [...duel[duel.tour].creatures]) {
  const camp = duel[duel.tour];
  for (const [index, presence] of ids.entries()) {
    const entite = typeof presence === 'string' ? camp.creatures.find((candidate) => candidate.id === presence) : presence;
    if (!entite) continue;
    // Une sonnerie précédente peut avoir conquis la voie et exilé ses voisins.
    if (duel.moba && (duel.moba.winner || !camp.creatures.some((e) => e.id === entite.id))) continue;
    if (!entite.heures) continue;
    // Le Guetteur n’a plus d’Heures, y compris dans une partie sauvegardée.
    if (entite.carteId === 'guetteur-du-beffroi') {
      entite.heures = null;
      continue;
    }
    entite.heures.restants -= 1;
    journaliserEtapeSite(duel, duel.tour, entite, ficheCapacitesEntite(entite), Math.max(0, entite.heures.restants));
    if (entite.heures.restants > 0) {
      duel.log.push(`${entite.name} : ${entite.heures.restants} heure${entite.heures.restants > 1 ? 's' : ''} à compter.`);
      continue;
    }
    const carte = ficheCapacitesEntite(entite);
    const effetFinal = entite.heures.effet;
    entite.heures = null;
    if (carte?.kind === 'site') {
      duel.log.push(`${entite.name} : la dernière Heure est retirée.`);
      resoudreSite(duel, duel.tour, entite, carte);
      if (duel.moba && duel.siteEnAttente) {
        duel.mobaDebutTourEnAttente = { cote: duel.tour, heuresRestantes: ids.slice(index + 1).map((presence) => typeof presence === 'string' ? presence : presence.id) };
        return;
      }
      continue;
    }
    duel.log.push(`Le beffroi sonne : ${entite.name} a fini de compter.`);
    const effets = Array.isArray(effetFinal) ? effetFinal : (effetFinal ? [effetFinal] : []);
    for (const effet of effets) {
      if (duel.moba?.winner) return;
      const optionsMoba = duel.moba && entite.mobaLane
        ? { resoudreDegatsSorcier: ({ amount }) => mobaPerdreVieAdverse(duel, duel.tour, entite.mobaLane, amount) }
        : null;
      appliquer(duel, duel.tour, effet, null, entite.id, cardColors(carte), 'capacite', entite.carteId, null, optionsMoba);
    }
  }
}

/**
 * Fait avancer d’un tour les cartes promises à revenir et les remet en jeu.
 * Deux origines : la capacité de mort « retour-apres-tours » (l'Anqa) et la
 * **Tenacité**, dont la carte revient avec `tenacite: true` — un point de
 * défense et plus aucune renaissance pour la partie. Une carte qui n'est plus
 * au cimetière (relevée entre-temps par le Khopesh, par exemple) ne revient
 * pas : le retour se dissipe sans doublon.
 *
 * Ce retour est une **arrivée en jeu** : `appliquerArriveeDeRetour` rejoue
 * l'effet d'arrivée de la carte, avec choix si nécessaire. C'est la règle de
 * Tenacité voulue pour le Maître du marteau (ses 3 dégâts retentissent) comme
 * pour toutes les créatures tenaces.
 */
function resoudreRetoursProgrammes(duel, retours) {
  while (retours.length) {
    if (rpgVainqueur(duel)) return;
    const { cote, retour } = retours.shift();
    const camp = duel[cote];
    // Les retours MOBA restent liés à la voie de leur présence d'origine.
    const voie = duel.moba ? mobaVoie(duel.moba, retour.mobaLane) : null;
    if (duel.moba && (!voie || !mobaVoieJouable(duel.moba, cote, voie.id))) {
      duel.log.push(`${duelCardById(retour.carteId)?.name ?? 'La créature'} ne peut pas revenir : sa voie est fermée ou inconnue.`);
      continue;
    }
    const toursRestants = Math.max(0, Math.floor(Number(retour.toursRestants) || 0) - 1);
    if (toursRestants > 0) {
      camp.retoursProgrammes.push({ ...retour, toursRestants });
      continue;
    }

    const carte = duelCardById(retour.carteId);
    const indexCimetiere = camp.cimetiere.lastIndexOf(retour.carteId);
    if (!carte || indexCimetiere < 0) continue;
    // Réconcilier les morts survenues pendant la transition avant de
    // chercher une place dans la voie d'origine, jamais dans une autre.
    if (voie) {
      const vivantes = new Set(camp.creatures.map((entite) => entite.id));
      for (const id of [...voie.slots[cote]]) {
        if (id !== null && !vivantes.has(id)) mobaRetirer(duel.moba, cote, id);
      }
    }
    const slotVoie = voie ? voie.slots[cote].indexOf(null) : null;
    // Sans place dans cette voie, le retour attend ; le mode classique garde
    // sa règle habituelle de champ plein.
    if (!placesLibresChamp(duel, cote) || (voie && slotVoie < 0)
      || (lignesActives(duel) && !duel.moba && !emplacementRenfort(duel, cote, null, carte))) {
      camp.retoursProgrammes.push({ ...retour, toursRestants: 1 });
      duel.log.push(`Le champ est plein : ${carte.name} attend une place libre pour revenir.`);
      continue;
    }
    retirerCarteCimetiere(camp, indexCimetiere);
    const entite = creerEntiteCreature(carte, duel);
    if (retour.tenacite) {
      // Renaissance de Tenacité : un point de défense, et plus aucune
      // Tenacité — la carte a dépensé sa seule renaissance de la partie.
      // Le plafond de vie reste la défense imprimée : un soin peut rendre à
      // la créature sa vie (et donc sa défense), sans lui rendre Tenacité.
      entite.tenaciteDisponible = false;
      entite.pv = 1;
      entite.def = 1;
      // La renaissance est une **vraie arrivée en jeu** : l'effet d'arrivée
      // de la carte se déclenche de nouveau (voir `appliquerArriveeDeRetour`
      // juste après). Le Maître du marteau revenu de Tenacité refrappe donc.
      duel.log.push(carte.arrivee
        ? `Tenacité : ${carte.name} revient en jeu avec 1 point de défense, et son effet d’arrivée retentit.`
        : `Tenacité : ${carte.name} revient en jeu avec 1 point de défense.`);
    } else {
      duel.log.push(`${carte.name} renaît et revient en jeu.`);
    }
    if (voie) entite.mobaLane = voie.id;
    if (demanderPlacementRetour(duel, cote, entite, { type: retour.tenacite ? 'tenacite' : 'retour',
      origineZone: 'cimetiere', cimetiere: true, programme: true, tenacite: Boolean(retour.tenacite),
      ...(voie ? { voies: [voie.id] } : {}) })) return;
    camp.creatures.push(entite);
    const offsetVoie = voie ? { left: 0, center: 2, right: 3 }[voie.id] : null;
    placerDansEmplacement(duel, cote, entite, voie ? offsetVoie + slotVoie : null);
    if (voie) mobaPlacer(duel.moba, cote, voie.id, slotVoie, entite.id);
    noterSortieCimetiere(duel, cote, carte.id, 'jeu', entite.id);
    if (retour.tenacite) {
      journaliserArriveeCreature(duel, cote, entite, 'tenacite');
      // Signal visuel sérialisable : seul le retour effectivement placé en jeu
      // déclenche la renaissance, jamais la mort ni une réanimation ordinaire.
      journaliserAnimationCombat(duel, { type: 'retour-tenacite', cote, entiteId: entite.id });
    }
    // Tenacité, Khopesh, Anqa : revenir en jeu rejoue l'arrivée de la carte.
    const attente = preparerArriveeDeRetour(duel, cote, carte, entite);
    if (!attente) appliquerArriveeDeRetour(duel, cote, carte, entite);
    if (attente || duel.effetCreatureEnAttente || duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente) {
      duel.transitionRetours.declenche = carte.retourDeclenche ? { cote, carteId: carte.id } : null;
      return;
    }
    // Une seconde conquête termine la partie immédiatement, avant les
    // autres retours ou effets de début de tour.
    if (rpgVainqueur(duel)) return;
    appliquerDeclencheRetour(duel, cote, carte);
    rpgDissiperDestructionsSansCible(duel);
    if (duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
  }
  rafraichirAuras(duel);
}

function appliquerDeclencheRetour(duel, cote, carte) {
  if (carte.retourDeclenche) {
    const adversaire = autre(cote);
    for (const cible of [...duel[adversaire].creatures]) {
      if (!rpgEstProtegee(cible, cardColors(carte)) && !paradeZoneBloque(duel, cible, 'capacite', adversaire, cote))
        rpgBlesserCreature(duel, adversaire, cible.id, carte.retourDeclenche.degats ?? 1, cardColors(carte), null, 'capacite', carte.id, null, cote);
    }
    for (const allie of duel[cote].creatures) {
      if (allie.pv <= 0) continue;
      const soin = Math.max(0, Number(carte.retourDeclenche.soin) || 0);
      const plafond = Math.max(0, Number(allie.pvMax ?? allie.def) || 0);
      const pvAvant = allie.pv;
      // Brûlée, elle ne peut pas être soignée : la flamme boit tout soin.
      if (!allie.brulure) allie.pv = Math.min(plafondSoinCreature(allie, plafond), allie.pv + soin);
      allie.def = Math.min(plafond, Math.max(Number(allie.def) || 0, allie.pv));
      if (allie.pv > pvAvant) journaliserSoin(duel, cote, allie.pv - pvAvant, allie.id);
      synchroniserFurieEntite(duel, allie);
    }
    duel.log.push(`${carte.name} renaît : 1 dégât à chaque créature adverse et 1 soin à chaque créature alliée.`);
  }
}

/** Note la phase en cours (l'interface la lit pour son rail de phases). */
export function rpgDefinirPhase(duel, phase) {
  if (!RPG_PHASES.includes(phase)) return false;
  duel.phase = phase;
  return true;
}

/** Le joueur actif quitte son tour : on entre en phase de FIN DE TOUR. L'autre
 *  camp a alors la main pour jouer un sort de réponse (`rpgLancerMagie`). Rien
 *  n'est encore effacé — un Rempart de dunes « jusqu'à la fin du tour » protège
 *  donc toujours pendant cette fenêtre. `rpgFinDeTour` ferme ensuite le tour. */
export function rpgOuvrirFinDeTour(duel) {
  if (duel?.renfortChoixEnAttente) return { ok: false, raison: 'renfort-en-attente' };
  if (duel.siteEnAttente || duel.effetCreatureEnAttente) return null;
  if (duel.finDeTour) return duel.finDeTour;
  duel.phase = 'fin';
  duel.finDeTour = { cote: duel.tour };
  duel.fenetreReponse = true;
  duel.log.push(`Fin du tour du ${duel.tour === 'joueur' ? 'joueur' : 'sorcier'}.`);
  return duel.finDeTour;
}

/** Le camp a-t-il en main un sort de réponse qu'il peut jouer maintenant ?
 *  (Un contre n'a rien à contrer en fin de tour : il ne compte pas — et un
 *  sort sans cible valide non plus.) */
export function rpgPeutRepondre(duel, cote) {
  return rpgEffetsReponseDisponibles(duel, cote).length > 0 || duel[cote].main.some((id) => {
    if (sortTransfere(id) || equipementRetire(id)) return false;
    const carte = magieById(id) ?? duelCardById(id);
    // Les créatures avec Invocation spéciale ne sont jamais des réponses.
    if (carte?.kind === 'creature' || carte?.kind === 'hero') return false;
    const prixMoba = Boolean(duel.moba && (carte?.prixPv ?? 0) > 0);
    const prixPayable = !prixMoba || duel.moba.lanes.some((lane) => lane.active && lane.hp[cote] > carte.prixPv);
    return Boolean(carte?.instant
      && prixPayable
      && rpgContreJouable(duel, cote, carte)
      && rpgSortACibleValide(duel, cote, carte)
      && rpgPeutPayer(duel[cote], carte, { ignorerPrixPv: prixMoba }));
  });
}

/** Un sort de réponse de l'IA (fin de tour du joueur, blocage d'une attaque du
 *  joueur) : au plus une carte, la plus utile selon son profil. */
export function rpgSorcierMagieRapide(duel, rng = Math.random, combat = null) {
  const tactique = choisirReponseCombatIA(duel, 'sorcier');
  if (tactique !== undefined) {
    if (!tactique) return null;
    if (tactique.type === 'reponse') return rpgActiverEffetReponse(duel, 'sorcier', tactique.entiteId, { cibleId: tactique.cibleId });
    const res = rpgLancerMagie(duel, 'sorcier', tactique.carteId, tactique.cibleId, tactique.cibleAllieeId);
    return res.ok ? { ...res, carteId: tactique.carteId, cibleId: tactique.cibleId ?? null, cibleAllieeId: tactique.cibleAllieeId ?? null } : null;
  }

  const sourceReponse = rpgEffetsReponseDisponibles(duel, 'sorcier')
    .find(e => ficheCapacitesEntite(e)?.activation?.reponseAttaque);
  if (sourceReponse) {
    const cibleId = rpgChoisirCibleReponseAttaque(duel, 'sorcier', sourceReponse.id);
    if (cibleId) return rpgActiverEffetReponse(duel, 'sorcier', sourceReponse.id, { cibleId });
  }
  const coup = choisirCarteIA(duel, 'sorcier', { ia: duel.sorcier.ia, rng, seulementInstants: true, combat });
  if (!coup) return null;
  const res = rpgLancerMagie(duel, 'sorcier', coup.carteId, coup.cibleId);
  // La cible repart avec le résultat : la page en a besoin pour dire, au-dessus
  // des piles du sorcier, ce que le sort vient de frapper.
  return res.ok
    ? { ...res, carteId: coup.carteId, cibleId: coup.cibleId ?? null, cibleAllieeId: coup.cibleAllieeId ?? null }
    : null;
}

/** Détruit les créatures éphémères (`detruireFinDuTour`) : elles ne
 *  survivent jamais au tour qui les a vues naître (serpents du Bâton). */
function detruireEphemeres(duel) {
  // Une mort peut invoquer à son tour un renfort temporaire : terminer aussi
  // celui-ci à cette même fin de tour, quel que soit son contrôleur en MOBA.
  while (!duel.moba?.winner) {
    let trouve = false;
    for (const cote of ['joueur', 'sorcier']) {
      const entite = duel[cote].creatures.find(e => e.detruireFinDuTour && !estSite(e)
        && (!duel.moba || cote === duel.tour || e.detruireFinDuTourActuel));
      if (!entite) continue;
      trouve = true;
      duel.log.push(`${entite.name} est détruit : la fin du tour le reprend.`);
      if (duel.moba) mobaRetirer(duel.moba, cote, entite.id);
      enterrer(duel, cote, entite);
      if (duel.moba?.winner || duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente
        || duel.arriveeEnAttente || duel.destructionsEnAttente?.length || duel.effetCreatureEnAttente) return;
    }
    if (!trouve) break;
  }
}

/** La braise de la Braise ne s'éteint pas : 1 PV au début de chaque tour du
 *  contrôleur, jusqu'à la mort. Aucun décompte, aucun antidote — et aucun soin
 *  ne remonte ces PV-là tant que la créature brûle. */
function resoudreBrulures(duel, cote) {
  for (const entite of [...duel[cote].creatures]) {
    if (duel.moba?.winner) break;
    if (!duel[cote].creatures.includes(entite)) continue;
    if (!entite.brulure || entite.pv <= 0) continue;
    duel.log.push(`Brûlure : ${entite.name} perd 1 PV.`);
    // Perte différée, comme le Poison : ni Esquive, ni bouclier, ni immunité
    // élémentaire ne l'arrêtent une fois la braise prise.
    const blessure = rpgBlesserCreature(duel, cote, entite.id, 1, null, null, 'brulure', entite.carteId, null, entite.brulureSourceCote ?? null);
    if (blessure.recus > 0) journaliserAnimationCombat(duel, {
      type: 'affliction-tic', affliction: 'brulure', cote, entiteId: entite.id, montant: blessure.recus,
    });
  }
}

/** Régénération : un soin personnel, une fois au début du tour de son camp.
 * Les afflictions sont résolues avant : aucun sauvetage d'une blessure mortelle.
 * Même plafond que les autres soins : ni armure réparée, ni PV maximum augmentés.
 * La Brûlure interdit le soin, le Silence retire la capacité imprimée. */
function resoudreRegenerations(duel, cote) {
  for (const entite of duel[cote].creatures) {
    if (duel.moba?.winner || duel.fin?.gagnant || duel.fin?.nul) break;
    if (!(entite.pv > 0) || entite.brulure || estSite(entite)) continue;
    const montant = Math.max(0, Number(ficheCapacitesEntite(entite)?.regeneration) || 0);
    if (!montant) continue;
    const avant = entite.pv;
    const plafond = plafondSoinCreature(entite);
    if (!(avant < plafond)) continue;
    entite.pv = Math.min(plafond, avant + montant);
    entite.def = Math.max(entite.def, entite.pv);
    journaliserSoin(duel, cote, entite.pv - avant, entite.id);
    synchroniserFurieEntite(duel, entite);
    duel.log.push(`Régénération : ${entite.name} récupère ${entite.pv - avant} PV.`);
  }
}

/** Le Poison frappe au début des deux prochains tours du propriétaire de la
 *  victime. Il est attaché à l'entité : renvoi, exil et mort l'effacent ; une
 *  nouvelle créature du même nom n'hérite jamais de l'ancienne morsure. La
 *  source inoculatrice est gardée pour créditer Nature sauvage si le tic tue. */
function resoudrePoisons(duel, cote) {
  for (const entite of [...duel[cote].creatures]) {
    // A death trigger can win a MOBA match or remove another poisoned entity.
    // Neither a finished match nor a departed creature should consume a dose.
    if (duel.moba?.winner) break;
    if (!duel[cote].creatures.includes(entite)) continue;
    const poison = entite.poison;
    if (!(poison?.toursRestants > 0)) continue;
    poison.toursRestants -= 1;
    if (poison.toursRestants === 0) entite.poison = null;
    duel.log.push(`Poison : ${entite.name} perd ${poison.degats} PV.`);
    // Perte différée de PV, pas une nouvelle attaque : ni Esquive ni bouclier
    // ni immunité élémentaire ne l'arrêtent une fois la piqûre reçue.
    const sourceCreature = poison.sourceCreatureId && poison.sourceCote
      ? { id: poison.sourceCreatureId, cote: poison.sourceCote } : null;
    const blessure = rpgBlesserCreature(duel, cote, entite.id, poison.degats, null, null, 'poison',
      poison.sourceCarteId, sourceCreature, poison.sourceCote ?? null);
    if (blessure.recus > 0) journaliserAnimationCombat(duel, {
      type: 'affliction-tic', affliction: 'poison', cote, entiteId: entite.id, montant: blessure.recus,
    });
  }
}

/** Dégradation n'inflige pas de dégâts : elle réduit définitivement ATQ,
 * DEF et PV (actuels et maximums). Seule la dose expire après deux débuts de
 * tour. Elle ne peut pas tuer : DEF et PV restent à 1 minimum (ATQ à 0).
 * Ni armure, ni bouclier, ni Esquive ne bloquent un malus déjà inoculé. */
function resoudreDegradations(duel, cote) {
  for (const entite of [...duel[cote].creatures]) {
    if (duel.moba?.winner) break;
    if (!duel[cote].creatures.includes(entite) || !(entite.pv > 0) || estSite(entite)) continue;
    const degradation = entite.degradation;
    if (!(degradation?.toursRestants > 0)) continue;
    if (--degradation.toursRestants === 0) entite.degradation = null;
    const atkAvant = entite.atk, pvMaxAvant = entite.pvMax ?? entite.def;
    const defAvant = entite.def, pvAvant = entite.pv;
    entite.atk = Math.max(0, entite.atk - 1);
    entite.pvMax = Math.max(1, pvMaxAvant - 1);
    entite.def = Math.max(1, entite.def - 1);
    entite.pv = Math.max(1, entite.pv - 1);
    const malus = (entite.degradationMalus ??= { atk: 0, def: 0 });
    malus.atk += entite.atk - atkAvant;
    malus.def += entite.pvMax - pvMaxAvant;
    duel.log.push(`Dégradation : ${entite.name} s’affaiblit, sans descendre sous 1 PV ni 1 de défense.`);
    if (entite.atk !== atkAvant || entite.pvMax !== pvMaxAvant || entite.def !== defAvant || entite.pv !== pvAvant) {
      journaliserEffetNefaste(duel, cote, entite);
    }
    rafraichirAuras(duel);
    rpgActionsEtat(duel);
  }
}

/** Fin du tour : le tour qui se ferme efface les renforts « jusqu'à la fin du
 *  tour », puis l'autre camp commence — DÉBUT DE TOUR : revenu de sable,
 *  pioche 1, ses créatures deviennent prêtes (le mal d'invocation tombe) et les
 *  échos différés (Nuage de cendres) dont il est le lanceur retombent sur la
 *  table d'en face. Le tour s'ouvre ensuite en phase principale. */
export function rpgFinDeTour(duel) {
  if (duel?.renfortChoixEnAttente) return duel;
  if (duel.transitionRetours) return duel;
  // Une cible annoncée doit pouvoir recevoir sa réponse avant de changer de tour.
  if (duel.effetCreatureEnAttente) return duel;
  // Bimini attend que son contrôleur désigne la créature consacrée.
  if (duel.siteEnAttente) return duel;
  // Une destruction ciblée attend son clic : le tour ne se ferme pas avant
  // elle, sinon le Ghul frapperait pendant le tour suivant — ou pas du tout.
  // Une attente sans cible légale se dissipe d'abord : elle ne bloque rien.
  rpgDissiperDestructionsSansCible(duel);
  if (duel.destructionsEnAttente?.length) return duel;
  // Une attaque interrompue qu'on n'a pas reprise ne conserve pas son
  // déclenchement de Bannière pour le prochain tour.
  for (const entite of duel[duel.tour].creatures) {
    delete entite.repriseAttaqueIndividuelle;
    delete entite.repriseInfiltrationAnnoncee;
  }
  // Effets de fin de tour des créatures du joueur actif (ex. dégâts autour).
  for (const entite of [...duel[duel.tour].creatures]) {
    const finTour = cardById(entite.carteId)?.finTour;
    if (finTour?.type !== 'degats-autour' || entite.pv <= 0) continue;
    const posSource = positionDe(entite, duel.tour);
    if (!posSource) continue;
    const amount = finTour.amount ?? 2;
    let touches = 0;
    for (const camp of ['joueur', 'sorcier']) {
      for (const autre of duel[camp].creatures) {
        if (autre.id === entite.id || estSite(autre) || autre.pv <= 0) continue;
        const posAutre = positionDe(autre, camp);
        if (!posAutre || Math.max(Math.abs(posSource.rangee - posAutre.rangee), Math.abs(posSource.colonne - posAutre.colonne)) !== 1) continue;
        const blessure = appliquerDegatsDirectsAvecArmure(autre, amount);
        declencherBonusBlessureReelle(duel, autre, blessure.degatsReels);
        touches += 1;
      }
    }
    if (touches > 0) {
      duel.log.push(`${entite.name} inflige ${amount} dégâts autour de lui (${touches} créature${touches > 1 ? 's' : ''} touchée${touches > 1 ? 's' : ''}).`);
    }
  }
  duel.phase = 'fin';
  duel.finDeTour = null;
  while (duel.defausseEnAttente?.restant > 0 && duel[duel.defausseEnAttente.cote]?.main.length) {
    rpgDefausserCarte(duel, duel.defausseEnAttente.cote);
  }
  duel.defausseEnAttente = null;
  duel.fenetreReponse = false;
  duel.annonce = null;
  // Une arrivée qui attendait sa victime meurt avec le tour : la page interdit
  // de terminer tant qu'une désignation est ouverte, mais le moteur ne laisse
  // jamais traîner l'attente d'un tour sur l'autre.
  duel.arriveeEnAttente = null;
  // Les sceaux des arrivées (Lettre de marque, Pilote de la Carreira)
  // expirent avec le tour qui les a vus naître : les poses suivantes
  // n'accostent plus.
  duel[duel.tour].abordageDesArrivees = false;
  duel[duel.tour].prochaineArriveeAbordage = false;
  duel[duel.tour].prochaineArriveeAbordageSeuilPlein = false;
  // La faveur du Kraken non utilisée s'éteint avec le tour.
  duel.magieGratuite = null;
  duel.transitionRetours = { etape: 'ephemeres' };
  reprendreTransitionRetours(duel);
  return duel;
}

function fauchageImprimeOuEquipe(duel, entite) {
  const carte = ficheCapacitesEntite(entite);
  const forme = rpgFormeEvolution(carte, entite) ?? carte ?? {};
  const arme = armeCarteDe(entite);
  const bonusArme = arme ? bonusArmeDuMode(duel, arme) ?? arme.bonus ?? {} : {};
  const fauchageArmeSort = (entite.armes ?? []).some((id) => {
    const portee = ancienneArmeAttachee(id);
    return portee?.effet?.type === 'arme' && Boolean(portee.donne?.fauchage || portee.effet.fauchage);
  });
  return Boolean((!entite.silence && forme.fauchage) || arme?.donne?.fauchage || bonusArme.fauchage || fauchageArmeSort);
}

function terminerFinDeTour(duel) {
  annulerBonusTemporaires(duel, duel.tour); // le bonus meurt avec le tour qui l’a vu jouer
  annulerInfiltrations(duel); // l’Infiltration aussi : redevenues bloquables
  // Le gel (la Poigne de givre, le Verglas) compte les tours du contrôleur de
  // la créature figée : la fin de chacun de SES tours en décoche un. Les
  // interdits de combat (le venin de la Vipère, la lune de Bakunawa) suivent
  // la même horloge.
  for (const entite of [...duel[duel.tour].creatures, ...prisonnieresMoba(duel, duel.tour)]) {
    if (entite.fauchageTemporaire) {
      delete entite.fauchageTemporaire;
      entite.fauchage = fauchageImprimeOuEquipe(duel, entite);
      if (!entite.fauchage) duel.log.push(`${entite.name} perd Fauchage.`);
    }
    if (entite.defenseurSuspendu) {
      delete entite.defenseurSuspendu;
      duel.log.push(`${entite.name} retrouve Défenseur.`);
    }
    if (entite.etourdissementToursRestants > 0) {
      entite.etourdissementToursRestants -= 1;
      if (entite.etourdissementToursRestants <= 0) duel.log.push(`${entite.name} n’est plus étourdie.`);
    }
    if (entite.gelToursRestants > 0) {
      entite.gelToursRestants -= 1;
      if (entite.gelToursRestants <= 0) duel.log.push(`${entite.name} n’est plus gelée.`);
    }
    if (entite.empecheAttaqueToursRestants > 0) {
      entite.empecheAttaqueToursRestants -= 1;
      if (entite.empecheAttaqueToursRestants <= 0) duel.log.push(`${entite.name} peut de nouveau attaquer.`);
    }
    if (entite.empecheBlocageToursRestants > 0) {
      entite.empecheBlocageToursRestants -= 1;
      if (entite.empecheBlocageToursRestants <= 0) duel.log.push(`${entite.name} peut de nouveau bloquer.`);
    }
    // Le venin de la Vipère : la morsure s'efface avec l'interdit d'attaquer,
    // à la fin du tour de la victime. La créature retrouve son attaque.
    if (entite.venin?.toursRestants > 0) {
      entite.venin.toursRestants -= 1;
      if (entite.venin.toursRestants <= 0) {
        const venin = entite.venin;
        entite.atk = Math.max(0, entite.atk - (venin.atk ?? 0));
        entite.pvMax = Math.max(0, (entite.pvMax ?? 0) - (venin.def ?? 0));
        entite.pv = Math.max(0, entite.pv - (venin.pvDelta ?? venin.def ?? 0));
        if (Object.hasOwn(venin, 'defDelta')) {
          const variationDefense = venin.defDelta;
          entite.def = variationDefense < 0
            ? Math.min(Math.max(0, entite.pv), Math.max(0, entite.def - variationDefense))
            : Math.min(entite.def, Math.max(0, entite.pv));
        }
        duel.log.push(`Le venin s’évapore : ${entite.name} retrouve son attaque.`);
        entite.venin = null;
      }
    }
  }
  // Le Grand Voile blanc et le blocage forcé « ce tour » (l’Embuscade)
  // meurent avec le tour en cours.
  duel.brouillardCombat = false;
  duel.brouillardCombatVoies = [];
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of [...duel[cote].creatures, ...prisonnieresMoba(duel, cote)]) {
      if (entite.blocageForce?.portee === 'tour') entite.blocageForce = null;
      if (duel.moba && !duel[cote].creatures.includes(entite)) entite.detruireFinDuTour = false;
    }
  }
  // Mode sans terrains : main plafonnée à six cartes en fin de tour. Ce qui
  // dépasse est défaussé ici — choisi par le joueur via l'interface quand il
  // a ouvert la défausse, défaussé d'office (lecture de l'IA) sinon, et
  // toujours pour le sorcier, qui n'a personne pour choisir à sa place.
  if (duel.modeMana === RPG_MODE_MANA_ESSAI) {
    rpgPreparerDefausseFinDeTour(duel, duel.tour);
    while (duel.defausseEnAttente?.cote === duel.tour && duel.defausseEnAttente.restant > 0
      && duel[duel.tour].main.length) {
      rpgDefausserCarte(duel, duel.tour);
    }
    if (duel.defausseEnAttente?.cote === duel.tour) duel.defausseEnAttente = null;
  }
  const file = duel.retoursExilFinTour ?? [];
  duel.retoursExilFinTour = [];
  duel.transitionRetours = { etape: 'exil', file };
  reprendreTransitionRetours(duel);
  return duel;
}

// L'état est sérialisable : sauvegardes et arbitre PvP reprennent la même
// file sans redécompter les tours ni rejouer les étapes déjà exécutées.
function reprendreTransitionRetours(duel) {
  traiterEffetsMortEnFile(duel);
  activerProchainRenfortChoisi(duel);
  const transition = duel.transitionRetours;
  if (!transition || duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente || duel.arriveeEnAttente || duel.effetCreatureEnAttente
    || duel.boualemEnAttente || duel.siteEnAttente) return;
  rpgDissiperDestructionsSansCible(duel);
  if (duel.destructionsEnAttente?.length) return;
  if (rpgVainqueur(duel)) { duel.transitionRetours = null; return; }
  if (transition.etape === 'ephemeres') {
    detruireEphemeres(duel);
    if (duel.moba?.winner || duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente || duel.arriveeEnAttente
      || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
    terminerFinDeTour(duel);
  } else if (transition.etape === 'exil') {
    resoudreExilsFinTour(duel, transition.file);
    if (duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente || duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
    if (rpgVainqueur(duel)) { duel.transitionRetours = null; return; }
    commencerNouveauTour(duel);
  } else if (transition.etape === 'equipements') {
    // Chaque entrée est retirée AVANT sa résolution : une sauvegarde ou un
    // choix de Renfort ne peut pas rejouer une blessure / une attaque.
    while (transition.file.length) {
      resoudreEquipementDebutTour(duel, transition.file.shift());
      traiterEffetsMortEnFile(duel);
      activerProchainRenfortChoisi(duel);
      rpgDissiperDestructionsSansCible(duel);
      if (rpgVainqueur(duel)) { duel.transitionRetours = null; return; }
      if (duel.renfortChoixEnAttente || duel.arriveeEnAttente || duel.effetCreatureEnAttente
        || duel.destructionsEnAttente?.length || duel.boualemEnAttente || duel.siteEnAttente) return;
    }
    duel.transitionRetours = null;
    ouvrirPhasePrincipale(duel);
  } else if (transition.etape === 'programmes') {
    if (transition.declenche) {
      const { cote, carteId } = transition.declenche;
      transition.declenche = null;
      appliquerDeclencheRetour(duel, cote, duelCardById(carteId));
      rpgDissiperDestructionsSansCible(duel);
      if (duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
    }
    resoudreRetoursProgrammes(duel, transition.file);
    if (duel.renfortChoixEnAttente || duel.mobaRechercheEnAttente || duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length || duel.boualemEnAttente) return;
    duel.transitionRetours = null;
    if (!rpgVainqueur(duel)) terminerTransitionRetours(duel);
  }
}

function commencerNouveauTour(duel) {
  // Les anciennes sauvegardes n'ont pas le compteur : le reconstituer à
  // partir des tours déjà joués, avant de changer de camp et de numéro.
  const toursPasses = rpgToursRevenuOr(duel, autre(duel.tour));
  duel.tour = autre(duel.tour);
  for (const cote of ['joueur', 'sorcier']) duel[cote].mortsCeTour = [];
  const campRevenu = duel[duel.tour];
  // Seuls les tours du contrôleur font avancer les recharges, y compris pour
  // un effet-réponse dépensé pendant le tour adverse.
  for (const entite of campRevenu.creatures) {
    rpgAvancerRechargeActivation(entite);
    rpgAvancerRechargeArme(entite);
  }
  campRevenu.toursRevenuOr = toursPasses + 1;
  crediterRevenuDebutTour(duel);
  crediterProductionSites(duel);
  duel.numeroTour = rpgNumeroTour(duel) + 1;
  duel.premierTour = false;
  for (const entite of [...duel[duel.tour].creatures, ...prisonnieresMoba(duel, duel.tour)]) {
    if (entite.fauchageAccordeProchainTour) {
      delete entite.fauchageAccordeProchainTour;
      entite.fauchageTemporaire = true;
      if (!entite.silence) entite.fauchage = true;
      duel.log.push(`${entite.name} gagne Fauchage pendant ce tour.`);
    }
    if (entite.volDeVieAccordeProchainTour) {
      delete entite.volDeVieAccordeProchainTour;
      entite.volDeVieTemporaire = (entite.volDeVieTemporaire ?? 0) + 1;
      recalculerVolDeVie(entite);
      (duel[duel.tour].bonusTemporaires ??= []).push({
        entiteId: entite.id, atk: 0, def: 0, pvDelta: 0, volDeVie: 1, tour: duel.tour,
      });
      duel.log.push(`${entite.name} gagne Vol de vie pendant ce tour.`);
    }
    if (entite.envolAccordeProchainTour) {
      delete entite.envolAccordeProchainTour;
      if (!entite.silence) {
        entite.envolTemporaire = (entite.envolTemporaire ?? 0) + 1;
        entite.envol = true;
        (duel[duel.tour].bonusTemporaires ??= []).push({
          entiteId: entite.id, atk: 0, def: 0, pvDelta: 0, envol: 1, tour: duel.tour,
        });
        duel.log.push(`${entite.name} gagne Envol pendant ce tour.`);
      }
    }
    const bonusDefProchainTour = Math.max(0, Number(entite.bonusDefAccordeProchainTour) || 0);
    if (bonusDefProchainTour) {
      delete entite.bonusDefAccordeProchainTour;
      if (!entite.silence) {
        entite.pvMax = (entite.pvMax ?? entite.def) + bonusDefProchainTour;
        entite.def = (Number(entite.def) || 0) + bonusDefProchainTour;
        entite.pv = (Number(entite.pv) || 0) + bonusDefProchainTour;
        (duel[duel.tour].bonusTemporaires ??= []).push({
          entiteId: entite.id, atk: 0, def: bonusDefProchainTour, pvDelta: bonusDefProchainTour, tour: duel.tour,
        });
        duel.log.push(`${entite.name} gagne +${bonusDefProchainTour} DEF pendant ce tour.`);
      }
    }
    if (!entite.defenseurSuspenduProchainTour) continue;
    delete entite.defenseurSuspenduProchainTour;
    entite.defenseurSuspendu = true;
    duel.log.push(`${entite.name} perd Défenseur jusqu’à la fin de ce tour.`);
  }
  for (const cote of ['joueur', 'sorcier']) {
    for (const entite of [...duel[cote].creatures, ...prisonnieresMoba(duel, cote)]) entite.interditePremierTour = false;
  }
  for (const cote of ['joueur', 'sorcier']) if (duel[cote].renfortsAscensionJoues) duel[cote].renfortsAscensionJoues = {};
  delete duel[duel.tour].etalRenouvele;
  delete duel[duel.tour].structureAmelioree;
  duel[duel.tour].invocationNormaleJouee = false;
  duel[duel.tour].invocationsNormalesLignes = [];
  if (duel.moba) {
    duel.moba.creaturesJouees = { joueur: false, sorcier: false };
    duel.moba.creaturesJoueesLignes = { joueur: [], sorcier: [] };
    duel.moba.embuscadesJouees = { joueur: false, sorcier: false };
    duel.moba.sortsJoues = { joueur: false, sorcier: false };
    duel.moba.armesJouees = { joueur: false, sorcier: false };
  }
  // Les créatures ne montent plus seules : leur niveau s'achète pendant le
  // tour de leur camp (`rpgEvoluerCreature`), 1 or pour le niveau 2 puis
  // 2 or pour le niveau 3. Rien ne s'avance ici.
  for (const entite of duel[duel.tour].creatures) {
    const croissance = ficheCapacitesEntite(entite)?.croissanceTour;
    if (!croissance) continue;
    const maximum = Math.max(0, Number(croissance.maximum) || 0);
    const actuel = Math.max(0, Number(entite.croissanceTourAtk) || 0);
    if (actuel >= maximum) continue;
    entite.atk += 1;
    entite.croissanceTourAtk = actuel + 1;
    duel.log.push(`${entite.name} gagne +1/+0 au début du tour (maximum +${maximum}/+0).`);
  }
  duel.phase = 'debut';
  // Nouveau tour, nouvelle phase d'attaque : le camp qui vient de jouer a
  // consommé la sienne, l'autre ouvre la sienne.
  duel.attaqueJouee = null;
  const camp = duel[duel.tour];
  // Efface aussi les anciennes réserves d'une partie sérialisée.
  const { usure = 0 } = regleDuDuel(duel);
  if (usure) {
    camp.pv -= usure;
    duel.log.push(`Sable brûlant : ${duel.tour === 'joueur' ? 'vous perdez' : 'le sorcier perd'} ${usure} PV.`);
  }
  camp.mana = manaVide();
  camp.manaChoixEnAttente = false;
  camp.terrainPose = false;         // un nouveau terrain peut être posé (mode classique)
  for (const terrain of camp.terrains) terrain.tapped = false; // on dégage
  // Avec l'étal, rien n'arrive gratuitement : ni pioche, ni fatigue.
  if (!etalActif(duel) && !rpgPiocher(duel, duel.tour) && duel.modeMana === RPG_MODE_MANA_ESSAI) {
    if (duel.moba) {
      // Le MOBA n'a pas de PV de sorcier uniques : un paquet vide ne cause
      // aucune fatigue. Les effets de pioche restent inchangés eux aussi.
      duel.log.push(`${duel.tour === 'joueur' ? 'Votre paquet est' : 'Le paquet adverse est'} vide : aucune carte piochée.`);
    } else {
      // Seule la pioche OBLIGATOIRE provoque la fatigue en mode classique.
      camp.fatigue += 1;
      camp.pv -= camp.fatigue;
      duel.log.push(`Fatigue : ${duel.tour === 'joueur' ? 'vous perdez' : 'le sorcier perd'} ${camp.fatigue} PV (paquet vide).`);
    }
  }
  for (const entite of camp.creatures) {
    entite.malInvocation = false;
    entite.activationUtiliseeCeTour = false;
    entite.aActiveEffetCeTour = false;
    entite.reponseEngagee = false;
    entite.contrePrepare = false;
    if (entite.defensePreparee) {
      if (entite.bouclierDefenseAjoute && entite.bouclier > 0) entite.bouclier = 0;
      entite.defensePreparee = false; entite.bouclierDefenseAjoute = false;
      recalculerEsquive(entite);
    }
    if (entite.bouclierTemporaire) {
      entite.bouclier = Math.max(0, (entite.bouclier ?? 0) - entite.bouclierTemporaire);
      entite.bouclierTemporaire = 0;
    }
    entite.ready = true;
    entite.attaquee = false;
    const soinEquipement = armesPortees(entite).reduce((acc, armeId) => acc + (Number(duelCardById(armeId)?.soinPorteurTour) || 0), 0);
    if (soinEquipement > 0 && entite.pv > 0 && entite.pv < entite.pvMax) {
      const avant = entite.pv;
      entite.pv = Math.min(entite.pvMax, entite.pv + soinEquipement);
      if (entite.pv > avant) duel.log.push(`Cape de soin : ${entite.name} récupère ${entite.pv - avant} PV.`);
    }
  }
  const file = [];
  for (const cote of ['joueur', 'sorcier']) {
    for (const retour of duel[cote].retoursProgrammes ?? []) file.push({ cote, retour });
    duel[cote].retoursProgrammes = [];
  }
  duel.transitionRetours = { etape: 'programmes', file, declenche: null };
  reprendreTransitionRetours(duel);
  return duel;
}

function terminerTransitionRetours(duel) {
  resoudrePoisons(duel, duel.tour); // deux débuts de tour de la victime
  resoudreDegradations(duel, duel.tour);
  resoudreBrulures(duel, duel.tour); // la braise brûle au début du tour du contrôleur
  if (duel.moba?.winner) return duel;
  resoudreRegenerations(duel, duel.tour);
  resoudreHeures(duel);             // les compteurs d'Heures du beffroi
  if (duel.moba?.winner || duel.mobaDebutTourEnAttente) return duel;
  return terminerDebutTour(duel);
}

/** Reprend exactement les Heures restantes après une désignation de Site. */
function continuerDebutTourMoba(duel) {
  const attente = duel.mobaDebutTourEnAttente;
  if (!attente || attente.cote !== duel.tour || duel.moba?.winner) return;
  duel.mobaDebutTourEnAttente = null;
  resoudreHeures(duel, attente.heuresRestantes);
  if (!duel.moba?.winner && !duel.mobaDebutTourEnAttente) terminerDebutTour(duel);
}

/** Les cases de l'arc sont absolues ; avancer chez l'ennemi ne retourne
 * pas le porteur. Sans position connue, aucun voisin n'est inventé. */
function ciblesCapeDeFeu(duel, cote, source) {
  const origine = positionDe(source, cote);
  if (!origine) return [];
  const devant = origine.rangee + (cote === 'joueur' ? -1 : 1);
  return duel[autre(cote)].creatures.filter((cible) => {
    const position = positionDe(cible, autre(cote));
    return !estSite(cible) && position?.rangee === devant
      && Math.abs(position.colonne - origine.colonne) <= 1;
  });
}

function resoudreEquipementDebutTour(duel, effet) {
  const cote = duel.tour, adv = autre(cote);
  if (effet.type === 'cape') {
    const source = duel[cote].creatures.find((e) => e.id === effet.sourceId);
    const carte = armeById(effet.carteId);
    if (!source || !armesPortees(source).includes(effet.carteId)
      || !ciblesCapeDeFeu(duel, cote, source).some((e) => e.id === effet.cibleId)) return;
    const resultat = rpgBlesserCreature(duel, adv, effet.cibleId, carte.degatsArcDebutTour,
      carte.element, cardColors(carte), 'capacite', carte.id, { ...source, cote }, cote);
    if (resultat.recus > 0) duel.log.push(`${carte.name} : ${source.name} inflige ${resultat.recus} dégât devant lui.`);
    return;
  }
  const attaquant = duel[cote].creatures.find((e) => e.id === effet.attaquantId);
  if (!rpgPeutAttaquer(attaquant)) return;
  const cibles = rpgCiblesIndividuellesClassique(duel, cote, attaquant.id).cibles;
  // Ordre de pose stable, et une seule attaque même face à plusieurs armures.
  // On relit les cibles après chaque combat : mort, déplacement et Défenseur
  // peuvent avoir changé ce qu'un ennemi est légalement capable d'attaquer.
  const cible = duel[adv].creatures.find((e) => cibles.includes(e.id)
    && armesPortees(e).some((id) => armeById(id)?.forceAttaqueDebutTourAdverse));
  if (!cible) return;
  rpgAppliquerBannieresAttaque(duel, cote, [attaquant.id]);
  const infiltrationAnnoncee = Boolean(attaquant.infiltration);
  rpgConsommerInfiltration(attaquant);
  attaquant.attaquee = true;
  duel.log.push(`Armure de défi : ${attaquant.name} est forcé d’attaquer ${cible.name}.`);
  resoudreEchangeIndividuel(duel, cote, attaquant.id, cible.id, Boolean(attaquant.coupRapide), {
    classique: true, infiltrationAnnoncee,
    resoudreDegatsDirects: (montant) => rpgInfligerSorcier(duel, adv, montant),
  });
}

function terminerDebutTour(duel) {
  resoudreEchos(duel);              // les échos dus au camp dont le tour s'ouvre
  if (duel.moba?.winner) return duel;
  // Les cartes ne sont pas encore auditées pour les voies MOBA. Le catalogue
  // de ce mode conserve son filtre explicite, comme pour la Cape de soin.
  if (!duel.moba && !rpgVainqueur(duel)) {
    const file = [];
    for (const source of duel[duel.tour].creatures) {
      for (const carteId of armesPortees(source)) {
        if (!armeById(carteId)?.degatsArcDebutTour) continue;
        for (const cible of ciblesCapeDeFeu(duel, duel.tour, source)) {
          file.push({ type: 'cape', carteId, sourceId: source.id, cibleId: cible.id });
        }
      }
    }
    if (duel[autre(duel.tour)].creatures.some((e) => armesPortees(e)
      .some((id) => armeById(id)?.forceAttaqueDebutTourAdverse))) {
      for (const e of duel[duel.tour].creatures) file.push({ type: 'defi', attaquantId: e.id });
    }
    if (file.length) {
      duel.transitionRetours = { etape: 'equipements', file };
      reprendreTransitionRetours(duel);
      return duel;
    }
  }
  return ouvrirPhasePrincipale(duel);
}

function ouvrirPhasePrincipale(duel) {
  duel.phase = 'principale';
  rpgActionsEtat(duel);
  if (duel.moba?.winner) return duel;
  duel.log.push(`— Au tour du ${duel.tour === 'joueur' ? 'joueur' : 'sorcier'}.`);
  return duel;
}

/** L'IA joue sa phase principale : terrain, créatures et sorts dans l'ordre
 *  le plus utile (kill avant développement, renforts quand le plateau est
 *  garni, burn pour conclure), puis prépare ses attaques. */
/** Phase de préparation du sorcier : il pose son terrain et engage ses terrains. */
export function rpgSorcierPrepareTerrain() {
  // Les terrains ne produisent plus de ressource.
}

/** Le sorcier annonce sa prochaine carte sans la résoudre. La carte paie son
 *  coût à la résolution, ou au moment où le joueur la contre.
 *  Ouvre la fenêtre de réponse : le joueur peut répondre, ou laisser passer.
 *  Retourne null quand le sorcier n'a plus rien à jouer.
 *
 *  Une annonce ne doit jamais être une carte injouable : le moteur refuserait
 *  la pose, la résolution échouerait, et le sorcier réannoncerait la même
 *  carte sans fin — sa morsure, la lune de Bakunawa ou le passage du Faiseur
 *  désignant une créature que l'IA n'avait pas su choisir. La carte est donc
 *  écartée si elle exige une cible et qu'aucune cible ne peut être trouvée ;
 *  le sorcier cherche alors autre chose, et sa partie continue. */
export function rpgSorcierAnnonceSuivante(duel, rng = Math.random) {
  if (duel.annonce) return duel.annonce;
  if (rpgEpargneStructureIA(duel, 'sorcier')) return null;
  const refuses = new Set();
  for (let essai = 0; essai < 4; essai += 1) {
    const coup = choisirCarteIA(duel, 'sorcier', { ia: duel.sorcier.ia, rng, exclus: refuses });
    if (!coup) return null;
    const carte = duelCardById(coup.carteId) ?? magieById(coup.carteId) ?? armeById(coup.carteId);
    // L'arrivée qui désigne sa cible emporte toujours sa cible : si l'IA en
    // a oublié une, le moteur la retrouve (le venin de la Vipère, la lune de
    // Bakunawa, le passage du Faiseur).
    const vueCible = carte?.arrivee?.type === 'destruction-cible' && carte.arrivee.portee === 'tous'
      ? { ...duel, sorcier: { ...duel.sorcier, creatures: duel.sorcier.creatures.filter((e) => !(coup.sacrificeIds ?? []).includes(e.id)) } }
      : duel;
    let cibleDisponibleAnnonce = false;
    let cibleId = coup.cibleId
      ?? (arriveeCiblePortee(carte) ? rpgCibleAuto(vueCible, 'sorcier', carte) : null);
    if (arriveeCiblePortee(carte)) {
      const exclus = coup.sacrificeIds ?? [];
      const libres = casesLibresPour(duel.sorcier, carte, champMax(duel), exclus);
      let casePrevue = lignesActives(duel) ? libres.find((i) => casesPoseOuvertes(duel, 'sorcier', exclus, carte).includes(i)) : libres[0];
      const victime = duel.sorcier.creatures.find((e) => e.id === exclus[0]);
      if (victime && lignesActives(duel)) {
        const base = ligneDePose(carte) === RPG_LIGNE_FOND ? RPG_LIGNES_CASES : ligneDePose(carte) === RPG_LIGNE_FRONT ? 0 : null;
        const colonne = positionDe(victime, 'sorcier')?.colonne;
        const souhaitee = base !== null && Number.isInteger(colonne) ? base + colonne : null;
        if (libres.includes(souhaitee) && casesPoseOuvertes(duel, 'sorcier', exclus, carte).includes(souhaitee)) casePrevue = souhaitee;
      }
      if (duel.modeMana !== RPG_MODE_MANA_ESSAI) {
        const indexVictime = victime ? duel.sorcier.creatures.findIndex((e) => e.id === victime.id) : -1;
        casePrevue = indexVictime < 0 ? duel.sorcier.creatures.length - exclus.length : Math.min(indexVictime, duel.sorcier.creatures.length - exclus.length);
      }
      if (duel.modeMana === RPG_MODE_MANA_ESSAI && libres.includes(coup.emplacement)
        && casesPoseOuvertes(duel, 'sorcier', exclus, carte).includes(coup.emplacement)) casePrevue = coup.emplacement;
      const source = { id: '__arrivee__', carteId: carte.id, emplacement: casePrevue, largeurCases: largeurCarteDuel(duel, carte), distance: Boolean(carte.distance), coupRapide: Boolean(carte.coupRapide) };
      const vueLegale = { ...vueCible };
      for (const camp of ['joueur', 'sorcier']) vueLegale[camp] = { ...vueCible[camp], creatures: vueCible[camp].creatures.filter((e) => !exclus.includes(e.id) && cibleEffetCreatureAccessible(duel, 'sorcier', source, camp, e, { colonneSource: Boolean(carte?.arrivee?.colonneSource) })) };
      cibleDisponibleAnnonce = arriveeACibleLegale(vueCible, 'sorcier', carte, null, null, source);
      const candidate = ['joueur', 'sorcier'].some((camp) => vueLegale[camp].creatures.some((e) => e.id === cibleId));
      if (cibleId !== 'sorcier' && !candidate) cibleId = rpgCibleAuto(vueLegale, 'sorcier', carte);
    }
    if (!invocationPossible(duel, 'sorcier', carte)) { refuses.add(coup.carteId); continue; }
    if (!cibleId && arriveeCiblePortee(carte) && cibleDisponibleAnnonce) {
      // La carte exige une cible, il en reste une sur la table, et rien n'a
      // pu être désigné : elle n'est pas jouable. On l'écarte.
      refuses.add(coup.carteId);
      continue;
    }
    const invocationSpeciale = rpgInvocationSpecialeSurSonTour(duel, 'sorcier', carte);
    duel.annonce = { cote: 'sorcier', carteId: coup.carteId, cibleId: cibleId ?? null, cibleAllieeId: coup.cibleAllieeId ?? null, ...(coup.sacrificeIds ? { sacrificeIds: coup.sacrificeIds } : {}), ...(coup.emplacement !== undefined && coup.emplacement !== null ? { emplacement: coup.emplacement } : {}), ...(invocationSpeciale ? { invocationSpeciale: true, choixCoutInvocation: rpgCandidatsCoutInvocationSpeciale(duel, 'sorcier', carte.id)[0] ?? null } : {}) };
    duel.fenetreReponse = true;
    duel.log.push(`Le sorcier annonce ${duelCardById(coup.carteId)?.name ?? magieById(coup.carteId)?.name ?? armeById(coup.carteId)?.name ?? coup.carteId}.`);
    return duel.annonce;
  }
  return null;
}

/** Prépare les victimes sans résoudre l'annonce ni déclencher ses effets. */
export function rpgSacrificesAnnonceSorcier(duel) {
  const annonce = duel?.annonce;
  const creature = annonce && duelCardById(annonce.carteId);
  const etatPrepare = { ...duel, annonce: null, fenetreReponse: false };
  if (!creature || !retoursAuDeckInvocation(creature, etatPrepare, 'sorcier')) return null;
  // La recherche IA simule la pose comme à la résolution : l'annonce et la
  // fenêtre de réponse sont fermées, sans modifier le duel affiché.
  return choisirSacrificesInvocationIA(etatPrepare, 'sorcier', creature, annonce.cibleId);
}

/** Choisir une case légale selon la portée de la créature et répondre aux
 * menaces. Les cartes à arrivée ciblée gardent leur placement vérifié lors
 * de l'annonce : déplacer leur source pourrait rendre la cible illégale. */
export function rpgEmplacementSorcierIA(duel, carte, sacrifices = [], { cibleId = null } = {}) {
  if (duel.modeMana !== RPG_MODE_MANA_ESSAI) return null;
  const sansIds = (sacrifices ?? []).map(e => typeof e === 'string' ? e : e.id);
  return rpgChoisirPlacementIA(duel, 'sorcier', carte, { sansIds, cibleId });
}

/** Laisser passer : résout la carte annoncée (paiement et effet). */
/** Emplacement de pose pour l'annonce du sorcier : l'IA a choisi une colonne
 * (`annonce.emplacement`) lors de sa décision ; on l'utilise si elle est encore
 * légale après les sacrifices, sinon on retombe sur l'heuristique du moteur.
 * Cela inclut les arrivées ciblées : leur case vérifiée n'est plus ignorée. */
function emplacementAnnonce(duel, carte, sacrifices = [], emplacementIA = null, cibleId = null) {
  if (!lignesActives(duel) || duel.moba || duel.modeMana !== RPG_MODE_MANA_ESSAI
    || !carte) return null;
  if (!Number.isInteger(emplacementIA)) return rpgEmplacementSorcierIA(duel, carte, sacrifices, { cibleId });
  const ids = (sacrifices ?? []).map((e) => typeof e === 'string' ? e : e.id);
  const ouvertes = casesPoseOuvertes(duel, 'sorcier', ids, carte);
  return ouvertes.includes(emplacementIA) ? emplacementIA : rpgEmplacementSorcierIA(duel, carte, sacrifices, { cibleId });
}

export function rpgSorcierResoudreAnnonce(duel, { sacrificesPrepares = undefined } = {}) {
  const annonce = duel.annonce;
  if (!annonce) return { ok: false, raison: 'aucune-annonce' };
  duel.annonce = null;
  duel.fenetreReponse = false;
  // La réponse adverse peut avoir changé le plateau : réévaluer avant de
  // sacrifier plutôt que payer aveuglément avec une créature devenue précieuse.
  const creature = duelCardById(annonce.carteId);
  const sacrifices = creature && retoursAuDeckInvocation(creature, duel, 'sorcier')
    ? (sacrificesPrepares === undefined ? choisirSacrificesInvocationIA(duel, 'sorcier', creature, annonce.cibleId) : sacrificesPrepares) : null;
  if (creature && retoursAuDeckInvocation(creature, duel, 'sorcier') && sacrifices === null) {
    duel.log.push(`Le sorcier renonce à invoquer ${creature.name} : pas de quoi remettre une carte dans son deck.`);
    return { ok: false, raison: 'retour-impossible', carteId: annonce.carteId };
  }
  const res = armeById(annonce.carteId)
    ? rpgJouerArme(duel, 'sorcier', annonce.carteId, annonce.cibleId)
    : duelCardById(annonce.carteId)
      ? rpgJouerCreature(duel, 'sorcier', annonce.carteId, annonce.cibleId, { attendreReponseEffet: true, sacrificeIds: sacrifices, emplacement: emplacementAnnonce(duel, creature, sacrifices, annonce.emplacement, annonce.cibleId), choixCoutInvocation: annonce.choixCoutInvocation ?? null })
      : rpgLancerMagie(duel, 'sorcier', annonce.carteId, annonce.cibleId, annonce.cibleAllieeId ?? null);
  rpgActionsEtat(duel);
  return { ...res, carteId: annonce.carteId };
}

/** Le sorcier réserve de quoi contrer lorsqu'il active les armes de ses
 * créatures. Chaque porteur ne peut activer qu'une fois durant sa présence. */
/**
 * La créature que le Trait de sable va piquer : la plus entamée d'abord —
 * l'IA achève ce qu'elle peut achever —, la plus frêle à défaut.
 */
function choisirCibleDegatsArmeIA(duel, carte, montant) {
  const proies = duel.joueur.creatures
    .filter((entite) => !rpgEstProtegee(entite, cardColors(carte)))
    .sort((a, b) => (a.pv ?? 0) - (b.pv ?? 0) || (a.def ?? 0) - (b.def ?? 0));
  const tuable = proies.find((entite) => (entite.pv ?? 0) <= montant);
  return (tuable ?? proies[0])?.id ?? null;
}

/**
 * Quel mode une arme à modes dépense-t-elle, côté sorcier ? Le bon sens d'un
 * joueur de Jitte : achever une créature d'abord, se soigner quand la
 * blessure compte, grandir son porteur le reste du tour.
 */
function choisirModeArmeIA(duel, carte) {
  const modes = carte.activation?.modes ?? [];
  if (!modes.length) return null;
  const proies = duel.joueur.creatures.filter((entite) => !rpgEstProtegee(entite, cardColors(carte)));
  if (proies.some((entite) => (entite.pv ?? 0) <= 1)) {
    return modes.find((mode) => mode.effet?.type === 'degats') ?? modes[0];
  }
  if (duel.sorcier.pv <= duel.sorcier.pvMax - 4) {
    return modes.find((mode) => mode.effet?.type === 'soin') ?? modes[0];
  }
  return modes.find((mode) => mode.effet?.type === 'buff') ?? modes[0];
}

export function rpgSorcierActiverArmes(duel) {
  const actives = [];
  const tientContresort = duel.sorcier.main.some((id) => magieById(id)?.effet?.type === 'contresort'
    && magieById(id)?.effet?.cible === 'carte');
  const reserve = tientContresort ? 4 : 0;
  for (const porteur of duel.sorcier.creatures) {
    const carte = armeById(porteur.arme?.carteId ?? '');
    const activation = carte?.activation;
    if (!activation) continue;
    const cout = (Number(activation.cout) || 0) + reserve;
    const parCompteurs = Math.max(0, Number(activation.compteurs) || 0) > 0;
    let garde = 8;
    while (garde-- > 0) {
      if (parCompteurs) {
        // La Jitte d’Amayas : on dépense les compteurs de sable un par un,
        // jamais tous d'un coup sur le même geste.
        if ((porteur.arme?.compteurs ?? 0) < activation.compteurs) break;
        const mode = choisirModeArmeIA(duel, carte);
        const cibleId = mode?.effet?.type === 'degats'
          ? choisirCibleDegatsArmeIA(duel, carte, Math.max(0, Number(mode.effet.amount) || 0))
          : null;
        const res = rpgActiverArme(duel, 'sorcier', porteur.id, { mode: mode?.id ?? null, cibleId });
        if (!res.ok) break;
        actives.push(porteur);
        continue;
      }
      if (!rpgPeutPayer(duel.sorcier, { cost: cout })) break;
      const cibleId = activation.cible
        ? choisirCibleDegatsArmeIA(duel, carte, activation.effet.amount) : null;
      if (activation.cible && !rpgCiblesArmeLegales(duel, 'sorcier', porteur.id).includes(cibleId)) break;
      const res = rpgActiverArme(duel, 'sorcier', porteur.id, { cibleId });
      if (!res.ok) break;
      actives.push(porteur);
    }
  }
  return actives;
}

/** Le sorcier déclenche les effets activés de ses créatures, tant qu'un coup
 *  en vaut la peine — chacun se paie de l'attaque de la créature. */
export function rpgSorcierActiverCapacitesIA(duel, rng = Math.random, options = {}) {
  const { differerResolution = false } = options;
  let prepare = Object.prototype.hasOwnProperty.call(options, 'coupPrepare');
  const actives = [];
  let garde = 6;
  while (garde-- > 0) {
    // La première recherche peut avoir été faite sur un worker. Après chaque
    // activation réellement résolue, les décisions suivantes restent recalculées.
    const coup = prepare ? options.coupPrepare : choisirActivationIA(duel, 'sorcier', { ia: duel.sorcier.ia, rng });
    prepare = false;
    if (!coup) break;
    const res = rpgActiverCapacite(duel, 'sorcier', coup.entiteId, coup.cibleId, { attendreReponse: !duel.pvp, zone: coup.zone ?? null, armeCarteId: coup.armeCarteId ?? null, championId: coup.championId ?? null, cibleSecondaireId: coup.cibleSecondaireId ?? null, differerResolution });
    if (!res.ok) break;
    actives.push(res);
    if (res.effetEnAttente || res.activationDifferee) break;
  }
  return actives;
}

export function rpgTourSorcierPreparationIA(duel, rng = Math.random) {
  const joue = [];
  rpgSorcierPrepareTerrain(duel);
  // Même ordre que le tour animé : d'abord préparer le boss, puis accélérer
  // l'étal avant la Structure lorsque les achats et la défense le permettent.
  // Recommencer après chaque pose, car le premier achat peut libérer l'épargne.
  const preparerInvestissements = () => {
    let garde = 12;
    while (garde-- > 0) {
      if (rpgPreparerBossIA(duel, 'sorcier').ok) continue;
      if (rpgAmeliorerEtalIA(duel, 'sorcier').ok) continue;
      if (rpgAmeliorerStructureIA(duel, 'sorcier').ok) continue;
      if (rpgEvoluerCreatureIA(duel, 'sorcier').ok) continue;
      break;
    }
  };
  // Sans interface, chaque carte annoncée est résolue aussitôt (pas de réponse du joueur).
  let garde = 12;
  while (garde-- > 0) {
    preparerInvestissements();
    if (!rpgSorcierAnnonceSuivante(duel, rng)) {
      if (rpgAmeliorerEtalIA(duel, 'sorcier').ok || rpgRenouvelerEtalIA(duel, 'sorcier').ok) continue;
      break;
    }
    const res = rpgSorcierResoudreAnnonce(duel);
    if (!res.ok) break;
    if (res.entite) joue.push(res.entite);
  }
  rpgSorcierActiverArmes(duel);
  rpgSorcierActiverCapacitesIA(duel, rng);
  return joue;
}

/** Tour complet de l'IA, conservé pour les scénarios sans interface. */
export function rpgTourSorcierIA(duel, rng = Math.random) {
  const joue = rpgTourSorcierPreparationIA(duel, rng);
  const attaquants = rpgChoisirAttaquants(duel, 'sorcier', { ia: duel.sorcier.ia, rng });
  if (attaquants.length) {
    const bannieresAppliquees = rpgAppliquerBannieresAttaque(duel, 'sorcier', attaquants);
    const ciblesAttaque = rpgCiblesAttaqueRapide(duel, 'sorcier', attaquants, { ia: duel.sorcier.ia, rng });
    rpgLancerAttaque(duel, 'sorcier', attaquants, null, null, null, ciblesAttaque,
      { bannieresAppliquees });
  }
  return joue;
}

/** Qui a gagné ? null tant que les deux sorciers tiennent debout. */
export function rpgVainqueur(duel) {
  if (duel?.fin?.nul) return 'egalite';
  if (duel?.fin?.gagnant) return duel.fin.gagnant;
  // En MOBA seuls les PV de voies et les deux conquêtes décident du vainqueur.
  if (duel?.moba) return duel.moba.winner ?? null;
  const joueur = duel.joueur.pv <= 0;
  const sorcier = duel.sorcier.pv <= 0;
  if (joueur && sorcier) return 'egalite';
  if (sorcier) return 'joueur';
  if (joueur) return 'sorcier';
  return null;
}

/** Anciens points d'entrée conservés sans mutation : les déplacements sont retirés. */
export const rpgCaseLateraleLibre = () => null;
export const rpgDeplacerCreatureLateralement = () => false;

/** Fait monter au maximum, en payant, toutes les créatures d'un camp qui le
 * peuvent encore ce tour-ci. Rend le nombre de niveaux gagnés. */
export function rpgEvoluerCreatures(duel, cote) {
  let gagnes = 0;
  for (const entite of [...(duel?.[cote]?.creatures ?? [])]) {
    let garde = 4;
    while (garde-- > 0 && rpgEvoluerCreature(duel, cote, entite.id).ok) gagnes += 1;
  }
  return gagnes;
}
