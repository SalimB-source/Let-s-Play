import { libelleZoneMoba } from './rpgMobaZones.js';
import { useImpactOrbe, RpgCiblesAvantImpactOrbe } from './RpgImpactOrbe.jsx';
import { instantaneCarteOrbe } from './rpgOrbeChaosTiming.js';
import { creerClientIAWorker, rpgInstantaneIA, rpgInstantaneIAToujoursValide } from './rpgIAWorkerClient.js';
import RpgFailleSpatiale from './RpgFailleSpatiale.jsx';
import useRpgTracesDragon from './useRpgTracesDragon.js';
import { rpgEstEffetReponse } from './rpgEffetReponse.js';
import { rpgActivationArmeRechargeRestante, rpgActivationRechargeRestante, rpgTexteRechargeActivation } from './rpgActivationRecharge.js';
import { rpgCarteEvolution, rpgPrixEvolution } from './rpgEvolution.js';
import { DUREE_PROJECTILES_COMBAT } from './rpgProjectilesCombat.js';
import RpgProjectileCombat from './RpgProjectileCombat.jsx';
import RpgEffetArmeIcon from './RpgEffetArmeIcon.jsx';
import RpgReponseAttaque from './RpgReponseAttaque.jsx';
import { rpgChoisirCibleReponseAttaque } from './rpgDuel.js';
import RpgAideMain, { useCarteExpliquee } from './RpgAideMain.jsx';
import { raisonCarteIndisponible } from './rpgAideMain.js';
import RpgCardRules from './RpgCardRules.jsx';
import { estEtourdie } from './rpgEtourdissement.js';
import { useRpgPrixPv } from './useRpgPrixPv.js';
import { GainsOr, useRpgGainsOr } from './RpgGainsOr.jsx';
import RpgContourDefenseur from './RpgContourDefenseur.jsx';
import { attractionsDefenseur } from './rpgAttractionDefenseur.js';
import { RpgAttractionDefenseur, descriptionAttractionDefenseur } from './RpgAttractionDefenseur.jsx';
import RpgMissVisuel from './RpgMissVisuel.jsx';
import { RpgFlashCarte, useFlashCartes, useBloquerInteractionsFlash } from './RpgFlashCarte.jsx';
import { RpgEffetNefaste, useEffetsNefastes } from './RpgEffetNefaste.jsx';
import { rpgActivationAttendProchainTour } from './rpgStatutsCreature.js';
import { rpgCibleSortVisible } from './rpgInfiltration.js';
import { possedeClairvoyance } from './rpgClairvoyance.js';
import { rpgEtapeVisuelleSite } from './rpgSitesLegendaires.js';
import RpgReponsesSurPlateau from './RpgReponsesSurPlateau.jsx';
import { RpgActivationDescription } from './RpgActivationDescription.jsx';
import { RpgBordurePlateau, RpgPortailInvocation, RpgBrumeCimetiere, RpgLueurArme, RpgDepartArme, useArmesAjoutees, useArmesRetirees } from './RpgOrnements.jsx';
import { RpgEclatsBouclier, RpgFissureImpact, RpgVagueTour } from './RpgEffetsComplementaires.jsx';
import RpgAfflictionsVisuelles from './RpgAfflictionsVisuelles.jsx';
import { RpgPrioriteDefenseur, descriptionPrioriteDefenseur } from './RpgPrioriteDefenseur.jsx';
import { prioriteDefenseurVisuelle, textePrioriteDefenseur } from './rpgPrioriteDefenseurVisuelle.js';
import { RpgTicsAfflictions, useTicsAfflictions } from './RpgTicsAfflictions.jsx';
import { useRpgDefenseVisuelle } from './useRpgDefenseVisuelle.js';
import { signalMissCarte } from './rpgDefenseVisuelle.js';
import { RpgRetourTenacite, useRetoursTenacite } from './RpgRetourTenacite.jsx';
import { RpgEnvolTransition, useEnvolTransitions } from './RpgEnvolTransition.jsx';
import RpgDegelVisuel from './RpgDegelVisuel.jsx';
import RpgDegagementVisuel from './RpgDegagementVisuel.jsx';
import RpgFinPoisonVisuel from './RpgFinPoisonVisuel.jsx';
import { RpgEntreeLegendaire, rpgEstLegendaire, RpgGuideCibles, RpgVerdictScene } from './RpgMiseEnScene.jsx';
import { RpgAdieuAutonome } from './RpgAdieuAutonome.jsx';
import { RpgAmbiancePlateau, RpgDangerVie } from './RpgAmbiancePlateau.jsx';
import { rpgVieCritique } from './rpgAmbianceVisuelle.js';
import RpgCadreCarte, { RpgBadgeActivation, RpgBadgeEffetPassif } from './RpgCadreCarte.jsx';
import { rpgEffetPassifMontre } from './rpgEffetPassif.js';
import { CompteurCarte } from './RpgVieCompteurs.jsx';
import './rpg-sites.css';
import { rpgLumiereElementaire } from './rpgReliefVisuel.js';
import './rpg-relief-visuel.css';
import RpgCritiqueVisuel from './RpgCritiqueVisuel.jsx';
import RpgTexteEtat, { RpgTextesEtatDisparus } from './RpgTexteEtat.jsx';
import { rpgSignauxTexte } from './rpgTexteEtat.js';
import RpgChoixCoutInvocation from './RpgChoixCoutInvocation.jsx';
import { MOBA_EMBUSCADES_IMPRIMEES } from './rpgMobaEmbuscadesImprimees.js';
import { rpgInvocationSpecialeSurSonTour, rpgInvocationNormalePossible, retourDeckPossible, retourDeckAdmissible, rpgNumeroTour } from './rpgInvocation.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgPossedeEffetEsquive } from './rpgEsquiveEffet.js';
import { classeBouclier } from './rpgBouclier.js';
import './rpg-bouclier.css';
import './rpg-etats-cartes.css';
import { rpgSortACibleValide, rpgArmeCompatible, rpgCartesRenfortChoisi, rpgCritiqueEffectif } from './rpgDuel.js';
import { rpgMobaPeutRepondreAttaque } from './rpgMobaReponseAttaque.js';
import { rpgMobaCartePourApercu, rpgMobaNotesCarte } from './rpgMobaPresentation.js';
import { rpgMobaCiblesIndividuelles } from './rpgMobaAttaqueIndividuelle.js';
import ReserveAscension, { ZoneReserveAscension, useReserveAscension } from './RpgReserveAscension.jsx';
import { CimetiereVols, useCimetiereVols } from './RpgCimetiereVols.jsx';
import { ascensionDisponible, ERREURS_ASCENSION, validerMateriauxAscension } from './rpgAscension.js';
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { peutDemarrerAppuiLong, startRpgLongPress } from './rpgLongPress.js';
import { startRpgTouchDrag } from './rpgTouchDrag.js';
import { bonusArme, carteEstArme, cardById, cardColors, cardHasPrintedType, cardTypeLine, lienSatisfait, cardFrameClass, cardFrameColor, cardMotifClass, cardRarityInfo, magieFamille, magieFamilleInfo } from './rpgCards.js';
import { EffetsSprite, IconesCarte } from './effetIcons.jsx';
import RpgTonnerre from './RpgTonnerre.jsx';
import RpgGlitchArrivee from './RpgGlitchArrivee.jsx';
import useRpgGlitchArrivee from './useRpgGlitchArrivee.js';
import { DUREE_TONNERRE } from './rpgTonnerre.js';
import RpgCoups from './RpgCoups.jsx';
import RpgPoidsCoups from './RpgPoidsCoups.jsx';
import { DUREE_POIDS } from './rpgPoidsCoups.js';
import RpgMorts from './RpgMorts.jsx';
import { DUREE_MORTS } from './rpgMorts.js';
import { DUREE_COUPS } from './rpgCoups.js';
import { SortSceau } from './rpgSortSignature.jsx';
import RpgPvSite from './RpgPvSite.jsx';
import { cardArt, cardArtEntite, cardArtSurTable } from './rpgCardArt.js';
import { actualiserStatsApercu } from './rpgApercuStatistiques.js';
import { armesPortees } from './rpgCardStacks.js';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { sonSortAuLancement } from './rpgSortAudio.js';
import { rpgSonsResolutionCombat, rpgVagueAnnonceAcier } from './rpgAttackAudio.js';
import { rpgMobaCombatFeedback, rpgMobaFusionnerFeedback } from './rpgMobaCombatFeedback.js';
import { rpgMobaProjectiles, rpgMobaSignatures, rpgMobaTonnerres, rpgMobaCoups, rpgMobaMorts, rpgMobaElementsMorts, rpgMobaChocEchange } from './rpgMobaCinematiques.js';
import { rpgMobaPositionsContreAttaque, rpgMobaCiblesContreAttaque } from './rpgMobaContreAttaque.js';
import { rpgMobaPositionsImpact, rpgMobaImpactIndividuel, rpgMobaDecalerChiffres } from './rpgMobaImpact.js';
import { rpgMobaSoinsCreatures, rpgMobaSoinsVoies, rpgMobaBoucliersAjoutes } from './rpgMobaSoutien.js';
import { rpgMobaNouvellesConquetes } from './rpgMobaConqueteFx.js';
import { rpgMobaSorties, rpgMobaSortieRemplacee } from './rpgMobaSorties.js';
import { rpgMobaMouvementsCartes, rpgMobaTrajetCarte } from './rpgMobaCartesFx.js';
import { TourbillonEau } from './TourbillonEau.jsx';
import { rpgMobaArrowTarget, rpgMobaCombatIndicators } from './rpgMobaCombatIndicators.js';
import { rpgAttaqueTousMobaDisponible, rpgPlanAttaqueTousMoba, rpgProchaineAttaqueTous } from './rpgAttaqueTous.js';
import { rpgEffetsReponseDisponibles, rpgDefendre, rpgPeutDefendre, rpgEnvoyerCreatureCimetiere, rpgRefusEvoluerCreature, rpgEvoluerCreature, rpgEvoluerCreatureIA, rpgCibleArriveeAPortee, rpgEstProtegee, rpgEstProtegeeDesSorts, rpgPeutAttaquer, rpgSouffreMalInvocation, rpgPeutBloquerAttaquant, rpgCibleEmbuscadeLegale, cibleRespecteCoutMax, rpgNombreDestructions, rpgDestructionsDepuis, rpgNombreBlessures, rpgBlessuresDepuis, rpgRenvoisEnMain, rpgExils, rpgConsommerSoins, rpgConsommerPresentations, rpgConsommerArriveesCreature, rpgConsommerArriveesPirate, rpgConsommerArriveesNavire, rpgConsommerArriveesDwarf } from './rpgDuel.js';
import {
  rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, MOBA_DECKS, rpgMobaValiderDeck, MOBA_ARMES, MOBA_CONTRESORTS, MOBA_ARRIVEES_ALLIEES, MOBA_ARRIVEES_HOSTILES, MOBA_ARRIVEES_NEUTRES, MOBA_MAGIES_ESSAI, MOBA_MAGIES_SPATIALES, MOBA_MAGIES_IMMEDIATES, MOBA_MAGIES_CIBLEES, MOBA_MAGIES_ALLIEES, MOBA_MAGIES_NEUTRES, MOBA_MAGIES_REANIMATION, MOBA_MAGIES_VOIES, MOBA_MAGIES_SOINS, MOBA_MAGIES_PRIX, MOBA_MAGIES_TRANSFERT, MOBA_MAGIES_ZONE_REPONSE, MOBA_MAGIES_ZONE_TOTALE_REPONSE, MOBA_MAGIES_RENFORT_REPONSE, rpgMobaCreerPartie, rpgMobaCiblesDestruction, rpgMobaResoudreDestruction, rpgMobaCiblesSite, rpgMobaResoudreSite, rpgMobaCiblesPrise, rpgMobaCandidatsRecherche, rpgMobaResoudreRecherche, rpgMobaCiblesAttaque, rpgMobaDeclarerAttaque, rpgMobaDeclarerBlocages, rpgMobaDefausser, rpgMobaPeutEmbuscade, rpgMobaInvocationSpecialeDisponible, rpgMobaJouerCreature, rpgMobaJouerArme,
  rpgMobaCiblesArme, rpgMobaActiverArme, rpgMobaActiverEffetReponse, rpgMobaActiverCapacite, rpgMobaReprendreActivationApresFlash, rpgMobaChoixActivation, rpgMobaLancerAttaque, rpgMobaLancerMagie, rpgMobaMulligan,
  rpgMobaPasserEffetCreature, rpgMobaPasserSort, rpgMobaPasserCreature, rpgMobaPasserFinDeTour, rpgMobaPeutPayer, rpgMobaSacrificesInvocation, rpgMobaResoudreArrivee, rpgMobaTerminerTour,
} from './rpgMobaLocal.js';
import RpgMobaDeckEditor from './RpgMobaDeckEditor.jsx';
import { SACRIFICE_ANIMATION, victimesSacrificeSurVoies } from './rpgSacrificeAnimation.js';
import { mobaVieMaxPourCamp, mobaVoieCombat, mobaVoiesCombat, mobaPartageVoie, mobaVoieJouable } from './rpgMoba.js';
import { rpgMobaDeckMaison, rpgMobaDeckLibreAleatoire } from './rpgMobaDecks.js';
import { MOBA_PLATEAUX, MOBA_PLATEAU_PAR_DEFAUT } from './rpgMobaPlateaux.js';
import { MOBA_HISTOIRE, prochainChapitreMoba } from './rpgMobaHistoire.js';
import { RpgConqueteMusic } from './rpgConqueteMusic.js';
import { choisirDefausseIA, choisirMulliganIA, choisirSourceContreIA } from './rpgAI.js';
import { rpgMobaChoisirRechercheIA, rpgMobaChoisirSiteIA, rpgMobaChoisirArriveeIA, rpgMobaChoisirAttaquantsIA, rpgMobaChoisirCiblesAttaqueIA, rpgMobaChoisirBlocagesIA } from './rpgMobaAI.js';
import './rpg-moba.css';
import './rpg-or.css';
import { ManaCost, RpgGoldCounter } from './RpgOr.jsx';
import RpgElementCarte from './RpgElementCarte.jsx';
import { rpgProchainRevenuOr } from './rpgRevenuOr.js';
import './rpg-mobile-immersif.css';
import './rpgMobaHistoire.css';
import './rpg-main-eventail-mobile.css';
import './rpg-main-eventail-pc.css';

// Chaque cible conserve son propre délai : un effet récent ne doit ni
// interrompre ceux des autres cibles, ni être effacé par un ancien minuteur.
function useEffetsTemporairesMoba(duree) {
  const [effets, setEffets] = useState({});
  const minuteries = useRef(new Map());
  useEffect(() => () => {
    for (const timer of minuteries.current.values()) window.clearTimeout(timer);
    minuteries.current.clear();
  }, []);
  const effacer = () => {
    for (const timer of minuteries.current.values()) window.clearTimeout(timer);
    minuteries.current.clear();
    setEffets({});
  };
  const ajouter = (nouveaux) => {
    const entries = Object.entries(nouveaux);
    if (!entries.length) return;
    for (const [id] of entries) {
      window.clearTimeout(minuteries.current.get(id));
      const timer = window.setTimeout(() => {
        if (minuteries.current.get(id) !== timer) return;
        minuteries.current.delete(id);
        setEffets((ancien) => {
          if (!(id in ancien)) return ancien;
          const suivant = { ...ancien };
          delete suivant[id];
          return suivant;
        });
      }, dureeAnimation(duree));
      minuteries.current.set(id, timer);
    }
    setEffets((ancien) => ({ ...ancien, ...nouveaux }));
  };
  return [effets, ajouter, effacer];
}

// Repères d'interface uniquement : ils ne créent pas de phases dans le moteur MOBA.
const MOBA_PHASE_STEPS = [
  { id: 'principale', label: 'Tour', title: 'Tour : actions et attaques individuelles' },
  { id: 'blocage', label: 'Réponse', title: 'Réponse à l’attaque' },
  { id: 'fin', label: 'Réponse', title: 'Réponse de fin de tour' },
];
// Répartition fixe : pas de tirage aléatoire à chaque rendu du master.
const PARTICULES_INTERLUDE = Array.from({ length: 36 }, (_, index) => ({
  '--particle-x': `${(index * 37 + index * index * 3) % 100}%`,
  '--particle-y': `${(index * 29 + 11) % 100}%`,
  '--particle-size': `${2 + index % 4}px`,
  '--particle-delay': `${-((index * 13) % 120) / 10}s`,
  '--particle-duration': `${9 + index % 7 * 2}s`,
  '--particle-drift': `${(index * 19) % 55 - 27}px`,
}));
const TAILLE_PAGE_MAIN = 6;
const noms = { joueur: 'Vous', sorcier: 'IA', tous: 'Vous + IA' };
const voies = { left: 'Voie gauche', center: 'Voie centrale', right: 'Voie droite' };
const autre = (side) => side === 'joueur' ? 'sorcier' : 'joueur';

const message = {
  infiltration: 'Cette créature ne peut pas être ciblée par un sort ou un effet activé tant qu’elle a Infiltration.',
  ...ERREURS_ASCENSION,
  mana: 'Pas assez de pièces d’or ou de PV pour jouer cette carte.', 'tour-insuffisant': 'Cette carte ne peut pas encore être jouée.', 'sort-limite': 'Un seul sort peut être joué par camp et par tour.', 'arme-limite': 'Une seule arme peut être jouée par camp et par tour.', 'sacrifice-engage': 'Après avoir attaqué, une créature ne peut pas être sacrifiée avant le début de son prochain tour.', 'pas-pret': 'Cette créature ne peut pas encore attaquer.',
  'blocage-force': 'Les créatures marquées doivent bloquer si elles le peuvent dans leur voie.',
  'attaque-jouee': 'La phase d’attaque est déjà terminée.', 'cible-obligatoire': 'Choisissez une cible légale pour chaque attaquant ciblé.', emplacement: 'Cet emplacement n’est pas libre.', 'emplacement-sacrifice': 'La créature doit prendre la place d’une victime choisie.',
  'blocage-indisponible-moba': 'Ce sort impose un blocage et ne peut pas être joué en MOBA.',
  'effet-non-pris-en-charge': 'Cette capacité n’est pas encore disponible dans l’essai MOBA.',
  'arme-cimetiere': 'Aucun Sabre maudit disponible dans votre cimetière.',
};
function nouveau(joueur = MOBA_DECKS[0], sorcier = MOBA_DECKS[0]) {
  const result = rpgMobaCreerPartie(joueur, sorcier);
  if (!result.ok) throw new Error(`Deck MOBA invalide (${result.side}) : ${result.raison}`);
  return result.duel;
}

// The wrapper is a visual selector for an existing deck, not a purchasable
// booster. Its face uses a real card from that deck; rules never depend on art.
function BoosterDeck({ deck, selected, onSelect, category = null, autoFocus = false }) {
  const validation = rpgMobaValiderDeck(deck);
  const illustration = deck.boxArt ?? (Array.isArray(deck.cardIds) ? deck.cardIds : [])
    .find((id) => ['creature', 'hero'].includes(cardById(id)?.kind)) ?? 'ashigaru-des-braises';
  return <div className={`moba__booster-item${!validation.ok ? ' is-unavailable' : ''}`}>
    <button type="button" className={`moba__booster${selected ? ' is-selected' : ''}`}
      aria-pressed={selected} disabled={!validation.ok} autoFocus={autoFocus}
      title={validation.ok ? `Choisir ${deck.name}` : validation.raison} onClick={onSelect}>
      <span className="moba__booster-scene" aria-hidden="true">
        <span className="moba__booster-body">
          <span className="moba__booster-edge" />
          <span className="moba__booster-face">
            <span className="moba__booster-seal">LE SABLIER</span>
            <span className="moba__booster-illustration"><img src={cardArt(illustration)} alt="" loading="lazy" draggable={false} /></span>
            <span className="moba__booster-face-name">{deck.name}</span>
            <span className="moba__booster-stamp">DECK · 30 CARTES</span>
          </span>
        </span>
      </span>
      <span className="moba__booster-name">{deck.name}</span>
      {category && <span className="moba__booster-category">{category}</span>}
      <span className="moba__booster-state">{!validation.ok ? 'Non compatible' : selected ? '✓ Sélectionné' : 'Choisir ce deck'}</span>
    </button>
    {!validation.ok && <small className="moba__booster-reason">{validation.raison}</small>}
  </div>;
}

function Marque({ active }) {
  return <span className={`moba__mark${active ? ' is-won' : ''}`} aria-hidden="true">◆</span>;
}

// Le résumé doit venir de la carte réellement en attente, pas de la dernière
// animation : une réponse rapide peut remplacer celle-ci avant la résolution.
function cibleSortEnAttente(duel, attente) {
  if (attente.placementArmeVivante) return `Chien de sable · ${voies[attente.placementArmeVivante.laneId]} · ${noms[attente.cote]}`;
  if (attente.laneId) {
    const cible = attente.carteId === 'le-poids' && attente.cibleId
      ? duel[autre(attente.cote)].creatures.find((entity) => entity.id === attente.cibleId)?.name ?? 'créature ciblée'
      : null;
    return `${cible ? `${cible} + ` : ''}${voies[attente.laneId]} · ${noms[attente.cibleCote]}`;
  }
  const cible = attente.cibleId && attente.cibleId !== 'sorcier'
    ? ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures).find((entity) => entity.id === attente.cibleId)
    : null;
  const nom = attente.cibleNom ?? 'Champ de bataille';
  const voie = cible?.mobaLane && !/voie/i.test(nom) ? ` · ${voies[cible.mobaLane]}` : '';
  return `${nom}${voie}${attente.cibleCote ? ` · ${noms[attente.cibleCote]}` : ''}`;
}

function etatsCreature(entity, duel) {
  if (!entity) return [];
  const etats = [];
  if (entity.site) {
    etats.push(entity.siteEveille ? `${cardById(entity.carteId)?.structure ? 'Structure' : 'Site éveillé'} : ${entity.pv} PV, ne peut ni attaquer ni riposter` : 'Site protégé : ne peut ni attaquer ni bloquer');
    if (entity.heures?.restants > 0) etats.push(`${entity.heures.restants} compteurs d’Heures`);
    return etats;
  }
  if (rpgSouffreMalInvocation(entity)) etats.push('Mal d’invocation : attaque disponible au prochain tour, défense possible');
  if ((entity.rapidite ?? cardById(entity.carteId)?.rapidite) || entity.rapiditeAccordee) etats.push('Rapidité : attaque ou effet activé possible dès l’arrivée sauf au premier tour');
  if (entity.interditePremierTour) etats.push('Attaque indisponible pendant le premier tour');
  const carteCapacites = rpgCarteEvolution(cardById(entity.carteId), entity);
  if (carteCapacites?.regeneration) etats.push(`Régénération : récupère ${carteCapacites.regeneration} PV au début de son tour, sans dépasser ses PV maximums ni réparer l’armure ; la Brûlure empêche le soin`);
  if (carteCapacites?.activation && !rpgEstEffetReponse(carteCapacites) && rpgActivationAttendProchainTour(entity)) etats.push('Effet activé disponible au prochain tour de son camp');
  const rechargeActivation = rpgActivationRechargeRestante(entity);
  if (carteCapacites?.activation && rechargeActivation > 0) {
    const typeEffet = rpgEstEffetReponse(carteCapacites) ? 'Effet-réponse' : 'Effet activé';
    etats.push(`${typeEffet} en recharge : ${rpgTexteRechargeActivation(rechargeActivation)}`);
  }
  const armeEquipee = cardById(entity.arme?.carteId ?? entity.armes?.[0]);
  const rechargeArme = rpgActivationArmeRechargeRestante(entity);
  if (armeEquipee?.activation && rechargeArme > 0) {
    etats.push(`Effet de l’arme en recharge : ${rpgTexteRechargeActivation(rechargeArme)}`);
  }
  if (estEtourdie(entity)) etats.push('Étourdie : aucune action possible jusqu’à la fin de son prochain tour');
  if (entity.gelToursRestants > 0) etats.push('Gelée');
  if (entity.empecheAttaqueToursRestants > 0) etats.push('Ne peut pas attaquer jusqu’à la fin de son prochain tour');
  if (entity.empecheBlocageToursRestants > 0) etats.push('Ne peut pas bloquer jusqu’à la fin de son prochain tour');
  if (entity.poison?.toursRestants > 0) etats.push(`Empoisonnée : ${entity.poison.toursRestants} tour${entity.poison.toursRestants > 1 ? 's' : ''} restant${entity.poison.toursRestants > 1 ? 's' : ''}`);
  if (entity.degradation?.toursRestants > 0) etats.push(`Dégradée : -1/-1 au début de ${entity.degradation.toursRestants === 1 ? 'son prochain tour' : `chacun de ses ${entity.degradation.toursRestants} prochains tours`}, sans descendre sous 1 PV ni 1 de défense`);
  if (entity.brulure) etats.push('Brûlée : perd 1 PV au début de son tour et ne peut pas être soignée');
  if (entity.defensePreparee) etats.push('Défense : +0/+2 jusqu’à la fin du tour adverse');
  if (entity.attaquee) etats.push('Engagée après son attaque : ne peut pas être sacrifiée avant son prochain tour');
  else if (!entity.ready) etats.push('Non prête');
  if (entity.coupRapide) etats.push('Attaque ciblée');
  if (estDefenseur(entity)) etats.push('Défenseur');
  const critique = rpgCritiqueEffectif(duel, entity);
  if (critique?.chance) etats.push(`Coup critique : ${Math.round(critique.chance * 100)} % ×${critique.fois}`);
  if (entity.mur) etats.push('Mur : ne peut pas attaquer ni être équipé');
  if (entity.doitBloquer) etats.push('Doit bloquer si possible');
  if (entity.blocageForce) etats.push('Doit bloquer si possible');
  if (entity.envol) etats.push('Envol');
  if (rpgPossedeEffetEsquive(entity)) etats.push('Esquive');
  if (entity.infiltration) etats.push('Infiltration : ne peut pas être ciblée par des sorts avant son attaque');
  if (possedeClairvoyance(entity)) etats.push('Clairvoyance');
  if (entity.contreAttaque) etats.push('Contre-attaque');
  if (entity.overkill || entity.overkillTemporaire > 0) etats.push('Overkill');
  if (entity.furieDeclenchee) etats.push('Furie active');
  if (entity.maledictionBonus < 0) etats.push(`Malédiction : ${entity.maledictionBonus} ATQ au total`);
  if (entity.bouclier > 0) etats.push('Bouclier');
  if (entity.protection?.contre) etats.push(`Bouclier contre les sorts : ${[entity.protection.contre].flat().join(', ')}`);
  if (entity.bouclierLumiere) etats.push('Bouclier parfait');
  for (const id of armesPortees(entity)) etats.push(`Équipée : ${cardById(id)?.name ?? id}`);
  if (entity.arme && MOBA_ARMES.includes(entity.arme.carteId)) {
    if (entity.arme.armure?.max > 0) etats.push(`Armure : ${entity.arme.armure.restant}/${entity.arme.armure.max}`);
  }
  if (entity.volDeVie) etats.push('Vol de vie');
  if (entity.enCale) etats.push(`En cale : ${entity.enCale.name}`);
  if (entity.heures?.restants > 0) etats.push(`${entity.heures.restants} Heure${entity.heures.restants > 1 ? 's' : ''}`);
  return etats;
}

/** Bonus signé d'un équipement : « +2 », ou « -2 » pour un malus. */
const signeBonus = (valeur = 0) => (valeur >= 0 ? `+${valeur}` : `${valeur}`);

/** Solo MOBA: the adapter owns the rules, React schedules the AI decisions. */
export default function RpgMobaBoard({ onQuitter, onBackRef = null, initialiser = nouveau, creerPartie = nouveau, rendu = null, onPlaySfx = null, onArriveesAudio = null, onPreloadVoice = null, decksMaison = [],
  sonActif = true, onToggleSound = null, volumeSfx = 1, volumeVoix = 1, volumeMusique = 1,
  onChangeVolumeSfx = null, onChangeVolumeVoix = null, onChangeVolumeMusique = null,
  onHoverHand = null, onLeaveHoverHand = null, onFermerApercuRapide = null }) {
  const [duel, setDuel] = useState(initialiser);
  const [version, redraw] = useReducer((n) => n + 1, 0);
  const [carte, setCarte] = useState(null);
  const [carteExpliquee, expliquerCarte] = useCarteExpliquee();
  const [activationSource, setActivationSource] = useState(null);
  const [activationArmeSource, setActivationArmeSource] = useState(null);
  const [menuCreature, setMenuCreature] = useState(null);
  const [sacrificesChoisis, setSacrificesChoisis] = useState([]);
  // Prix d'invocation payé depuis la main plutôt que sur les voies.
  // Le prix d'invocation se choisit dans la main : les cartes cochées
  // repartent dans le deck. Plus de victime à désigner sur les voies, sauf
  // pour les matériaux d'une Ascension.
  const [retourMobaChoisi, setRetourMobaChoisi] = useState([]);
  const [choixCoutDemande, setChoixCoutDemande] = useState(null);
  // Carte que le joueur a choisi d'invoquer **normalement** alors que l'Invocation
  // spéciale était offerte : elle paie ses sacrifices imprimés, pas la défausse.
  const [invocationNormale, setInvocationNormale] = useState(null);
  const [attaquants, setAttaquants] = useState([]);
  const [ciblesRapides, setCiblesRapides] = useState({});
  const [cibleRapideEnCours, setCibleRapideEnCours] = useState(null);
  const [cibleVoieEnCours, setCibleVoieEnCours] = useState(null);
  const [blocages, setBlocages] = useState({});
  const [cible, setCible] = useState(null);
  const [etape, setEtape] = useState(initialiser === nouveau ? 'choix' : 'mulligan');
  const plateauRef = useRef(null);
  const iaWorkerRef = useRef(null);
  if (!iaWorkerRef.current) iaWorkerRef.current = creerClientIAWorker();
  useEffect(() => () => iaWorkerRef.current.detruire(), []);
  const piecesOr = useRpgGainsOr({ duel, session: duel, actif: etape !== 'choix' && etape !== 'mulligan',
    rootRef: plateauRef, jouerSfx: onPlaySfx });
  const activationDiffereeRef = useRef(null);
  const flashCarte = useFlashCartes(duel, duel);
  const effetsNefastes = useEffetsNefastes(duel, duel, flashCarte);
  const impactOrbe = useImpactOrbe(duel);
  useBloquerInteractionsFlash(Boolean(flashCarte) || impactOrbe.actif);
  const armesAjoutees = useArmesAjoutees(duel, duel);
  const armesRetirees = useArmesRetirees(duel, duel);
  const effetsEnvol = useEnvolTransitions(duel, duel);
  const ticsAfflictions = useTicsAfflictions(duel, duel);
  const defenseVisuelle = useRpgDefenseVisuelle(duel, duel, etape !== 'choix' && etape !== 'mulligan', onPlaySfx);
  const prixPvFlash = useRpgPrixPv(duel, duel, etape !== 'choix' && etape !== 'mulligan', onPlaySfx);
  const retoursTenaciteFx = useRetoursTenacite(duel, duel);
  const volsCimetiere = useCimetiereVols({ duel, session: duel, rootRef: plateauRef, moba: true,
    actif: etape !== 'choix' && etape !== 'mulligan' });
  const [deckJoueur, setDeckJoueur] = useState(null);
  const [deckSorcier, setDeckSorcier] = useState(null);
  const [plateauMoba, setPlateauMoba] = useState(MOBA_PLATEAU_PAR_DEFAUT);
  const [modeHistoire, setModeHistoire] = useState(false);
  const [chapitreIndex, setChapitreIndex] = useState(0);
  const [annoncePremier, setAnnoncePremier] = useState(false);
  const [interlude, setInterlude] = useState(false);
  const deckCampagneRef = useRef(null);
  const musiqueMobaRef = useRef(null);
  useEffect(() => {
    const musique = new RpgConqueteMusic();
    musiqueMobaRef.current = musique;
    return () => { musique.destroy(); musiqueMobaRef.current = null; };
  }, []);
  useEffect(() => {
    musiqueMobaRef.current?.setVolume(volumeMusique);
    musiqueMobaRef.current?.setMuted(!sonActif);
  }, [volumeMusique, sonActif]);
  useEffect(() => {
    const musique = musiqueMobaRef.current;
    // Le master annonce déjà le plateau suivant : sa musique accompagne le
    // portrait, puis reste la même lorsque le nouveau duel s'ouvre.
    const plateauMusical = annoncePremier ? MOBA_HISTOIRE[0].plateau.musique
      : interlude && modeHistoire ? MOBA_HISTOIRE[chapitreIndex + 1]?.plateau.musique ?? plateauMoba.musique
        : plateauMoba.musique;
    musique?.setPlateau(plateauMusical);
    if (etape === 'choix' && !annoncePremier) musique?.stop();
    else if (sonActif && !document.hidden) void musique?.start();
    else musique?.pause();
  }, [plateauMoba, etape, sonActif, interlude, modeHistoire, chapitreIndex, annoncePremier]);
  useEffect(() => {
    const surVisibilite = () => {
      if (document.hidden || !sonActif || (etape === 'choix' && !annoncePremier)) musiqueMobaRef.current?.pause();
      else void musiqueMobaRef.current?.start();
    };
    document.addEventListener('visibilitychange', surVisibilite);
    return () => document.removeEventListener('visibilitychange', surVisibilite);
  }, [etape, sonActif, annoncePremier]);
  const [decksPersonnalises, setDecksPersonnalises] = useState({ joueur: null, sorcier: null });
  const [edition, setEdition] = useState(null);
  const [confirmerSortie, setConfirmerSortie] = useState(false);
  const [parametresOuverts, setParametresOuverts] = useState(false);
  const [pageMain, setPageMain] = useState(0);
  const [pageJournal, setPageJournal] = useState(0);
  const [vueJournal, setVueJournal] = useState('texte');
  const [cimetiere, setCimetiere] = useState(null);
  const selectionAscension = useReserveAscension();
  const reserveAscensionOuverte = selectionAscension.cote;
  const ouvrirReserveAscension = (cote, bouton) => selectionAscension.ouvrir(duel, cote, bouton);
  useEffect(() => { selectionAscension.fermer(); }, [duel, selectionAscension.fermer]);
  const mulliganSide = 'joueur';
  const [mulliganIndices, setMulliganIndices] = useState([]);
  const [erreur, setErreur] = useState('');
  const [prixLane, setPrixLane] = useState(null);
  const [cibleSortPrimaire, setCibleSortPrimaire] = useState(null);
  const [iaBloquee, setIaBloquee] = useState(false);
  const [events, setEvents] = useState([]);
  const [apercu, setApercu] = useState(null);
  const [combatFx, setCombatFx] = useState({});
  const [retoursCombat, ajouterRetourCombat, effacerRetoursCombat] = useEffetsTemporairesMoba(1500);
  const [ripostesVisuelles, ajouterRipostes, effacerRipostes] = useEffetsTemporairesMoba(800);
  const [projectilesVisuels, ajouterProjectiles, effacerProjectiles] = useEffetsTemporairesMoba(DUREE_PROJECTILES_COMBAT);
  const [signaturesVisuelles, ajouterSignatures, effacerSignatures] = useEffetsTemporairesMoba(1000);
  const [tonnerresVisibles, ajouterTonnerres, effacerTonnerres] = useEffetsTemporairesMoba(DUREE_TONNERRE);
  const [coupsVisibles, ajouterCoups, effacerCoups] = useEffetsTemporairesMoba(DUREE_COUPS);
  const [mortsVisibles, ajouterMorts, effacerMorts] = useEffetsTemporairesMoba(DUREE_MORTS);
  const [chocsVisuels, ajouterChocs, effacerChocs] = useEffetsTemporairesMoba(700);
  const [secousseEcran, ajouterSecousseEcran, effacerSecousseEcran] = useEffetsTemporairesMoba(900);
  const sequenceSecousse = useRef(0);
  const combatFeedback = rpgMobaFusionnerFeedback(retoursCombat);
  const [impactsIndividuels, ajouterImpactIndividuel, effacerImpactsIndividuels] = useEffetsTemporairesMoba(1200);
  const [poidsVisibles, ajouterPoids, effacerPoids] = useEffetsTemporairesMoba(DUREE_POIDS);
  const [sortFx, setSortFx] = useState({});
  const [paradesVisuelles, ajouterParades, effacerParades] = useEffetsTemporairesMoba(1200);
  const afficherSortFx = (fx) => {
    setSortFx(fx);
    ajouterParades(Object.fromEntries(Object.entries(fx).filter(([, effet]) => effet.bouclier).map(([id, effet]) => [id, effet.bouclier])));
  };
  const [annonceSort, setAnnonceSort] = useState(null);
  const [annoncesApercues, setAnnoncesApercues] = useState([]);
  const retourAnnonceRef = useRef(null);
  const boutonRevoirAnnonce = useRef(null);
  const focusRetourAnnonce = useRef(false);
  const [soinsVoiesEtat, setSoinsVoiesEtat] = useState({ events: [], token: 0 });
  const soinsVoies = soinsVoiesEtat.events;
  const setSoinsVoies = (events) => setSoinsVoiesEtat((old) => ({ events, token: old.token + 1 }));
  const [soinsCreatures, ajouterSoinsCreatures, effacerSoinsCreatures] = useEffetsTemporairesMoba(1400);
  const [boucliersAjoutes, ajouterBoucliers, effacerBoucliers] = useEffetsTemporairesMoba(1200);
  // L'entrée ne se montre qu'après l'éventuel rituel de sacrifice.
  const [entreesVisuelles, ajouterEntrees, effacerEntrees] = useEffetsTemporairesMoba(3000);
  const [conquetesVisuelles, ajouterConquetes, effacerConquetes] = useEffetsTemporairesMoba(1500);
  const [sortiesVisuelles, ajouterSorties, effacerSorties] = useEffetsTemporairesMoba(1800);
  const [mouvementsCartes, ajouterMouvementsCartes, effacerMouvementsCartes] = useEffetsTemporairesMoba(1500);
  const duelCartesPrecedent = useRef(null);
  const sequenceCartes = useRef(0);
  // Le moteur émet les mouvements, et non la différence de tailles de main :
  // jouer un sort ou placer une créature ne doit jamais ressembler à une défausse.
  useEffect(() => {
    const evenements = rpgConsommerPresentations(duel);
    if (duelCartesPrecedent.current !== duel) {
      duelCartesPrecedent.current = duel;
      effacerMouvementsCartes();
      return; // distribution initiale / nouvelle partie, sans trajectoire
    }
    if (!evenements.length || etape === 'choix' || etape === 'mulligan') return;
    const plateau = document.querySelector('.moba');
    if (!plateau) return;
    const nouveaux = {};
    rpgMobaMouvementsCartes(evenements).forEach((event, index) => {
      const piles = plateau.querySelector(`.moba__piles--${event.cote}`);
      const paquet = piles?.querySelector('.rpg-card-pile--deck .rpg-card-pile__stack, .rpg-card-pile--deck, [data-moba-pile="deck"]');
      const cimetiere = piles?.querySelector('.rpg-card-pile--graveyard .rpg-card-pile__stack, .rpg-card-pile--graveyard, [data-moba-pile="cimetiere"]');
      const main = plateau.querySelector(event.cote === 'joueur' ? '.moba__hand-cards' : '.rpg-hidden-hand__cards, .moba__hidden-hand > div');
      const source = event.type === 'defausse' ? main : paquet;
      const cible = event.type === 'defausse' ? cimetiere : main;
      const trajet = rpgMobaTrajetCarte(source?.getBoundingClientRect(), cible?.getBoundingClientRect());
      if (!trajet) return;
      nouveaux[++sequenceCartes.current] = {
        ...event, ...trajet, delai: Math.min(index, 5) * 110,
        indexMain: event.cote === 'joueur' && event.type !== 'defausse' ? duel.joueur.main.lastIndexOf(event.carteId) : -1,
      };
    });
    ajouterMouvementsCartes(nouveaux);
  });
  const [retoursExil, ajouterRetoursExil, effacerRetoursExil] = useEffetsTemporairesMoba(1400);
  const [fantomes, setFantomes] = useState([]);
  const [cerclesSacrifice, setCerclesSacrifice] = useState([]);
  // La résolution reste en attente jusqu'à la disparition de tous les cercles.
  const rituelSacrificeRef = useRef(null);
  const finirRituelSacrifice = () => {
    const rituel = rituelSacrificeRef.current;
    if (!rituel) return;
    rituelSacrificeRef.current = null;
    setCerclesSacrifice([]);
    rituel.resoudre();
  };
  const terminerCercleMoba = (effectId) => {
    const rituel = rituelSacrificeRef.current;
    if (!rituel) { setCerclesSacrifice((old) => old.filter((item) => item.effectId !== effectId)); return; }
    if (!rituel.attendus.has(effectId)) return;
    rituel.termines.add(effectId);
    if (rituel.termines.size === rituel.attendus.size) finirRituelSacrifice();
  };
  const [glissement, setGlissement] = useState(null);
  const glissementRef = useRef(null);
  const toucherGlisseRef = useRef(null);
  const terrainRef = useRef(null);
  useRpgTracesDragon(duel, etape !== 'choix' && etape !== 'mulligan', terrainRef);
  const glitchsArrivee = useRpgGlitchArrivee(duel, etape !== 'choix' && etape !== 'mulligan', terrainRef, onPlaySfx,
    duel, cerclesSacrifice.map(effet => effet.entiteArriveeId).filter(Boolean));
  const appuiLong = useRef(null);
  const sourceApercu = useRef(null);
  const focusApercu = useRef(null);
  const retourFocusApercu = useRef(false);
  const annulerAppuiLong = () => { appuiLong.current?.(); appuiLong.current = null; };
  useEffect(() => () => { rituelSacrificeRef.current = null; toucherGlisseRef.current?.(); appuiLong.current?.(); sourceApercu.current?.removeAttribute('data-apercu-source'); }, []);
  const ouvrirApercu = (carteId, entity, source) => {
    if (!rendu?.ApercuCarteAppuiLong || !cardById(carteId)) return;
    onFermerApercuRapide?.();
    sourceApercu.current?.removeAttribute('data-apercu-source');
    sourceApercu.current = source;
    source?.setAttribute('data-apercu-source', '');
    focusApercu.current = source?.contains(document.activeElement) ? document.activeElement : (source?.querySelector('.moba__inspect, button:not(:disabled)') ?? source);
    const face = source?.matches('[data-card-id]') ? source : source?.querySelector('.rpg-card[data-card-id]');
    let entiteVisuelle = null;
    try { entiteVisuelle = face?.dataset.apercuEntite ? JSON.parse(face.dataset.apercuEntite) : null; } catch { /* Aucune face de table. */ }
    setApercu({ carteId, entity, entiteVisuelle, dansMain: Boolean(source?.closest('.moba__hand')), armes: (face?.dataset.armes ?? '').split(' ').filter(Boolean), effetsEpuises: (face?.dataset.effetsEpuises ?? '').split(' ').filter(Boolean) });
  };
  const fermerApercu = () => {
    sourceApercu.current?.removeAttribute('data-apercu-source');
    sourceApercu.current = null;
    retourFocusApercu.current = true;
    setApercu(null);
  };
  useEffect(() => {
    if (!apercu && retourFocusApercu.current) {
      retourFocusApercu.current = false;
      focusApercu.current?.focus({ preventScroll: true });
      focusApercu.current = null;
    }
  }, [apercu]);
  const interactionsApercu = (carteId, entity = null) => ({
    tabIndex: rendu?.ApercuCarteAppuiLong ? 0 : undefined,
    role: rendu?.ApercuCarteAppuiLong ? 'group' : undefined,
    'aria-label': rendu?.ApercuCarteAppuiLong ? `${entity?.name ?? cardById(carteId)?.name ?? carteId}, fiche par la touche I` : undefined,
    onKeyDownCapture: (event) => {
      if (event.target.closest?.('[data-arme-equipee]')) return;
      if (event.key.toLowerCase() !== 'i' || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault(); ouvrirApercu(carteId, entity, event.currentTarget);
    },
    onContextMenu: (event) => {
      event.preventDefault(); annulerAppuiLong();
      const arme = event.target.closest?.('[data-arme-equipee]');
      ouvrirApercu(arme?.dataset.armeEquipee ?? carteId, arme ? null : entity, arme ?? event.currentTarget);
    },
    onPointerDownCapture: (event) => {
      if (event.target.closest?.('[data-arme-equipee]')) return;
      if (!peutDemarrerAppuiLong(event)) return;
      annulerAppuiLong();
      appuiLong.current = startRpgLongPress(event, { source: event.currentTarget, onTrigger: ({ source }) => { toucherGlisseRef.current?.(); toucherGlisseRef.current = null; ouvrirApercu(carteId, entity, source); } });
    },
  });
  const sequenceFx = useRef(0);
  // « Attaquer avec tous » : file des combats individuels restant à déclarer.
  const fileAttaqueTousRef = useRef([]);
  const tourAttaqueTousRef = useRef(null);
  // Un même effet peut soigner à la fois une voie et plusieurs créatures.
  const soinSonJoue = useRef(false);
  const jouerSonSoin = () => {
    if (!soinSonJoue.current) { soinSonJoue.current = true; onPlaySfx?.('soin_vie'); }
  };
  // Consume the engine's per-duel audio journals once after each render. This
  // includes scheduled Tenacité returns and does not expose the AI hand.
  useEffect(() => {
    const arrivees = rpgConsommerArriveesCreature(duel);
    const navires = rpgConsommerArriveesNavire(duel);
    const pirates = rpgConsommerArriveesPirate(duel);
    const nains = rpgConsommerArriveesDwarf(duel);
    if (arrivees.length || navires.length || pirates.length || nains.length) onArriveesAudio?.({ arrivees, navires, pirates, nains });
    const entrees = arrivees.filter((event) => duel[event.cote]?.creatures.some((entity) => entity.id === event.entityId));
    const retours = entrees.filter((event) => event.origine === 'retour-exil');
    if (retours.length) {
      ajouterRetoursExil(Object.fromEntries(retours.map((event) => {
        const entity = duel[event.cote].creatures.find((item) => item.id === event.entityId);
        const lane = duel.moba.lanes.find((item) => item.slots[event.cote].includes(event.entityId));
        return [event.entityId, { name: entity.name, cardId: entity.carteId, side: event.cote, exilEntityId: event.exilEntityId,
          laneId: lane?.id ?? entity.mobaLane, slot: lane?.slots[event.cote].indexOf(event.entityId) ?? -1 }];
      })));
    }
    if (entrees.length && !rpgAnimationsReduites()) {
      const token = ++sequenceFx.current;
      ajouterEntrees(Object.fromEntries(entrees.map((event) => [event.entityId, { token, origine: event.origine }])));
    }
    const soins = rpgMobaSoinsCreatures(rpgConsommerSoins(duel), duel);
    if (Object.keys(soins).length) {
      const token = ++sequenceFx.current;
      ajouterSoinsCreatures(Object.fromEntries(Object.entries(soins).map(([id, montant]) => [id, { montant, token }])));
      jouerSonSoin();
    }
    soinSonJoue.current = false;
  });
  useEffect(() => {
    for (const id of duel.joueur.main) onPreloadVoice?.(id);
  }, [duel, version, onPreloadVoice]);
  const boutonParametres = useRef(null);
  const retourFocusParametres = useRef(false);
  const fermerParametres = () => { retourFocusParametres.current = true; setParametresOuverts(false); };
  useEffect(() => {
    if (!parametresOuverts && retourFocusParametres.current) {
      retourFocusParametres.current = false;
      boutonParametres.current?.focus({ preventScroll: true });
    }
  }, [parametresOuverts]);
  const clavierParametres = (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); fermerParametres(); return; }
    if (event.key !== 'Tab') return;
    const elements = [...event.currentTarget.querySelectorAll('button:not(:disabled), input:not(:disabled)')];
    const premier = elements[0], dernier = elements[elements.length - 1];
    if (premier && event.shiftKey && document.activeElement === premier) { event.preventDefault(); dernier.focus(); }
    else if (dernier && !event.shiftKey && document.activeElement === dernier) { event.preventDefault(); premier.focus(); }
  };
  const boutonQuitter = useRef(null);
  const boutonCimetiere = useRef(null);
  const retourFocusCimetiere = useRef(false);
  const ouvrirCimetiere = (side, event) => { boutonCimetiere.current = event.currentTarget; setCimetiere(side); };
  const fermerCimetiere = () => { retourFocusCimetiere.current = true; setCimetiere(null); };
  useEffect(() => {
    if (!cimetiere && retourFocusCimetiere.current) {
      retourFocusCimetiere.current = false;
      boutonCimetiere.current?.focus();
    }
  }, [cimetiere]);
  const retourFocusSortie = useRef(false);
  const fermerConfirmation = () => { retourFocusSortie.current = true; setConfirmerSortie(false); };
  useEffect(() => {
    if (!confirmerSortie && retourFocusSortie.current) {
      retourFocusSortie.current = false;
      boutonQuitter.current?.focus();
    }
  }, [confirmerSortie]);
  useEffect(() => {
    if (!onBackRef) return undefined;
    const retour = () => {
      if (apercu) fermerApercu();
      else if (parametresOuverts) fermerParametres();
      else if (reserveAscensionOuverte) selectionAscension.retour();
      else if (cimetiere) fermerCimetiere();
      else if (confirmerSortie) fermerConfirmation();
      else if (retourAnnonceRef.current) retourAnnonceRef.current();
      else if (edition) setEdition(null);
      else if (annoncePremier) { setAnnoncePremier(false); if (etape === 'choix') setModeHistoire(false); }
      else if (etape === 'choix' || (Boolean(duel.moba.winner || duel.fin?.gagnant || duel.fin?.nul) && !interlude)) onQuitter();
      else if (interlude) setInterlude(false);
      else setConfirmerSortie(true); // Ne pas détruire une partie en cours sans confirmation.
      return true;
    };
    onBackRef.current = retour;
    return () => { if (onBackRef.current === retour) onBackRef.current = null; };
  }, [onBackRef, apercu, parametresOuverts, cimetiere, reserveAscensionOuverte, confirmerSortie, edition, etape, onQuitter, duel, interlude, annoncePremier]);
  const clavierConfirmation = (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); fermerConfirmation(); return; }
    if (event.key !== 'Tab') return;
    const boutons = [...event.currentTarget.querySelectorAll('button:not(:disabled)')];
    if (!boutons.length) return;
    const actif = event.currentTarget.ownerDocument.activeElement;
    if (event.shiftKey && actif === boutons[0]) { event.preventDefault(); boutons[boutons.length - 1].focus(); }
    else if (!event.shiftKey && actif === boutons[boutons.length - 1]) { event.preventDefault(); boutons[0].focus(); }
  };
  useEffect(() => {
    if (!Object.keys(combatFx).length) return undefined;
    const timer = window.setTimeout(() => setCombatFx({}), dureeAnimation(900));
    return () => window.clearTimeout(timer);
  }, [combatFx]);
  useEffect(() => {
    if (!Object.keys(sortFx).length) return undefined;
    const timer = window.setTimeout(() => setSortFx({}), dureeAnimation(900));
    return () => window.clearTimeout(timer);
  }, [sortFx]);
  useEffect(() => {
    if (!annonceSort) return undefined;
    const timer = window.setTimeout(() => setAnnonceSort(null), dureeAnimation(2400));
    return () => window.clearTimeout(timer);
  }, [annonceSort]);
  useEffect(() => {
    if ((!events.length && !soinsVoies.length)) return undefined;
    const timer = window.setTimeout(() => { setEvents([]); setSoinsVoies([]); }, dureeAnimation(900));
    return () => window.clearTimeout(timer);
  }, [events, soinsVoies]);
  useEffect(() => {
    if (!fantomes.length) return undefined;
    const timer = window.setTimeout(() => setFantomes([]), dureeAnimation(1200));
    return () => window.clearTimeout(timer);
  }, [fantomes]);
  useEffect(() => {
    if (!cerclesSacrifice.length) return undefined;
    // Secours si animationend ne se déclenche pas (onglet masqué, iframe).
    const rituel = rituelSacrificeRef.current;
    const timer = window.setTimeout(() => {
      // Une minuterie ancienne ne doit jamais terminer un rituel plus récent.
      if (rituel && rituelSacrificeRef.current === rituel) finirRituelSacrifice();
      else if (!rituel && !rituelSacrificeRef.current) setCerclesSacrifice([]);
    }, rpgAnimationsReduites()
      ? SACRIFICE_ANIMATION.reduit
      : dureeAnimation(SACRIFICE_ANIMATION.cercle + SACRIFICE_ANIMATION.secours));
    return () => window.clearTimeout(timer);
  }, [cerclesSacrifice]);
  const actif = duel.tour;
  const defenseur = autre(actif);
  const fini = Boolean(duel.moba.winner || duel.fin?.gagnant || duel.fin?.nul);
  const vainqueur = duel.moba.winner ?? duel.fin?.gagnant ?? (duel.fin?.nul ? 'nul' : null);
  const prochainChapitre = modeHistoire ? prochainChapitreMoba(chapitreIndex, vainqueur) : null;
  const chapitreAnnonce = annoncePremier ? MOBA_HISTOIRE[0] : fini && interlude ? prochainChapitre : null;
  // Le tour appartient toujours au même camp pendant les fenêtres de réponse.
  // Observer le duel et son camp, pas l'étape d'interaction, évite les doublons.
  const partieCommencee = etape !== 'choix' && etape !== 'mulligan' && !fini;
  const [annonceTour, setAnnonceTour] = useState(null);
  const tourAnnonceRef = useRef({ duel: null, camp: null });
  const sequenceTourRef = useRef(0);
  const dureeAnnonceTour = rendu?.dureeAnnonceTour ?? 1500;
  useEffect(() => {
    if (!partieCommencee || !actif) {
      setAnnonceTour(null);
      return;
    }
    if (tourAnnonceRef.current.duel === duel && tourAnnonceRef.current.camp === actif) return;
    tourAnnonceRef.current = { duel, camp: actif };
    setAnnonceTour({ duel, camp: actif, numeroTour: rpgNumeroTour(duel), token: ++sequenceTourRef.current });
  }, [duel, actif, partieCommencee]);
  useEffect(() => {
    if (!annonceTour) return undefined;
    const timer = window.setTimeout(() => setAnnonceTour((courant) => courant?.token === annonceTour.token ? null : courant), dureeAnnonceTour);
    return () => window.clearTimeout(timer);
  }, [annonceTour, dureeAnnonceTour]);
  const annonceTourVisible = partieCommencee && annonceTour?.duel === duel && annonceTour.camp === actif ? annonceTour : null;
  const sonFinJoue = useRef(null);
  useEffect(() => {
    if (!fini || !['joueur', 'sorcier'].includes(vainqueur) || sonFinJoue.current === duel) return;
    sonFinJoue.current = duel;
    onPlaySfx?.(vainqueur === 'joueur' ? 'victoire' : 'defaite');
  }, [duel, fini, vainqueur, onPlaySfx]);
  const camp = duel[actif];
  const defausse = duel.defausseEnAttente?.restant ?? 0;
  const recherche = duel.mobaRechercheEnAttente;
  const site = !fini ? duel.siteEnAttente : null;
  const ciblesSite = new Set(site ? rpgMobaCiblesSite(duel, site.cote) : []);
  const destruction = !fini ? duel.destructionsEnAttente?.[0] : null;
  const ciblesDestruction = new Set(destruction ? rpgMobaCiblesDestruction(duel, destruction.cote) : []);
  const arriveeSide = duel.arriveeEnAttente?.cote ?? actif;
  const repondant = etape === 'reponse-creature' && duel.mobaCreatureEnAttente ? autre(duel.mobaCreatureEnAttente.cote)
    : etape === 'reponse-arrivee' && duel.effetCreatureEnAttente ? autre(duel.effetCreatureEnAttente.cote) : defenseur;
  const mainSide = destruction ? destruction.cote : defausse ? duel.defausseEnAttente.cote : etape === 'arrivee' ? arriveeSide : (['blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) ? repondant : actif);
  const campMain = duel[mainSide];
  // La main affichée reste celle du joueur, même lorsque l'IA a la main.
  // mainSide désigne uniquement le camp autorisé à agir/répondre.
  const campMainVisible = duel.joueur;
  const poidsLie = carte === 'le-poids' && lienSatisfait(cardById('le-poids'), campMain.creatures);
  const nombrePagesMain = Math.max(1, Math.ceil(campMainVisible.main.length / TAILLE_PAGE_MAIN));
  const pageMainVisible = Math.min(pageMain, nombrePagesMain - 1);
  const debutPageMain = pageMainVisible * TAILLE_PAGE_MAIN;
  const cartesMainPage = campMainVisible.main.slice(debutPageMain, debutPageMain + TAILLE_PAGE_MAIN);
  const receptionsMain = Object.values(mouvementsCartes).filter((mouvement) => mouvement.indexMain >= 0
    && campMainVisible.main[mouvement.indexMain] === mouvement.carteId);
  const receptionHorsPage = receptionsMain.find((mouvement) => Math.floor(mouvement.indexMain / TAILLE_PAGE_MAIN) !== pageMainVisible);
  const lignesJournal = duel.log.slice(-12).reverse();
  const echangesJournal = (duel.combatFeed ?? []).slice(-12).reverse();
  const contenuJournal = vueJournal === 'combat' && rendu?.CombatFeedEvent ? echangesJournal : lignesJournal;
  const pagesJournal = Math.max(1, Math.ceil(contenuJournal.length / 2));
  const pageJournalVisible = Math.min(pageJournal, pagesJournal - 1);
  useEffect(() => {
    setPageMain((page) => Math.min(page, nombrePagesMain - 1));
  }, [nombrePagesMain]);
  const getEntity = (side, id) => duel[side].creatures.find((e) => e.id === id);
  const rattachement = duel.moba.centerJoined;
  const scores = Object.fromEntries(['joueur', 'sorcier'].map((side) => [side, duel.moba.lanes.filter((lane) => lane.conqueredBy === side).length]));
  const decksPersonnels = decksMaison.map(rpgMobaDeckMaison);
  // Les cinq listes de départ sont proposées en premier ; les decks maison
  // restent disponibles tels qu'ils ont été sauvegardés.
  const decksDuJoueur = [...MOBA_DECKS, ...decksPersonnels];
  const deckPour = (side) => side === 'sorcier' ? (deckSorcier ?? MOBA_DECKS[0])
    : decksPersonnalises.joueur ?? (deckJoueur === null
      ? decksPersonnels.find((deck) => rpgMobaValiderDeck(deck).ok) ?? MOBA_DECKS[0]
      : decksDuJoueur.find((deck) => deck.id === deckJoueur)) ?? null;
  const validationDeckJoueur = deckPour('joueur') ? rpgMobaValiderDeck(deckPour('joueur')) : { ok: false, raison: 'Choisissez ou créez un deck compatible.' };
  const choisirDeck = (id) => {
    setDeckJoueur(id);
    setDecksPersonnalises((decks) => ({ ...decks, joueur: null }));
  };
  const afficherResultat = (res) => {
    setErreur(res.ok ? '' : (message[res.raison] ?? `Action refusée (${res.raison}).`));
    if (!res.ok && iaAgit) setIaBloquee(true);
    redraw();
    return res.ok;
  };
  // The engine's destruction journal distinguishes real deaths from returns
  // to hand and conquest exiles. Capture lane/slot before each mutation; the
  // visual overlay never occupies a slot or changes the authoritative state.
  const instantaneDestructions = () => ({
    position: rpgNombreDestructions(duel),
    blessures: rpgNombreBlessures(duel),
    animationSeq: Number(duel.combatAnimationSeq) || 0,
    positions: rpgAnimationsReduites() ? null : rpgMobaPositionsContreAttaque(terrainRef.current),
    renvois: rpgRenvoisEnMain(duel).length,
    exils: rpgExils(duel).length,
    voies: duel.moba.lanes.map(({ id, active }) => ({ id, active })),
    cartes: duel.moba.lanes.flatMap((lane) => ['joueur', 'sorcier'].flatMap((side) =>
      lane.slots[side].flatMap((id, slot) => {
        const entity = id && getEntity(side, id);
        return entity ? [{ entityId: id, cardId: entity.carteId, name: entity.name, laneId: lane.id, side, slot, gelee: entity.gelToursRestants > 0, bouclier: entity.bouclier, bouclierLumiere: entity.bouclierLumiere, ecu: estDefenseur(entity), face: cardArtSurTable(entity, 1),
          faceAvantImpact: instantaneCarteOrbe(terrainRef.current?.querySelector(`[data-moba-entity="${id}"] .rpg-card, [data-moba-entity="${id}"] button`), terrainRef.current),
        }] : [];
      }))),
  });
  const montrerDestructions = (avant, impactCombat = false, sacrificeIds = [], entiteArriveeId = null, sacrificesDejaAnimes = false, contactOrbe = false) => {
    if (!contactOrbe && impactOrbe.differer((duel.combatAnimations ?? []).filter(e => e.id > avant.animationSeq), avant.cartes,
      () => {
        const tirs = rpgMobaProjectiles(avant, duel).filter(t => t.variante === 'orbe-chaos');
        if (!tirs.length) return false;
        ajouterProjectiles(Object.fromEntries(tirs.map(effet => [`${++sequenceFx.current}-${effet.id}`, effet])));
        return true;
      },
      () => montrerDestructions(avant, impactCombat, sacrificeIds, entiteArriveeId, sacrificesDejaAnimes, true),
    )) return;
    if ((duel.combatAnimations ?? []).some((event) => event.id > avant.animationSeq && event.type === 'foudre-activation')) onPlaySfx?.('foudre_marteau');
    // Une créature tuée par un effet part avec son élément : ni roue ni lame.
    const elementsMorts = rpgMobaElementsMorts(avant, duel);
    if (!rpgAnimationsReduites()) {
      const ripostes = rpgMobaCiblesContreAttaque(avant, duel);
      ajouterRipostes(Object.fromEntries(ripostes.map((effet) => [`${++sequenceFx.current}-${effet.id}`, effet])));
      const tirs = rpgMobaProjectiles(avant, duel).filter(t => !contactOrbe || t.variante !== 'orbe-chaos');
      ajouterProjectiles(Object.fromEntries(tirs.map((effet) => [`${++sequenceFx.current}-${effet.id}`, effet])));
      const signatures = rpgMobaSignatures(avant, duel, rpgBlessuresDepuis(duel, avant.blessures));
      ajouterTonnerres(Object.fromEntries(rpgMobaTonnerres(avant, duel, signatures).map((effet) => [`${++sequenceFx.current}-tonnerre`, effet])));
      const coups = rpgMobaCoups(avant, duel);
      if (coups) ajouterCoups({ [`${++sequenceFx.current}-coups`]: coups });
      ajouterSignatures(Object.fromEntries(signatures.filter((effet) => effet.type !== 'foudre' && !elementsMorts.has(effet.entityId)).map((effet) => [`${++sequenceFx.current}-${effet.type}-${effet.entityId}`, effet])));
    }
    const sorties = rpgMobaSorties(avant, rpgRenvoisEnMain(duel), rpgExils(duel), duel)
      .filter((item) => !sacrificeIds.includes(item.entityId)
        || (!sacrificesDejaAnimes && (rpgAnimationsReduites() || !rendu?.CercleMagique)));
    if (sorties.length) {
      if (sorties.some((item) => item.variante === 'eau')) onPlaySfx?.('creature_return');
      if (sorties.some((item) => item.variante === 'exil')) onPlaySfx?.('cold_wind');
      ajouterSorties(Object.fromEntries(sorties.map((item) => {
        const effectId = `sortie-${++sequenceFx.current}-${item.entityId}`;
        return [effectId, { ...item, effectId, relatifAuSlot: true }];
      })));
    }
    const conquetes = rpgMobaNouvellesConquetes(avant, duel.moba);
    if (conquetes.length && !rpgAnimationsReduites()) {
      const token = ++sequenceFx.current;
      ajouterConquetes(Object.fromEntries(conquetes.map(({ laneId, side }) => [laneId, { side, token }])));
    }
    const protections = rpgMobaBoucliersAjoutes(avant, duel);
    if (protections.length) {
      const token = ++sequenceFx.current;
      ajouterBoucliers(Object.fromEntries(protections.map((id) => [id, token])));
    }
    // Une invocation résolue peut sacrifier une ou deux cartes, y compris
    // celles de l'IA après une fenêtre de réponse. Le cercle utilise leurs
    // cases d'avant la mutation et ne rejoue pas le fantôme de mort ordinaire.
    const victimes = !sacrificesDejaAnimes && !rpgAnimationsReduites() && rendu?.CercleMagique
      ? victimesSacrificeSurVoies(avant, sacrificeIds).map((entite) => ({
        ...entite, entiteArriveeId,
        effectId: `invocation-moba-${++sequenceFx.current}-${entite.entityId}`,
      })) : [];
    if (victimes.length) setCerclesSacrifice((old) => [...old, ...victimes]);
    const idsAnimes = new Set(sacrificesDejaAnimes ? sacrificeIds : victimes.map((entite) => entite.entityId));
    const evenements = rpgDestructionsDepuis(duel, avant.position);
    const disparues = evenements.flatMap((event) => {
      const carteAvant = avant.cartes.find((item) => item.entityId === event.entityId);
      if (!carteAvant || idsAnimes.has(event.entityId) || sorties.some((sortie) => sortie.entityId === event.entityId)
        || duel[carteAvant.side].creatures.some((item) => item.id === event.entityId)) return [];
      return [{ ...carteAvant, pleinEmplacement: true, impactCombat, mortElement: elementsMorts.get(event.entityId) ?? null, bruleeParBraise: event.sourceElements.includes('braise'), effectId: `${++sequenceFx.current}-${event.entityId}` }];
    });
    if (!disparues.length && !victimes.length) return;
    onPlaySfx?.(disparues.some((item) => item.bruleeParBraise) ? 'flame_gust' : 'destruction_hit');
    if (rpgAnimationsReduites()) return;
    const morts = rpgMobaMorts(avant, duel, disparues, elementsMorts);
    if (morts) ajouterMorts({ [`${++sequenceFx.current}-morts`]: morts });
    setFantomes((old) => [...old, ...disparues]);
  };
  const confirmerMulligan = () => {
    const result = rpgMobaMulligan(duel, mulliganSide, mulliganIndices);
    if (!afficherResultat(result)) return;
    setMulliganIndices([]);
    const ia = rpgMobaMulligan(duel, 'sorcier', choisirMulliganIA(duel, 'sorcier'));
    if (!afficherResultat(ia)) return;
    setEtape('tour');
  };
  const finTour = () => {
    const avantDestructions = instantaneDestructions();
    const result = rpgMobaTerminerTour(duel, actif);
    if (!afficherResultat(result)) return;
    montrerDestructions(avantDestructions);
    setCarte(null); setAttaquants([]); setCiblesRapides({}); setCibleRapideEnCours(null); setBlocages({}); setCible(null); setEvents([]);
    if (result.reponse) setEtape('fin');
  };
  const choisirCibleSite = (id) => {
    if (!site || destruction || !ciblesSite.has(id)) return;
    const decksAvant = ['joueur', 'sorcier'].map((side) => duel[side].deck.length);
    const avantDestructions = instantaneDestructions();
    const result = rpgMobaResoudreSite(duel, site.cote, id);
    if (!afficherResultat(result)) return;
    montrerDestructions(avantDestructions);
    if (['joueur', 'sorcier'].some((side, index) => duel[side].deck.length < decksAvant[index])) onPlaySfx?.('card_draw');
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.healingEvents?.length) setSoinsVoies(result.healingEvents);
  };
  const choisirCibleDestruction = (id) => {
    if (!destruction || !ciblesDestruction.has(id)) return;
    const avantDestructions = instantaneDestructions();
    const avant = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.map((entity) => ({ entity, pv: entity.pv, bouclier: entity.bouclier })));
    const debutBlessures = rpgNombreBlessures(duel);
    const result = rpgMobaResoudreDestruction(duel, destruction.cote, id);
    if (!afficherResultat(result)) return;
    montrerDestructions(avantDestructions);
    const token = ++sequenceFx.current;
    const fx = {};
    const blesses = new Set(rpgBlessuresDepuis(duel, debutBlessures).filter((b) => b.recus > 0).map((b) => b.entityId));
    for (const { entity, pv, bouclier } of avant) {
      if (entity.pv < pv) fx[entity.id] = { action: { type: 'hit', token, impactVerifie: blesses.has(entity.id) } };
      if (bouclier > 0 && !entity.bouclier) fx[entity.id] = { ...fx[entity.id], bouclier: { montant: bouclier, token } };
    }
    afficherSortFx(fx);
    if (Object.values(fx).some((item) => item.bouclier)) onPlaySfx?.('weapon_break');
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.healingEvents?.length) { setSoinsVoies(result.healingEvents); if (result.healingEvents.some((event) => event.healing > 0)) jouerSonSoin(); }
    if (result.drawEvents?.length) onPlaySfx?.('card_draw');
    if (duel.arriveeEnAttente?.retour) setEtape('arrivee');
    if (result.effetEnAttente) setEtape('reponse-arrivee');
    const reponseImbriquee = Boolean(duel.mobaCreatureEnAttente?.embuscadeCombat || duel.mobaCreatureEnAttente?.embuscadeSuspendue || duel.mobaEmbuscadeArrivee);
    if (etape === 'blocage' || reponseImbriquee) {
      const survivants = duel.combatDeclare?.attaquants ?? [];
      setAttaquants(survivants);
      setCiblesRapides(duel.combatDeclare?.ciblesAttaque ?? {});
      setCible((old) => survivants.includes(old) ? old : survivants[0] ?? null);
      setBlocages((old) => Object.fromEntries(Object.entries(old).filter(([attaquant]) => survivants.includes(attaquant))
        .map(([attaquant, ids]) => [attaquant, ids.filter((bloqueur) => duel[defenseur].creatures.some((entity) => entity.id === bloqueur))])));
      if (result.combatTermine && !reponseImbriquee && !result.effetEnAttente) setEtape('tour');
    }
  };
  const passerFinTour = () => {
    const positionJournal = duel.log.length;
    const avantDestructions = instantaneDestructions();
    const lumieresAvant = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.filter((entity) => entity.bouclierLumiere));
    const result = rpgMobaPasserFinDeTour(duel, defenseur);
    if (!afficherResultat(result)) return;
    montrerDestructions(avantDestructions);
    const lumieresBrisees = lumieresAvant.filter((entity) => !entity.bouclierLumiere);
    if (lumieresBrisees.length) {
      const token = ++sequenceFx.current;
      afficherSortFx(Object.fromEntries(lumieresBrisees.map((entity) => [entity.id, { bouclier: { montant: 1, token, lumiere: true } }])));
      onPlaySfx?.('weapon_break');
    }
    if (result.healingEvents?.length) { setSoinsVoies(result.healingEvents); if (result.healingEvents.some((event) => event.healing > 0)) jouerSonSoin(); }
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.drawEvents?.length || duel.log.slice(positionJournal).some((line) => line.includes('Trésor de Lima') && line.includes('est découvert') && !line.includes('piochez 0 carte') && !line.includes('pioche 0 carte'))) onPlaySfx?.('card_draw');
    setCarte(null); setEtape(duel.arriveeEnAttente ? 'arrivee' : 'tour'); setEvents(result.damageEvents ?? []);
  };
  const terminerMagie = (result, reponseEmbuscade = false) => {
    if (!afficherResultat(result)) return false;
    setCarte(null);
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.healingEvents?.length) setSoinsVoies(result.healingEvents);
    if (etape === 'blocage' || reponseEmbuscade) {
      const survivants = duel.combatDeclare?.attaquants ?? [];
      setAttaquants(survivants);
      setCiblesRapides(duel.combatDeclare?.ciblesAttaque ?? {});
      setCibleRapideEnCours(null);
      setCible((id) => survivants.includes(id) && !duel.combatDeclare?.ciblesAttaque?.[id] ? id : survivants.find((survivant) => !duel.combatDeclare?.ciblesAttaque?.[survivant]) ?? null);
      setBlocages((old) => Object.fromEntries(Object.entries(old)
        .filter(([id]) => survivants.includes(id))
        .map(([id, ids]) => [id, ids.filter((blocker) => duel[defenseur].creatures.some((entity) => entity.id === blocker))])));
      if (result.combatTermine && !reponseEmbuscade) setEtape('tour');
    } else { setAttaquants([]); setCiblesRapides({}); setCibleRapideEnCours(null); }
    return true;
  };
  // Capture the public target and surviving creatures before the mutable engine
  // resolves the spell: the chosen creature may disappear during resolution.
  const lancerMagie = (id, cibleId = null, laneId = null, prixLaneId = null, cibleSecondaireId = null, emplacementReanimation = null) => {
    const caster = mainSide;
    const reponseEmbuscade = Boolean(etape === 'reponse-creature' && (duel.mobaCreatureEnAttente?.embuscadeCombat || duel.mobaCreatureEnAttente?.embuscadeSuspendue) || etape === 'reponse-arrivee' && duel.mobaEmbuscadeArrivee);
    const carteMagie = cardById(id);
    const entityCible = cibleId && cibleId !== 'sorcier'
      ? ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures).find((entity) => entity.id === cibleId)
      : null;
    const entitySecondaire = cibleSecondaireId && duel[id === 'defi-du-jarl' ? caster : autre(caster)].creatures.find((entity) => entity.id === cibleSecondaireId);
    const cibleAnnonce = entityCible
      ? { nom: id === 'le-poids' && laneId ? `${entityCible.name} + ${voies[laneId]}` : entitySecondaire ? `${entityCible.name} + ${entitySecondaire.name}` : entityCible.name, illustrationId: entityCible.carteId }
      : MOBA_MAGIES_RENFORT_REPONSE.includes(id) ? { nom: `Créatures${laneId ? ` · ${voies[laneId]}` : ''} · ${noms[caster]}` }
      : MOBA_MAGIES_ZONE_REPONSE.includes(id) ? { nom: `Créatures · ${noms[MOBA_MAGIES_ZONE_TOTALE_REPONSE.includes(id) ? 'tous' : autre(caster)]}` }
      : MOBA_CONTRESORTS.includes(id) ? { nom: cardById((duel.mobaSortEnAttente ?? duel.mobaCreatureEnAttente)?.carteId)?.name ?? 'Carte annoncée' }
      : id === 'nom-efface' ? { nom: `Main · ${noms[autre(caster)]}` }
      : id === 'grand-voile-blanc' ? { nom: `Combat · ${noms.tous}` }
      : id === 'papyrus' ? { nom: `Pioche de ${noms[caster]}` }
      : MOBA_MAGIES_REANIMATION.includes(id) ? { nom: `Cimetière → ${voies[laneId]} · ${noms[caster]}` }
      : id === 'lame-des-ergs' && !cibleId ? { nom: `Chien de sable → ${voies[laneId]} · ${noms[caster]}` }
      : laneId
        ? { nom: `${voies[laneId]} · ${noms[MOBA_MAGIES_SOINS.includes(id) || (MOBA_MAGIES_PRIX.includes(id) && !MOBA_MAGIES_TRANSFERT.includes(id)) ? caster : autre(caster)]}` }
        : ['rapport-du-greffier', 'le-routier'].includes(id) ? { nom: `Pioche de ${noms[caster]}` }
          : id === 'les-feuillets' ? { nom: `Pioche de ${noms[autre(caster)]}` }
            : { nom: 'Champ de bataille' };
    const avant = new Map(['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.map((entity) => [entity.id, entity.pv])));
    const lumieresAvant = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.filter((entity) => entity.bouclierLumiere));
    const piocheAvant = duel[caster].deck.length;
    const avantDestructions = instantaneDestructions();
    const debutBlessures = rpgNombreBlessures(duel);
    const result = MOBA_ARMES.includes(id)
      ? rpgMobaJouerArme(duel, caster, id, cibleId, { ouvrirReponse: etape === 'tour', laneId, slot: emplacementReanimation })
      : rpgMobaLancerMagie(duel, caster, id, cibleId, laneId, prixLaneId, { ouvrirReponse: etape === 'tour', cibleSecondaireId, emplacementReanimation });
    if (!terminerMagie(result, reponseEmbuscade)) return;
    if (result.sortEnAttente) setEtape('reponse-sort');
    else if (result.contre) setEtape(duel.mobaCreatureEnAttente ? 'reponse-creature' : duel.mobaSortEnAttente ? 'reponse-sort' : duel.effetCreatureEnAttente ? 'reponse-arrivee' : duel.finDeTour ? 'fin' : reponseEmbuscade && duel.combatDeclare ? 'blocage' : 'tour');
    setPrixLane(null); setCibleSortPrimaire(null);
    montrerDestructions(avantDestructions);
    const token = ++sequenceFx.current;
    const fx = {};
    const blesses = new Set(rpgBlessuresDepuis(duel, debutBlessures).filter((b) => b.recus > 0).map((b) => b.entityId));
    for (const side of ['joueur', 'sorcier']) for (const entity of duel[side].creatures) {
      if (!avant.has(entity.id)) continue;
      const difference = entity.pv - avant.get(entity.id);
      if (difference < 0) fx[entity.id] = { action: { type: id.includes('foudre') || id === 'eclair-du-marteau' ? 'foudre' : 'hit', token, impactVerifie: blesses.has(entity.id) } };
    }
    if (result.bouclierBloque && result.bouclierEntityId) {
      fx[result.bouclierEntityId] = { ...fx[result.bouclierEntityId], bouclier: { montant: result.bouclierMontant, token } };
    }
    for (const entity of lumieresAvant) if (!entity.bouclierLumiere) {
      fx[entity.id] = { ...fx[entity.id], bouclier: { montant: 1, token } };
    }
    afficherSortFx(fx);
    setEvents(result.damageEvents ?? []);
    setSoinsVoies(result.healingEvents ?? []);
    setAnnonceSort({ carteId: id, cible: cibleAnnonce, camp: caster, token, contre: Boolean(result.contre) });
    const son = sonSortAuLancement(carteMagie);
    if (son) onPlaySfx?.(son);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.contre) onPlaySfx?.('card_countered');
    if (result.bouclierBloque || lumieresAvant.some((entity) => !entity.bouclierLumiere)) onPlaySfx?.('weapon_break');
    if (duel[caster].deck.length < piocheAvant) onPlaySfx?.('card_draw');
    if (result.healingEvents?.some((event) => event.healing > 0)) jouerSonSoin();
  };
  const jouerCarte = (id, index) => {
    onFermerApercuRapide?.();
    if (fini || destruction) return;
    if (defausse) {
      const finDeTour = duel.defausseEnAttente?.motif === 'fin-de-tour';
      const result = rpgMobaDefausser(duel, mainSide, index);
      if (afficherResultat(result) && !result.restant && finDeTour) finTour();
      return;
    }
    if (!['tour', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) || campMain.manaChoixEnAttente) return;
    if (['blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !cardById(id)?.instant && !rpgMobaPeutEmbuscade(duel, mainSide, id)) return;
    if ((MOBA_MAGIES_ESSAI.includes(id) || MOBA_MAGIES_IMMEDIATES.includes(id)) && MOBA_MAGIES_SPATIALES.includes(id)) {
      setCarte(id); setPrixLane(null); setErreur(''); setModeDefausseMoba(false); setRetourMobaChoisi([]);
    } else if (MOBA_MAGIES_ESSAI.includes(id) || MOBA_MAGIES_IMMEDIATES.includes(id) || MOBA_CONTRESORTS.includes(id)) {
      lancerMagie(id);
    } else {
      const suivante = carte === id ? null : id;
      // Une créature de 5 étoiles ou plus paie **depuis la main** : la
      // sélection s'ouvre aussitôt, sans fenêtre ni victime sur les voies.
      const prix = suivante && !cardById(suivante)?.ascension ? nombreSacrificesCarte(suivante) : 0;
      setSacrificesChoisis([]); setInvocationNormale(null); setCarte(suivante);
      setPrixLane(null); setCibleSortPrimaire(null); setErreur('');
      setRetourMobaChoisi([]);
      if (prix > 0 && !retourDeckPossible(duel, mainSide, cardById(suivante), prix)) {
        setErreur(`Il vous faut ${prix} carte${prix > 1 ? 's' : ''} de votre main à remettre dans le deck.`);
        setCarte(null);
      }
    }
  };
  /** Sacrifices imprimés d'une invocation : l'Invocation spéciale les efface,
   *  sauf si le joueur a demandé l'invocation normale (`invocationNormale`). */
  const nombreSacrificesCarte = (carteId, normale = invocationNormale === carteId) =>
    rpgMobaSacrificesInvocation(duel, mainSide, cardById(carteId), normale);
  const poser = (lane, slot, carteId = carte, sacrificeIds = sacrificesChoisis, choixCoutInvocation = null, normale = invocationNormale === carteId, defausseIds = null) => {
    if (!carteId) return;
    if (!normale && choixCoutInvocation === null && MOBA_EMBUSCADES_IMPRIMEES[carteId]?.cout
      && rpgInvocationSpecialeSurSonTour(duel, mainSide, cardById(carteId))) {
      setChoixCoutDemande({ lane, slot, carteId, sacrificeIds, cote: mainSide });
      return;
    }
    const avantDestructions = instantaneDestructions();
    const nombre = nombreSacrificesCarte(carteId, normale);
    const ascension = Boolean(cardById(carteId)?.ascension);
    if (ascension ? sacrificeIds.length !== nombre
      : nombre > 0 && !(Array.isArray(defausseIds) && defausseIds.length === nombre)) {
      setErreur(ascension
        ? `Choisissez ${nombre} créature${nombre > 1 ? 's' : ''} comme matériaux.`
        : `Choisissez ${nombre} carte${nombre > 1 ? 's' : ''} de votre main à remettre dans le deck.`);
      return;
    }
    // L'IA du MOBA arrive ici avec son propre choix (`sacrificeIds`) : ce sont
    // désormais des cartes de sa main, sauf pour les matériaux d'une Ascension.
    const idsPrix = Array.isArray(defausseIds) && defausseIds.length ? defausseIds
      : (ascension ? sacrificeIds : (Array.isArray(sacrificeIds) ? sacrificeIds : []));
    const result = rpgMobaJouerCreature(duel, mainSide, carteId, lane, slot, { ouvrirReponse: true, choixCoutInvocation, invocationNormale: normale,
      ...(ascension ? { sacrificeIds: idsPrix } : { ...(idsPrix.length ? { retourIds: idsPrix } : {}) }) });
    if (!afficherResultat(result)) return;
    montrerDestructions(avantDestructions, false, result.sacrificeIds, result.entite?.id);
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    setCarte(null); setSacrificesChoisis([]); setInvocationNormale(null);
    if (result.creatureEnAttente) setEtape('reponse-creature');
    else if (result.arriveeEnAttente) setEtape('arrivee');
    else if (result.effetEnAttente) setEtape('reponse-arrivee');
  };
  const actualiserCombatApresArrivee = () => {
    const survivants = duel.combatDeclare?.attaquants ?? [];
    setAttaquants(survivants);
    setCiblesRapides(duel.combatDeclare?.ciblesAttaque ?? {});
    setCible((id) => survivants.includes(id) && !duel.combatDeclare?.ciblesAttaque?.[id] ? id : survivants.find((survivant) => !duel.combatDeclare?.ciblesAttaque?.[survivant]) ?? null);
    setBlocages((old) => Object.fromEntries(Object.entries(old).filter(([id]) => survivants.includes(id))
      .map(([id, ids]) => [id, ids.filter((blocker) => duel[defenseur].creatures.some((entity) => entity.id === blocker))])));
  };
  const choisirCibleArrivee = (id) => {
    const avantDestructions = instantaneDestructions();
    const piochesAvant = ['joueur', 'sorcier'].map((side) => duel[side].deck.length);
    const result = rpgMobaResoudreArrivee(duel, arriveeSide, id);
    const embuscadeCombat = Boolean(duel.mobaEmbuscadeArrivee || (arriveeSide !== actif && !duel.arriveeEnAttente?.retour));
    if (!afficherResultat(result)) return;
    if (embuscadeCombat) actualiserCombatApresArrivee();
    montrerDestructions(avantDestructions);
    if (result.drawEvents?.length || ['joueur', 'sorcier'].some((side, index) => duel[side].deck.length < piochesAvant[index])) onPlaySfx?.('card_draw');
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.healingEvents?.length) { setSoinsVoies(result.healingEvents); if (result.healingEvents.some((event) => event.healing > 0)) jouerSonSoin(); }
    if (result.effetEnAttente) setEtape('reponse-arrivee');
    else setEtape(result.arriveeEnAttente ? 'arrivee' : duel.mobaCreatureEnAttente ? 'reponse-creature' : duel.mobaSortEnAttente ? 'reponse-sort' : duel.effetCreatureEnAttente ? 'reponse-arrivee' : duel.finDeTour ? 'fin' : embuscadeCombat && duel.combatDeclare ? 'blocage' : 'tour');
  };
  const passerEffetCreature = () => {
    const avantDestructions = instantaneDestructions();
    const embuscadeCombat = Boolean(duel.mobaEmbuscadeArrivee);
    const result = rpgMobaPasserEffetCreature(duel, repondant);
    if (!afficherResultat(result)) return;
    if (embuscadeCombat) actualiserCombatApresArrivee();
    montrerDestructions(avantDestructions);
    if (result.healingEvents?.length) { setSoinsVoies(result.healingEvents); if (result.healingEvents.some((event) => event.healing > 0)) jouerSonSoin(); }
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    setCarte(null); setEtape(duel.mobaCreatureEnAttente ? 'reponse-creature' : duel.mobaSortEnAttente ? 'reponse-sort' : duel.effetCreatureEnAttente ? 'reponse-arrivee' : duel.finDeTour ? 'fin' : embuscadeCombat && duel.combatDeclare ? 'blocage' : 'tour');
  };
  const activerCapacite = (side, sourceId, choix) => {
    const avant = instantaneDestructions();
    const result = rpgMobaActiverCapacite(duel, side, sourceId, choix, { differerResolution: true });
    if (!result.ok) { afficherResultat(result); return; }
    activationDiffereeRef.current = { duel, avant, flashId: duel.flashCarteSeq, vu: false };
    afficherResultat(result);
    // L'état et les animations de l'effet ne changent qu'après le flash.
    if (!result.activationDifferee) montrerDestructions(avant);
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.healingEvents?.length) setSoinsVoies(result.healingEvents);
    setActivationSource(null); setCarte(null); setAttaquants([]); setCible(null);
    if (result.effetEnAttente) setEtape('reponse-arrivee');
  };
  const activerArmeCiblee = (sourceId, cibleId, side = 'joueur') => {
    const avant = instantaneDestructions();
    const result = rpgMobaActiverArme(duel, side, sourceId, cibleId);
    if (!afficherResultat(result)) return;
    montrerDestructions(avant);
    setActivationArmeSource(null); setActivationSource(null); setAttaquants([]); setCible(null);
  };
  const choisirRecherche = (side, id, index) => {
    const avant = instantaneDestructions();
    const decksAvant = ['joueur', 'sorcier'].map(c => duel[c].deck.length);
    const result = rpgMobaResoudreRecherche(duel, side, id, index);
    if (!afficherResultat(result)) return;
    montrerDestructions(avant, false, [], result.entite?.id);
    if (result.healingEvents?.length) { setSoinsVoies(result.healingEvents); if (result.healingEvents.some(e => e.healing > 0)) jouerSonSoin(); }
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some(e => e.damage > 0 && !e.prix)) onPlaySfx?.('degats_sorcier');
    if (result.drawEvents?.length || ['joueur', 'sorcier'].some((c, i) => duel[c].deck.length < decksAvant[i])) onPlaySfx?.('card_draw');
    setEtape(duel.arriveeEnAttente ? 'arrivee' : duel.mobaCreatureEnAttente ? 'reponse-creature'
      : duel.mobaSortEnAttente ? 'reponse-sort' : duel.effetCreatureEnAttente ? 'reponse-arrivee'
        : duel.finDeTour ? 'fin' : duel.combatDeclare ? 'blocage' : 'tour');
  };
  const passerCreature = () => {
    const attente = duel.mobaCreatureEnAttente;
    if (!attente || rituelSacrificeRef.current) return;
    const victimes = !rpgAnimationsReduites() && rendu?.CercleMagique
      ? victimesSacrificeSurVoies(instantaneDestructions(), attente.sacrificeIds ?? []) : [];
    // Si une victime ou la case a disparu pendant la réponse, laisser le moteur
    // dissiper l'annonce sans jouer un faux rituel.
    const lane = duel.moba.lanes.find((voie) => voie.id === attente.laneId);
    if (victimes.length && victimes.length === attente.sacrificeIds.length
      && lane && mobaVoieJouable(duel.moba, attente.cote, lane.id)
      && attente.sacrificeIds.includes(lane.slots[attente.cote][attente.slot])
      && victimes.every((victime) => victime.side === attente.cote && getEntity(attente.cote, victime.entityId) && !getEntity(attente.cote, victime.entityId).attaquee)
      && new Set(attente.sacrificeIds).size === attente.sacrificeIds.length) {
      const cercles = victimes.map((entite) => ({ ...entite,
        effectId: `invocation-moba-${++sequenceFx.current}-${entite.entityId}` }));
      rituelSacrificeRef.current = { attendus: new Set(cercles.map((effet) => effet.effectId)), termines: new Set(),
        resoudre: () => resoudreCreatureApresRituel(attente, true) };
      setAnnoncesApercues((anciennes) => anciennes.includes(attente) ? anciennes : [...anciennes, attente]);
      setCerclesSacrifice(cercles);
      onPlaySfx?.('destruction_hit');
      return;
    }
    resoudreCreatureApresRituel(attente, false);
  };
  const resoudreCreatureApresRituel = (attente, sacrificesDejaAnimes) => {
    if (duel.mobaCreatureEnAttente !== attente) return;
    const piocheAvant = duel[attente.cote].deck.length;
    const avant = instantaneDestructions();
    const result = rpgMobaPasserCreature(duel, repondant);
    if (!afficherResultat(result)) return;
    if (attente.embuscadeCombat || attente.embuscadeSuspendue) actualiserCombatApresArrivee();
    montrerDestructions(avant, false, result.sacrificeIds, result.entite?.id, sacrificesDejaAnimes);
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.healingEvents?.length) setSoinsVoies(result.healingEvents);
    if (result.healingEvents?.some((event) => event.healing > 0)) jouerSonSoin();
    if (duel[attente.cote].deck.length < piocheAvant) onPlaySfx?.('card_draw');
    setCarte(null); setEtape(result.arriveeEnAttente ? 'arrivee' : duel.mobaCreatureEnAttente ? 'reponse-creature' : duel.mobaSortEnAttente ? 'reponse-sort' : duel.effetCreatureEnAttente ? 'reponse-arrivee' : duel.finDeTour ? 'fin' : attente.embuscadeCombat && duel.combatDeclare ? 'blocage' : 'tour');
  };
  const passerSort = () => {
    const attente = duel.mobaSortEnAttente;
    const creaturesAvant = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.map((entity) => ({ entity, pv: entity.pv, bouclier: entity.bouclier, protection: entity.protection, lumiere: entity.bouclierLumiere })));
    const piocheAvant = duel[attente.cote].deck.length;
    const avant = instantaneDestructions();
    const debutBlessures = rpgNombreBlessures(duel);
    const result = rpgMobaPasserSort(duel, defenseur);
    if (!afficherResultat(result)) return;
    setAnnonceSort((annonce) => annonce?.carteId === attente.carteId && annonce.camp === attente.cote ? null : annonce);
    montrerDestructions(avant);
    const token = ++sequenceFx.current;
    const fx = {};
    const blesses = new Set(rpgBlessuresDepuis(duel, debutBlessures).filter((b) => b.recus > 0).map((b) => b.entityId));
    for (const { entity, pv, bouclier, protection, lumiere } of creaturesAvant) {
      if (entity.pv < pv) fx[entity.id] = { action: { type: attente.carteId.includes('foudre') || attente.carteId === 'eclair-du-marteau' ? 'foudre' : 'hit', token, impactVerifie: blesses.has(entity.id) } };
      if ((lumiere && !entity.bouclierLumiere) || ((MOBA_MAGIES_ZONE_REPONSE.includes(attente.carteId) || attente.carteId === 'feux-de-kitsune') && ((bouclier > 0 && !entity.bouclier) || (protection && !entity.protection)))) {
        fx[entity.id] = { ...fx[entity.id], bouclier: { montant: bouclier || 1, token } };
      }
    }
    if (result.bouclierBloque && result.bouclierEntityId) fx[result.bouclierEntityId] = { ...fx[result.bouclierEntityId], bouclier: { montant: result.bouclierMontant, token } };
    afficherSortFx(fx);
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.healingEvents?.length) setSoinsVoies(result.healingEvents);
    if (result.healingEvents?.some((event) => event.healing > 0)) jouerSonSoin();
    if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    if (result.bouclierBloque || Object.values(fx).some((item) => item.bouclier)) onPlaySfx?.('weapon_break');
    if (duel[attente.cote].deck.length < piocheAvant) onPlaySfx?.('card_draw');
    setCarte(null); setEtape(result.arriveeEnAttente ? 'arrivee' : 'tour');
  };
  const lancerSurCreature = (id) => {
    if (poidsLie) { setCibleSortPrimaire(id); return; }
    if (!carte || !(MOBA_MAGIES_CIBLEES.includes(carte) || MOBA_ARMES.includes(carte))) return;
    if (carte === 'defi-du-jarl') {
      if (!cibleSortPrimaire) { setCibleSortPrimaire(id); return; }
      if (!mobaPartageVoie(duel.moba, getEntity(mainSide, cibleSortPrimaire)?.mobaLane, getEntity(autre(mainSide), id)?.mobaLane)) { setErreur('Les deux créatures doivent être dans la même voie.'); return; }
      lancerMagie(carte, id, null, null, cibleSortPrimaire);
      return;
    }
    if (carte === 'feux-de-kitsune') {
      if (!cibleSortPrimaire) { setCibleSortPrimaire(id); return; }
      if (!mobaPartageVoie(duel.moba, getEntity(autre(mainSide), cibleSortPrimaire)?.mobaLane, getEntity(autre(mainSide), id)?.mobaLane)) { setErreur('Les deux cibles doivent être dans la même voie.'); return; }
      lancerMagie(carte, cibleSortPrimaire, null, null, cibleSortPrimaire === id ? null : id);
      return;
    }
    lancerMagie(carte, id);
  };
  const lancerSurVoie = (laneId) => {
    if (!carte || !MOBA_MAGIES_VOIES.includes(carte)) return;
    lancerMagie(carte, 'sorcier', laneId);
  };
  const soignerVoie = (laneId) => {
    if (!carte || !MOBA_MAGIES_SOINS.includes(carte)) return;
    lancerMagie(carte, null, laneId);
  };
  const transfererVoie = (laneId) => {
    if (!carte || !MOBA_MAGIES_TRANSFERT.includes(carte)) return;
    lancerMagie(carte, poidsLie ? cibleSortPrimaire : null, laneId, prixLane);
  };
  const payerDepuisVoie = (laneId) => {
    if (!carte || !MOBA_MAGIES_PRIX.includes(carte)) return;
    if (MOBA_MAGIES_TRANSFERT.includes(carte) || MOBA_MAGIES_SPATIALES.includes(carte)) { setPrixLane(laneId); return; }
    lancerMagie(carte, null, laneId);
  };
  // A staged choice must always be reversible before it is committed.
  const annulerChoix = () => {
    if (cibleRapideEnCours) {
      const id = cibleRapideEnCours;
      setAttaquants((ids) => ids.filter((valeur) => valeur !== id));
      setCiblesRapides((old) => { const next = { ...old }; delete next[id]; return next; });
      setCibleRapideEnCours(null);
    }
    expliquerCarte(null);
    setActivationSource(null); setActivationArmeSource(null);
    setCibleVoieEnCours(null); setCarte(null); setPrixLane(null); setCibleSortPrimaire(null); setErreur('');
    setSacrificesChoisis([]); setRetourMobaChoisi([]); setInvocationNormale(null);
  };
  const cliquerVide = (event) => {
    if ((!carte && !activationSource && !activationArmeSource) || fini || defausse || destruction || site || recherche || selectionAscension.rituel
      || duel.activationFlashEnAttente || duel.effetCreatureEnAttente || duel.arriveeEnAttente) return;
    if (event.target.closest?.('button, a, input, select, textarea, summary, [role="button"], [role="dialog"], .moba__slot, .rpg-card')) return;
    if (event.target === event.currentTarget || event.target.matches?.('.moba__battlefield, .moba__field-scroll, .moba__lanes, .moba__lane, .moba__side, .moba__slots, .moba__hand')) annulerChoix();
  };
  const choisirAttaquant = (id) => {
    if (etape !== 'tour' || carte || fini || defausse) return;
    if (attaquants.includes(id)) {
      setAttaquants([]); setCiblesRapides({}); setCibleRapideEnCours(null); setCibleVoieEnCours(null); setErreur(''); return;
    }
    const choix = rpgMobaCiblesIndividuelles(duel, actif, id);
    if (!choix.directe && !choix.cibles.length) { setErreur('Aucune cible légale pour cette attaque.'); return; }
    if (!choix.cibles.length && mobaVoiesCombat(duel.moba, getEntity(actif, id)?.mobaLane).length <= 1) {
      declarer(id, null);
      return;
    }
    setAttaquants([id]); setCiblesRapides({});
    setCibleRapideEnCours(id);
    setErreur('');
  };
  const choisirCibleRapide = (id) => {
    if (!cibleRapideEnCours || !rpgMobaCiblesIndividuelles(duel, actif, cibleRapideEnCours).cibles.includes(id)) return;
    const voiesLegales = mobaVoiesCombat(duel.moba, getEntity(actif, cibleRapideEnCours)?.mobaLane)
      .filter((voie) => rpgMobaCiblesIndividuelles(duel, actif, cibleRapideEnCours, voie).cibles.includes(id));
    if (voiesLegales.length > 1) { setCibleVoieEnCours(id); return; }
    declarer(cibleRapideEnCours, id, voiesLegales[0]);
  };
  const assigner = (id, attaquantId = cible, basculer = true) => {
    if (etape !== 'blocage' || duel.combatDeclare?.blocages || !attaquantId || duel.combatDeclare?.ciblesAttaque?.[attaquantId]
      || !duel.combatDeclare?.attaquants?.includes(attaquantId)
      || !duel.moba.lanes.some((origin) => origin.slots[actif].includes(attaquantId) && mobaVoieCombat(duel.moba, actif, origin.id) === getEntity(defenseur, id)?.mobaLane)) return;
    const blocker = getEntity(defenseur, id);
    const attacker = getEntity(actif, attaquantId);
    const dejaAssigne = (blocages[attaquantId] ?? []).includes(id);
    const retire = basculer && dejaAssigne;
    if (!blocker || !attacker) return;
    if (!retire && (blocker.attaquee || estEtourdie(blocker) || blocker.gelToursRestants > 0 || blocker.empecheBlocageToursRestants > 0
      || !rpgPeutBloquerAttaquant(blocker, attacker) || rpgEstProtegee(attacker, cardColors(cardById(blocker.carteId))))) return;
    if (!basculer && dejaAssigne) return;
    onPlaySfx?.(retire ? 'annuler' : 'block_impact');
    setCombatFx({ [id]: { type: retire ? 'unblock' : 'block' }, [attaquantId]: { type: retire ? 'unblock' : 'block' } });
    setCible(attaquantId);
    setBlocages((old) => {
      const next = Object.fromEntries(Object.entries(old).map(([key, ids]) => [key, ids.filter((value) => value !== id)]));
      next[attaquantId] = basculer && (old[attaquantId] ?? []).includes(id) ? next[attaquantId] : [...(next[attaquantId] ?? []), id];
      return next;
    });
    setErreur('');
  };
  // Un dépôt sur la dernière victime d'une Ascension choisit aussi sa case :
  // pas de second clic nécessaire, au doigt comme à la souris. Une invocation
  // ordinaire, elle, se paie depuis la main : elle n'accepte qu'une case libre.
  const sacrificesPourPosition = (card, position) => {
    if (!card?.ascension) return [];
    const nombre = nombreSacrificesCarte(card?.id);
    if (!nombre) return position.id === null && !sacrificesChoisis.length ? [] : null;
    if (!position.id) return null;
    if (sacrificesChoisis.length === nombre && sacrificesChoisis.includes(position.id)) return sacrificesChoisis;
    const victime = getEntity('joueur', position.id);
    return sacrificesChoisis.length === nombre - 1 && victime && !sacrificesChoisis.includes(victime.id)
      && !victime.attaquee && cardById(victime.carteId)?.kind !== 'site' ? [...sacrificesChoisis, victime.id] : null;
  };
  const peutDeposer = (drag, position) => {
    if (!drag || !position || fini || iaAgit || destruction || site || apercu || confirmerSortie || parametresOuverts || cimetiere || recherche || defausse) return false;
    const lane = duel.moba.lanes.find((item) => item.id === position.lane);
    if (!lane || (drag.type === 'creature' && !mobaVoieJouable(duel.moba, 'joueur', lane.id))) return false;
    if (drag.type === 'creature') {
      const card = cardById(drag.id);
      if (!card || !Number.isInteger(position.slot) || position.slot < 0 || position.slot >= lane.slots.joueur.length) return false;
      const victimes = sacrificesPourPosition(card, { ...position, id: lane.slots.joueur[position.slot] });
      return ((etape === 'tour' && actif === 'joueur') || (mainSide === 'joueur' && rpgMobaPeutEmbuscade(duel, 'joueur', drag.id))) && !cibleRapideEnCours && !camp.manaChoixEnAttente
        && position.side === 'joueur' && victimes !== null && duel.joueur.main.includes(drag.id)
        && ['creature', 'hero', 'site'].includes(card.kind) && rpgMobaPeutPayer(duel, 'joueur', card);
    }
    if (drag.type !== 'bloqueur' || duel.combatDeclare?.cibleIndividuelle || etape !== 'blocage' || defenseur !== 'joueur' || carte || position.side !== actif) return false;
    const attacker = getEntity(actif, position.id);
    const blocker = getEntity(defenseur, drag.id);
    return Boolean(attacker && blocker && attacker.mobaLane === blocker.mobaLane && lane.slots[actif].includes(attacker.id)
      && duel.combatDeclare?.attaquants?.includes(attacker.id) && !duel.combatDeclare?.ciblesAttaque?.[attacker.id]
      && !blocker.attaquee && !estEtourdie(blocker) && !(blocker.gelToursRestants > 0) && !(blocker.empecheBlocageToursRestants > 0)
      && rpgPeutBloquerAttaquant(blocker, attacker) && !rpgEstProtegee(attacker, cardColors(cardById(blocker.carteId))));
  };
  const positionDepuisElement = (element) => {
    const target = element?.closest?.('[data-moba-position]');
    if (!target || !terrainRef.current?.contains(target)) return null;
    return { element: target, lane: target.dataset.mobaLane, side: target.dataset.mobaSide, slot: Number(target.dataset.mobaSlot), id: target.dataset.mobaEntity || null };
  };
  const debutGlissement = (drag) => { annulerAppuiLong(); glissementRef.current = drag; setGlissement(drag); };
  const finGlissement = () => { glissementRef.current = null; setGlissement(null); };
  const deposerGlissement = (drag, position) => {
    if (!peutDeposer(drag, position)) return;
    if (drag.type === 'creature') {
      const id = duel.moba.lanes.find((lane) => lane.id === position.lane).slots.joueur[position.slot];
      const victimes = sacrificesPourPosition(cardById(drag.id), { ...position, id });
      setSacrificesChoisis(victimes);
      poser(position.lane, position.slot, drag.id, victimes);
    } else assigner(drag.id, position.id, false);
  };
  const glisserSouris = (event, drag) => {
    debutGlissement(drag);
    event.dataTransfer?.setData('text/plain', drag.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
  };
  const glisserTactile = (event, drag) => {
    if (!['touch', 'pen'].includes(event.pointerType) || event.isPrimary === false || event.button > 0) return;
    toucherGlisseRef.current?.();
    toucherGlisseRef.current = startRpgTouchDrag(event, {
      source: event.currentTarget,
      targetAt: (x, y) => {
        const position = positionDepuisElement(document.elementFromPoint(x, y));
        return peutDeposer(drag, position) ? position.element : null;
      },
      onStart: () => debutGlissement(drag),
      onHover: () => {},
      onDrop: (target) => deposerGlissement(drag, positionDepuisElement(target)),
      onEnd: finGlissement,
    });
  };
  useEffect(() => {
    if (!apercu && !confirmerSortie && !parametresOuverts && !cimetiere && !recherche && !fini) return;
    toucherGlisseRef.current?.(); toucherGlisseRef.current = null;
    if (glissementRef.current) finGlissement();
  }, [apercu, confirmerSortie, parametresOuverts, cimetiere, recherche, fini]);
  const peutOuvrirPorte = (affectations) => Boolean(duel.combatDeclare && !duel.combatDeclare.blocages
    && duel[defenseur].main.includes('porte-etendard-de-leclipse')
    && rpgMobaPeutPayer(duel, defenseur, cardById('porte-etendard-de-leclipse'))
    && !duel[defenseur].prochaineArriveeAbordage && !duel[defenseur].abordageDesArrivees
    && duel.moba.lanes.some((lane) => mobaVoieJouable(duel.moba, defenseur, lane.id) && lane.slots[defenseur].includes(null))
    && Object.values(affectations).flat().some((id) => {
      const entite = duel[defenseur].creatures.find((e) => e.id === id);
      return entite && cardHasPrintedType(entite.carteId, 'Vampire');
    }));
  const resoudre = (affectations = blocages) => {
    const combat = duel.combatDeclare;
    const positionsImpact = combat?.cibleIndividuelle ? rpgMobaPositionsImpact(terrainRef.current) : null;
    // Quand un Vampire est choisi comme bloqueur, verrouiller la déclaration
    // avant d'offrir l'Embuscade du Porte-étendard. Les bloqueurs ne peuvent
    // plus être modifiés après cette fenêtre.
    if (!combat?.cibleIndividuelle && peutOuvrirPorte(affectations)) {
      const declaration = rpgMobaDeclarerBlocages(duel, defenseur, affectations);
      if (afficherResultat(declaration)) setBlocages(declaration.blocages);
      return;
    }
    if (combat?.blocages) affectations = combat.blocages;
    const combattants = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.map((entity) => ({ id: entity.id, name: entity.name })));
    const lumieresAvant = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.filter((entity) => entity.bouclierLumiere));
    const avant = new Map(['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.map((entity) => [entity.id, entity.pv])));
    const armesAvant = ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures.filter((entity) => MOBA_ARMES.includes(entity.arme?.carteId)).map((entity) => ({ side, entity, armeId: entity.arme.carteId })));
    const avantDestructions = instantaneDestructions();
    const piochesAvant = ['joueur', 'sorcier'].map((side) => duel[side].deck.length);
    const debutBlessures = rpgNombreBlessures(duel);
    const res = combat?.cibleIndividuelle ? rpgMobaResoudreAttaqueIndividuelle(duel, actif) : rpgMobaLancerAttaque(duel, actif, attaquants, affectations, { declaree: true });
    if (!afficherResultat(res)) return;
    montrerDestructions(avantDestructions, true);
    if (!rpgAnimationsReduites()) {
      // Les coups directs sur une voie font trembler l'arène comme les chocs
      // entre créatures, une seule fois à la résolution effective du combat.
      if (res.resume?.frappeSorcier > 0 || (duel.combatAnimations ?? []).some((animation) => animation.id > avantDestructions.animationSeq && animation.type === 'choc-creatures')) {
        ajouterSecousseEcran({ ecran: ++sequenceSecousse.current });
      }
      const tirs = rpgMobaProjectiles(avantDestructions, duel, combat, res).filter((tir) => tir.id === 'attaque-ciblee');
      ajouterProjectiles(Object.fromEntries(tirs.map((effet) => [`${++sequenceFx.current}-${effet.id}`, effet])));
      const choc = rpgMobaChocEchange(avantDestructions, duel, combat, res);
      if (choc) ajouterChocs({ [++sequenceFx.current]: choc });
    }
    if (['joueur', 'sorcier'].some((side, index) => duel[side].deck.length < piochesAvant[index])) onPlaySfx?.('card_draw');
    const token = ++sequenceFx.current;
    const fx = {};
    const blesses = new Set([
      ...rpgBlessuresDepuis(duel, debutBlessures).filter((b) => b.recus > 0).map((b) => b.entityId),
      ...(res.resume?.blessures ?? []).filter((b) => b.montant > 0).map((b) => b.entiteId),
    ]);
    for (const side of ['joueur', 'sorcier']) for (const entity of duel[side].creatures) {
      if (entity.pv < (avant.get(entity.id) ?? entity.pv)) fx[entity.id] = { type: 'hit', token, impactVerifie: blesses.has(entity.id) };
      else if (attaquants.includes(entity.id)) fx[entity.id] = { type: 'attack' };
    }
    setCombatFx(fx);
    const lumieresBrisees = lumieresAvant.filter((entity) => !entity.bouclierLumiere);
    afficherSortFx(Object.fromEntries(lumieresBrisees.map((entity) => [entity.id, { bouclier: { montant: 1, token, lumiere: true } }])));
    const feedback = rpgMobaCombatFeedback(res.resume, combattants, token);
    // Garder l'emplacement du combattant disparu, indépendamment du fantôme.
    for (const [id, effet] of Object.entries(feedback.miss)) {
      if (!['joueur', 'sorcier'].some((side) => duel[side].creatures.some((entity) => entity.id === id))) {
        effet.position = avantDestructions.cartes.find((carte) => carte.entityId === id);
      }
    }
    for (const [id, effet] of Object.entries(feedback.critiques)) {
      effet.name = combattants.find((entity) => entity.id === id)?.name;
      if (!['joueur', 'sorcier'].some((side) => duel[side].creatures.some((entity) => entity.id === id))) {
        effet.position = avantDestructions.cartes.find((carte) => carte.entityId === id);
      }
    }
    if (feedback.annonce || Object.keys(feedback.miss).length || Object.keys(feedback.critiques).length) {
      ajouterRetourCombat({ [token]: feedback });
    }
    const impact = rpgMobaImpactIndividuel(combat, res, positionsImpact, Object.fromEntries(combattants.map((entity) => [entity.id, entity.name])));
    if (impact) ajouterImpactIndividuel({ [token]: { ...rpgMobaDecalerChiffres(impact, impactsIndividuels), token } });
    if (impact?.positions && impact.impacts.length && !rpgAnimationsReduites()) ajouterPoids({ [token]: { ...impact, token } });
    for (const son of rpgSonsResolutionCombat(res.resume)) onPlaySfx?.(son.nom, son.delai);
    const armeBrisee = armesAvant.some(({ side, entity, armeId }) => duel[side].creatures.includes(entity) && entity.arme?.carteId !== armeId);
    if (lumieresBrisees.length || armeBrisee) onPlaySfx?.('weapon_break');
    if (res.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier');
    setSoinsVoies(res.healingEvents ?? []);
    if (res.healingEvents?.some((event) => event.healing > 0)) jouerSonSoin();
    setEvents(res.damageEvents ?? []);
    setAttaquants([]); setCiblesRapides({}); setCibleRapideEnCours(null); setBlocages({}); setCible(null); setEtape(duel.effetCreatureEnAttente ? 'reponse-arrivee' : 'tour'); setCarte(null);
  };
  const declarer = (attaquantId, cibleId, voie = null) => {
    // L'Archonte peut déjà éliminer l'attaquant pendant cette déclaration.
    const avantDeclaration = instantaneDestructions();
    const declaration = rpgMobaDeclarerAttaqueIndividuelle(duel, actif, attaquantId, cibleId, voie);
    if (!afficherResultat(declaration)) return;
    montrerDestructions(avantDeclaration);
    setEvents(declaration.damageEvents ?? []);
    const ids = [attaquantId];
    const cibles = cibleId ? { [attaquantId]: cibleId } : {};
    if (rpgVagueAnnonceAcier(ids, cibles)) onPlaySfx?.('attackers_confirm');
    setAttaquants(ids); setCiblesRapides(cibles); setCibleRapideEnCours(null); setCibleVoieEnCours(null);
    setCarte(null); setEtape('blocage'); setCible(cibleId ? null : attaquantId);
  };
  /** Enchaîner les attaques légales, y compris contre un Défenseur. */
  const lancerAttaqueTous = () => {
    if (!vagueAttaqueTous.length) return;
    onPlaySfx?.('attackers_confirm');
    tourAttaqueTousRef.current = { numero: duel.numeroTour, cote: actif };
    fileAttaqueTousRef.current = vagueAttaqueTous.slice(1).map((attaque) => attaque.id);
    const premiere = vagueAttaqueTous[0];
    declarer(premiere.id, premiere.cibleId, premiere.voie);
  };

  const poursuivreAttaqueTous = () => {
    if (!fileAttaqueTousRef.current.length) return;
    if (fini || duel.finDeTour || tourAttaqueTousRef.current?.numero !== duel.numeroTour || tourAttaqueTousRef.current?.cote !== actif) {
      fileAttaqueTousRef.current = [];
      return;
    }
    if (etape !== 'tour' || carte || defausse || cibleRapideEnCours || duel.combatDeclare
      || duel.fenetreReponse || duel.arriveeEnAttente || duel.effetCreatureEnAttente
      || duel.destructionsEnAttente?.length || duel.siteEnAttente || duel.renfortChoixEnAttente
      || duel.mobaCreatureEnAttente || duel.mobaSortEnAttente || duel.mobaRechercheEnAttente
      || duel.moba.centerChoice || duel[actif].manaChoixEnAttente) return;
    const prochaine = rpgProchaineAttaqueTous(duel, actif, fileAttaqueTousRef.current);
    if (!prochaine) { fileAttaqueTousRef.current = []; return; }
    fileAttaqueTousRef.current = fileAttaqueTousRef.current.slice(fileAttaqueTousRef.current.indexOf(prochaine.id) + 1);
    declarer(prochaine.id, prochaine.cibleId, prochaine.voie);
  };

  const nouvellePartie = (partie = null) => { fileAttaqueTousRef.current = []; tourAttaqueTousRef.current = null; rituelSacrificeRef.current = null; setActivationSource(null); setActivationArmeSource(null); setPageMain(0); setPageJournal(0); setVueJournal('texte'); setApercu(null); setCimetiere(null); setConfirmerSortie(false); setDuel(partie ?? initialiser()); setCarte(null); setSacrificesChoisis([]); setAttaquants([]); setCiblesRapides({}); setCibleRapideEnCours(null); setCibleVoieEnCours(null); setBlocages({}); setCible(null); setEtape(partie || initialiser !== nouveau ? 'mulligan' : 'choix'); setMulliganIndices([]); setErreur(''); setChoixCoutDemande(null); setIaBloquee(false); setPrixLane(null); setCibleSortPrimaire(null); setEvents([]); setSoinsVoies([]); effacerSoinsCreatures(); effacerBoucliers(); effacerEntrees(); effacerConquetes(); effacerSorties(); effacerRetoursExil(); setAnnonceSort(null); setAnnoncesApercues([]); setSortFx({}); setCombatFx({}); effacerRetoursCombat(); effacerImpactsIndividuels(); effacerPoids(); effacerRipostes(); effacerProjectiles(); effacerSignatures(); effacerTonnerres(); effacerCoups(); effacerMorts(); effacerChocs(); effacerSecousseEcran(); effacerParades(); setFantomes([]); setCerclesSacrifice([]); };
  const demarrerHistoire = () => {
    const deck = modeHistoire && deckCampagneRef.current ? deckCampagneRef.current : deckPour('joueur');
    if (!deck || !rpgMobaValiderDeck(deck).ok) return;
    deckCampagneRef.current = deck;
    // Ne toucher ni au duel ni au chapitre avant que le joueur ait validé le
    // master : « Retour au résultat » doit conserver le vrai bilan final.
    setInterlude(false);
    setAnnoncePremier(true);
  };
  const lancerPremierChapitre = () => {
    if (!deckCampagneRef.current) return;
    setModeHistoire(true);
    setChapitreIndex(0);
    setDeckSorcier(MOBA_HISTOIRE[0].deck);
    setPlateauMoba(MOBA_HISTOIRE[0].plateau);
    nouvellePartie(creerPartie(deckCampagneRef.current, MOBA_HISTOIRE[0].deck));
    setAnnoncePremier(false);
  };
  const revenirDeLAnnonce = () => {
    setAnnoncePremier(false);
    if (etape === 'choix') setModeHistoire(false);
  };
  const ouvrirProchainChapitre = () => {
    const chapitre = prochainChapitreMoba(chapitreIndex, vainqueur);
    if (!chapitre || !deckCampagneRef.current) return;
    setChapitreIndex((index) => index + 1);
    setDeckSorcier(chapitre.deck);
    setPlateauMoba(chapitre.plateau);
    nouvellePartie(creerPartie(deckCampagneRef.current, chapitre.deck));
    setInterlude(false);
  };
  const rejouerChapitre = () => {
    const chapitre = MOBA_HISTOIRE[chapitreIndex];
    nouvellePartie(creerPartie(deckCampagneRef.current, chapitre.deck));
  };
  // Une mort peut se produire pendant un combat ou une autre capacité :
  // présenter sa réponse même si l'action appelante n'a pas changé d'étape.
  useEffect(() => {
    if (duel.effetCreatureEnAttente && !duel.arriveeEnAttente && !duel.destructionsEnAttente?.length
      && !duel.mobaRechercheEnAttente && !duel.defausseEnAttente && !duel.siteEnAttente && !fini) {
      setEtape('reponse-arrivee');
    }
  }, [duel, version, fini]);
  // Let the opponent's ritual finish before its next move or arrival choice.
  const iaAgit = !fini && !cerclesSacrifice.length && !confirmerSortie && !parametresOuverts && !cimetiere && !apercu && (destruction ? destruction.cote === 'sorcier' : recherche ? recherche.cote === 'sorcier' : defausse ? mainSide === 'sorcier' : site ? site.cote === 'sorcier' : ((etape === 'tour' && actif === 'sorcier') || (etape === 'arrivee' && arriveeSide === 'sorcier')
    || (['blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && repondant === 'sorcier')));
  // Comme en classique, seule la personne qui répond à une carte adverse
  // choisit si elle veut jouer une réponse ou laisser la carte se résoudre.
  // Une créature, un Site ou une arme adverse entre directement, sans rien
  // demander au joueur : seul un vrai sort ouvre encore une réponse.
  const arriveeSansReponse = etape === 'reponse-creature' ? duel.mobaCreatureEnAttente
    : etape === 'reponse-sort' && duel.mobaSortEnAttente?.armeMoba ? duel.mobaSortEnAttente : null;
  const attenteAnnonce = etape === 'reponse-sort' && !arriveeSansReponse ? duel.mobaSortEnAttente : null;
  const carteAnnonce = attenteAnnonce && cardById(attenteAnnonce.carteId);
  const reponseLibre = !cerclesSacrifice.length && repondant === 'joueur' && !fini && !destruction && !site
    && !defausse && !recherche && !duel.moba.centerChoice;
  const annonceRepondable = Boolean(reponseLibre && attenteAnnonce && carteAnnonce && attenteAnnonce.cote === 'sorcier');
  const carteAdverseArrive = Boolean(reponseLibre && arriveeSansReponse?.cote === 'sorcier'
    && !flashCarte && !impactOrbe.actif && !apercu && !confirmerSortie && !parametresOuverts && !cimetiere);
  const reponsesSurPlateau = !iaAgit && !fini && !selectionAscension.rituel
    && (annonceRepondable || (['blocage', 'reponse-arrivee'].includes(etape) && repondant === 'joueur'))
    ? rpgEffetsReponseDisponibles(duel, 'joueur') : [];
  const apercuAnnonceOuvert = annonceRepondable && !annoncesApercues.includes(attenteAnnonce)
    && !apercu && !confirmerSortie && !parametresOuverts && !cimetiere;
  const cibleAnnonce = attenteAnnonce ? cibleSortEnAttente(duel, attenteAnnonce) : '';
  const activerReponse = (side, id, cibleId = null) => {
    const avant = instantaneDestructions();
    const result = rpgMobaActiverEffetReponse(duel, side, id, { cibleId });
    if (!afficherResultat(result)) return;
    montrerDestructions(avant);
    onPlaySfx?.('card_countered');
    setCarte(null);
    setEtape(duel.mobaCreatureEnAttente ? 'reponse-creature' : duel.mobaSortEnAttente ? 'reponse-sort'
      : duel.effetCreatureEnAttente ? 'reponse-arrivee' : duel.finDeTour ? 'fin' : duel.combatDeclare ? 'blocage' : 'tour');
  };
  // Un contre déjà posé sur la table se déclenche seul, comme en duel
  // classique ; sinon la carte entre. Une seule tentative par annonce.
  const arriveeTraitee = useRef(null);
  useLayoutEffect(() => {
    if (!carteAdverseArrive || arriveeTraitee.current === arriveeSansReponse) return;
    arriveeTraitee.current = arriveeSansReponse;
    const contre = choisirSourceContreIA(duel, 'joueur');
    if (contre) activerReponse('joueur', contre.id);
    else if (etape === 'reponse-creature') passerCreature();
    else passerSort();
  });
  const repondreAnnonce = () => {
    if (!attenteAnnonce) return;
    setAnnoncesApercues((anciennes) => anciennes.includes(attenteAnnonce) ? anciennes : [...anciennes, attenteAnnonce]);
    focusRetourAnnonce.current = true;
  };
  retourAnnonceRef.current = apercuAnnonceOuvert ? repondreAnnonce : null;
  useEffect(() => {
    if (!apercuAnnonceOuvert && focusRetourAnnonce.current) {
      focusRetourAnnonce.current = false;
      boutonRevoirAnnonce.current?.focus({ preventScroll: true });
    }
  }, [apercuAnnonceOuvert]);
  const clavierAnnonce = (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); repondreAnnonce(); return; }
    if (event.key !== 'Tab') return;
    // La fiche défilante et ses pastilles sont focalisables avant les boutons.
    // Les inclure dans la boucle pour qu'elles restent accessibles au clavier.
    const elements = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')];
    if (!elements.length) return;
    const actif = event.currentTarget.ownerDocument.activeElement;
    if (event.shiftKey && actif === elements[0]) { event.preventDefault(); elements.at(-1).focus(); }
    else if (!event.shiftKey && actif === elements.at(-1)) { event.preventDefault(); elements[0].focus(); }
  };
  useEffect(() => {
    const attente = activationDiffereeRef.current;
    if (!attente) return;
    if (attente.duel !== duel) { activationDiffereeRef.current = null; return; }
    if (flashCarte?.id === attente.flashId) { attente.vu = true; return; }
    if (!attente.vu || flashCarte) return;
    activationDiffereeRef.current = null;
    const result = rpgMobaReprendreActivationApresFlash(duel);
    if (!afficherResultat(result)) return;
    montrerDestructions(attente.avant);
    if (result.damageEvents?.length) setEvents(result.damageEvents);
    if (result.healingEvents?.length) setSoinsVoies(result.healingEvents);
    if (result.effetEnAttente) setEtape('reponse-arrivee');
  }, [flashCarte, duel]);

  useEffect(() => {
    if (flashCarte || impactOrbe.actif || !iaAgit || iaBloquee || duel.moba.centerChoice || cerclesSacrifice.length) return undefined;
    const controle = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        // Les interactions et animations peuvent continuer pendant la recherche.
        // Aucun résultat d'une ancienne version du plateau ne doit être appliqué.
        // Le sorcier paie ses évolutions avant de choisir sa carte du tour,
        // comme il investit dans sa Structure en Duel.
        if (etape === 'tour' && !site && !destruction && !recherche && !defausse
          && rpgEvoluerCreatureIA(duel, 'sorcier').ok) { redraw(); return; }
        let decision = null;
        if (!(site && !destruction && !recherche && !defausse) && !recherche && !defausse && etape !== 'arrivee') {
          const instantane = rpgInstantaneIA(duel);
          decision = await iaWorkerRef.current.calculer(etape === 'tour' ? 'moba-tour' : 'moba-reponse', instantane, { signal: controle.signal });
          if (controle.signal.aborted) return;
          if (!rpgInstantaneIAToujoursValide(duel, instantane)) { redraw(); return; }
        }
        if (site && !destruction && !recherche && !defausse) {
          const choix = rpgMobaChoisirSiteIA(duel, site.cote);
          if (choix) choisirCibleSite(choix);
          else { setErreur("L’IA ne trouve pas de cible pour le Site."); setIaBloquee(true); }
        } else if (recherche) {
          const choix = rpgMobaChoisirRechercheIA(duel, 'sorcier');
          if (choix || recherche.renfort) choisirRecherche('sorcier', choix ?? null);
          else { setErreur("L’IA ne trouve pas de carte dans son deck."); setIaBloquee(true); }
        } else if (defausse) {
          const finDeTour = duel.defausseEnAttente?.motif === 'fin-de-tour';
          const result = rpgMobaDefausser(duel, 'sorcier', choisirDefausseIA(duel, 'sorcier'));
          if (afficherResultat(result) && !result.restant && finDeTour) finTour();
        } else if (etape === 'tour') {
          const { armeIA, activationIA, creature, magie } = decision;
          if (armeIA) activerArmeCiblee(armeIA.sourceId, armeIA.cibleId, 'sorcier');
          else if (activationIA) activerCapacite('sorcier', activationIA.sourceId, activationIA.choix);
          else if (magie && (!creature || magie.score >= 35)) lancerMagie(magie.id, magie.cible, magie.lane, magie.prixLane, magie.cibleSecondaire ?? null, magie.emplacementArme ?? magie.emplacementReanimation ?? null);
          else if (creature) {
            const choixCreature = creature;
            const avant = instantaneDestructions();
            const result = rpgMobaJouerCreature(duel, 'sorcier', choixCreature.id, choixCreature.lane, choixCreature.slot, { ouvrirReponse: true, sacrificeIds: choixCreature.sacrificeIds, choixCoutAuto: true });
            if (afficherResultat(result)) { montrerDestructions(avant, false, result.sacrificeIds, result.entite?.id); if (result.damageEvents?.length) setEvents(result.damageEvents); if (result.damageEvents?.some((event) => event.damage > 0 && !event.prix)) onPlaySfx?.('degats_sorcier'); if (result.creatureEnAttente) setEtape('reponse-creature'); else if (result.arriveeEnAttente) setEtape('arrivee'); else if (result.effetEnAttente) setEtape('reponse-arrivee'); }
          } else {
            const choix = decision.attaque;
            if (choix) {
              const ids = [choix.attaquantId];
              const ciblesIA = choix.cibleId ? { [choix.attaquantId]: choix.cibleId } : {};
              const avantDeclaration = instantaneDestructions();
              const result = rpgMobaDeclarerAttaqueIndividuelle(duel, 'sorcier', choix.attaquantId, choix.cibleId, choix.voie);
              if (afficherResultat(result)) { montrerDestructions(avantDeclaration); setEvents(result.damageEvents ?? []); setAttaquants(ids); setCiblesRapides(ciblesIA); setCible(null); setEtape('blocage'); if (rpgVagueAnnonceAcier(ids, ciblesIA)) onPlaySfx?.('attackers_confirm'); }
            } else {
              for (const entite of duel.sorcier.creatures) {
                if (rpgPeutDefendre(duel, 'sorcier', entite.id)) rpgDefendre(duel, 'sorcier', entite.id);
              }
              finTour();
            }
          }
        } else if (etape === 'arrivee') {
          const cibleIA = rpgMobaChoisirArriveeIA(duel, arriveeSide);
          if (cibleIA) choisirCibleArrivee(cibleIA);
          else { setErreur("L’IA ne trouve pas de cible pour sa capacité."); setIaBloquee(true); }
        } else {
          const effetReponse = rpgEffetsReponseDisponibles(duel, 'sorcier')[0];
          const { embuscade, magie } = decision;
          if (effetReponse) activerReponse('sorcier', effetReponse.id, rpgChoisirCibleReponseAttaque(duel, 'sorcier', effetReponse.id));
          else if (embuscade && (!magie || embuscade.score >= magie.score)) {
            const result = rpgMobaJouerCreature(duel, 'sorcier', embuscade.id, embuscade.lane, embuscade.slot, { ouvrirReponse: true, sacrificeIds: [] });
            if (afficherResultat(result)) { if (result.creatureEnAttente) setEtape('reponse-creature'); else if (result.arriveeEnAttente) setEtape('arrivee'); }
          } else if (magie) lancerMagie(magie.id, magie.cible, magie.lane, magie.prixLane, magie.cibleSecondaire ?? null, magie.emplacementArme ?? magie.emplacementReanimation ?? null);
          else if (etape === 'blocage') resoudre(duel.combatDeclare?.cibleIndividuelle ? {} : (duel.combatDeclare?.blocages ?? rpgMobaChoisirBlocagesIA(duel, actif, attaquants)));
          else if (etape === 'fin') passerFinTour();
          else if (etape === 'reponse-sort') passerSort();
          else if (etape === 'reponse-creature') passerCreature();
          else passerEffetCreature();
        }
      } catch (erreur) {
        if (erreur.name !== 'AbortError' && !controle.signal.aborted) {
          setErreur("Le calcul de l’IA a échoué. Réessayez ou reprenez la partie.");
          setIaBloquee(true);
        }
      }
    }, 450);
    return () => { window.clearTimeout(timer); controle.abort(); };
  // Mutations are made by the adapter; version is incremented after each action.
  }, [duel, version, etape, iaAgit, iaBloquee, cerclesSacrifice.length, flashCarte, impactOrbe.actif]); // eslint-disable-line react-hooks/exhaustive-deps

  // L'attaque individuelle ne demande aucun choix de bloqueur. Si le joueur
  // n'a plus de réponse légale, résoudre par la même voie que le bouton Passer,
  // après un bref délai pour laisser apparaître l'annonce et ses animations.
  // Les Défenseurs imposent une cible ; ils ne ferment pas le raccourci.
  const vagueAttaqueTous = rpgPlanAttaqueTousMoba(duel, actif);
  const attaqueTousDisponible = etape === 'tour' && !carte && !defausse && !fini && !cibleRapideEnCours
    && !camp.manaChoixEnAttente && rpgAttaqueTousMobaDisponible(duel, actif);

  const resolutionAutomatique = Boolean(!flashCarte && !impactOrbe.actif && etape === 'blocage' && actif === 'sorcier' && defenseur === 'joueur'
    && duel.combatDeclare?.cibleIndividuelle && !fini && !carte && !destruction && !recherche && !site && !defausse
    && !duel.arriveeEnAttente && !duel.effetCreatureEnAttente && !duel.mobaCreatureEnAttente && !duel.mobaSortEnAttente
    && !duel.moba.centerChoice && !duel.joueur.manaChoixEnAttente && !cerclesSacrifice.length
    && !apercu && !confirmerSortie && !parametresOuverts && !cimetiere
    && !rpgMobaPeutRepondreAttaque(duel, 'joueur'));
  useEffect(() => {
    if (!resolutionAutomatique) return undefined;
    const timer = window.setTimeout(() => {
      if (duel.combatDeclare?.cibleIndividuelle && !duel.moba.winner
        && !rpgMobaPeutRepondreAttaque(duel, 'joueur')) resoudre({});
    }, 450);
    return () => window.clearTimeout(timer);
  }, [duel, version, resolutionAutomatique]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!flashCarte && !impactOrbe.actif) poursuivreAttaqueTous();
  });

  const phaseVisuelle = etape === 'blocage' ? 'blocage' : etape === 'fin' ? 'fin' : 'principale';
  const soinsParVoie = rpgMobaSoinsVoies(soinsVoies);
  const prixParVoie = events.reduce((total, event) => {
    if (event.prix && event.damage > 0) {
      const cle = `${event.laneId}:${event.targetSide}`;
      total[cle] = (total[cle] ?? 0) + (event.rembourse ? -event.damage : event.damage);
    }
    return total;
  }, {});
  const combatVisuel = etape === 'blocage' ? duel.combatDeclare : null;
  const ciblesIndicateurs = combatVisuel?.cibleIndividuelle ? (combatVisuel.cibleIndividuelle.cibleId ? { [combatVisuel.attaquants[0]]: combatVisuel.cibleIndividuelle.cibleId } : {}) : (combatVisuel?.ciblesAttaque ?? ciblesRapides);
  const indications = rpgMobaCombatIndicators(duel, actif, combatVisuel?.attaquants ?? (etape === 'tour' && !cibleRapideEnCours ? attaquants : []), ciblesIndicateurs, etape === 'blocage' ? blocages : {}, { individuel: Boolean(combatVisuel?.cibleIndividuelle) || etape === 'tour' });
  const attractions = attractionsDefenseur(duel);
  const prioriteDefenseur = etape === 'tour' && !iaAgit && !fini && !destruction && !site && !defausse && !carte && !cibleVoieEnCours && cibleRapideEnCours
    ? prioriteDefenseurVisuelle(duel, actif, cibleRapideEnCours) : null;
  const instruction = iaAgit ? 'L’IA réfléchit…' : resolutionAutomatique ? 'Aucune réponse disponible : l’attaque se résout automatiquement.' : destruction ? 'Ghul des cendres : choisissez une créature adverse illuminée pour lui infliger 1 dégât.' : site ? 'La Source de Bimini : choisissez une créature alliée à soigner et consacrer.' : cibleRapideEnCours && cibleVoieEnCours ? 'Choisissez la voie de cette attaque.' : cibleRapideEnCours ? (textePrioriteDefenseur(prioriteDefenseur) ?? 'Choisissez une créature adverse illuminée ou, si autorisé, appuyez sur « Attaquer » au niveau des PV adverses.') : etape === 'arrivee' ? (Number.isFinite(duel.arriveeEnAttente?.abordage)
      ? `Choisissez une créature adverse à prendre en cale (coût maximal ${duel.arriveeEnAttente.abordage}).`
      : duel.arriveeEnAttente?.carteId === 'lionne-du-midi-ardent'
    ? 'Choisissez une créature adverse à frapper avec la Lionne.'
    : duel.arriveeEnAttente?.carteId === 'maitre-du-marteau'
      ? 'Choisissez une créature adverse ou la voie adverse du Maître pour ses dégâts d’arrivée.'
      : duel.arriveeEnAttente?.carteId === 'empereur-du-colisee'
        ? 'Choisissez une créature alliée ou adverse de coût 4 ou moins à détruire.'
      : MOBA_ARRIVEES_NEUTRES.includes(duel.arriveeEnAttente?.carteId)
        ? 'Choisissez une créature admissible, alliée ou adverse, à exiler.'
      : duel.arriveeEnAttente?.carteId === 'kraken'
        ? 'Choisissez un navire adverse à détruire.'
      : duel.arriveeEnAttente?.carteId === 'le-cavalier-sans-nom'
        ? 'Choisissez une créature adverse de coût 4 ou moins à renvoyer en main, puis piochez une carte.'
      : duel.arriveeEnAttente?.carteId === 'oni-de-la-fournaise'
        ? (duel.arriveeEnAttente.cibleOni ? 'Choisissez une seconde créature adverse distincte, ou recliquez la première pour annuler.' : 'Choisissez deux créatures adverses pour les dégâts de l’Oni, ou la seule cible disponible.')
      : ['bakunawa', 'cavalier-amazigh-du-desert', 'souverain-de-la-lune-noire'].includes(duel.arriveeEnAttente?.carteId)
        ? 'Choisissez une créature adverse : les deux combattants s’infligent leurs dégâts simultanément.'
      : duel.arriveeEnAttente?.carteId === 'tour-de-braise'
        ? 'Choisissez une créature adverse pour lui infliger 1 dégât.'
      : duel.arriveeEnAttente?.carteId === 'tour-de-neige'
        ? 'Choisissez une créature adverse à geler.'
      : MOBA_ARRIVEES_HOSTILES.includes(duel.arriveeEnAttente?.carteId)
        ? 'Choisissez une créature adverse admissible pour la capacité d’arrivée.'
        : duel.arriveeEnAttente?.carteId === 'guetteuse-des-marees'
          ? 'Choisissez une autre créature alliée à exiler jusqu’à la fin du tour.'
        : duel.arriveeEnAttente?.carteId === 'serpent-des-deux-rivages'
          ? 'Choisissez une créature alliée, y compris le Serpent : elle reçoit un bouclier et des bonus selon ses couleurs.'
        : duel.arriveeEnAttente?.carteId === 'volva-soigneuse'
          ? 'Choisissez une créature alliée à soigner, y compris la Völva.'
          : duel.arriveeEnAttente?.carteId === 'faiseur-de-passage'
            ? 'Choisissez une autre créature alliée pour lui donner Infiltration.'
            : duel.arriveeEnAttente?.carteId === 'tour-de-sable'
        ? 'Choisissez une créature alliée, y compris la Tour, pour recevoir un bouclier.'
            : duel.arriveeEnAttente?.carteId === 'veilleuse-des-citernes'
        ? 'Choisissez une autre créature alliée : elle gagne Défenseur et reçoit un bouclier.'
        : 'Choisissez une créature alliée pour la capacité d’arrivée.')
    : defausse ? `Choisissez ${defausse} carte${defausse > 1 ? 's' : ''} à défausser${duel.defausseEnAttente?.motif === 'fin-de-tour' ? ' pour terminer votre tour' : ''}.`
    : cardById(carte)?.kind === 'site' ? 'Choisissez une case libre pour installer le Site.'
    : carte === 'lame-des-ergs' ? 'Choisissez une créature alliée ou une case libre pour créer son Chien de sable.'
    : MOBA_MAGIES_REANIMATION.includes(carte) ? 'Choisissez où invoquer la créature de votre cimetière.'
    : carte === 'defi-du-jarl' ? (cibleSortPrimaire ? 'Choisissez une créature adverse pour affronter votre champion.' : 'Choisissez une créature alliée comme champion du Défi du Jarl.')
    : carte === 'feux-de-kitsune' ? (cibleSortPrimaire ? 'Choisissez une autre créature pour partager les dégâts, ou la même pour tout lui infliger.' : 'Choisissez une créature adverse pour Feux de kitsune.')
    : poidsLie && !cibleSortPrimaire ? 'Choisissez la créature adverse ciblée par le Lien de Barbe Noire.'
    : carte && MOBA_MAGIES_TRANSFERT.includes(carte) && MOBA_MAGIES_PRIX.includes(carte) && !prixLane ? `Choisissez une voie alliée ayant plus de ${cardById(carte).prixPv} PV pour payer le prix.`
    : carte && MOBA_MAGIES_TRANSFERT.includes(carte) ? 'Choisissez une voie active : l’adversaire y perd des PV et votre côté y récupère des PV.'
    : carte && MOBA_MAGIES_PRIX.includes(carte) && !prixLane ? `Choisissez une voie alliée ayant plus de ${cardById(carte).prixPv} PV pour payer le prix.`
    : carte && MOBA_MAGIES_SPATIALES.includes(carte) ? `Choisissez la voie active touchée par ${cardById(carte)?.name}${prixLane ? ` (prix payé sur ${voies[prixLane]})` : ''}.`
    : carte && MOBA_MAGIES_SOINS.includes(carte) ? carte === 'festin-des-vaillants' ? 'Choisissez votre voie active à soigner ; vos créatures de cette voie seront également soignées.' : 'Choisissez votre voie active à soigner.'
      : carte && MOBA_MAGIES_VOIES.includes(carte) ? 'Choisissez une créature adverse ou une voie adverse active.'
        : carte === 'memoire-de-l-armurerie' ? 'Choisissez une créature alliée pour récupérer le Sabre maudit de votre cimetière.'
        : carte === 'brise-lame' ? 'Choisissez une créature adverse équipée.'
        : carte && MOBA_ARMES.includes(carte) ? 'Choisissez une créature alliée illuminée pour lui attacher votre arme.'
        : carte && MOBA_MAGIES_ALLIEES.includes(carte) ? 'Choisissez une créature alliée illuminée pour lancer votre magie.'
        : carte && MOBA_MAGIES_NEUTRES.includes(carte) ? 'Choisissez une créature illuminée respectant les conditions du sort.'
        : carte && MOBA_MAGIES_CIBLEES.includes(carte) ? 'Choisissez une créature adverse illuminée pour lancer votre magie.'
          : etape === 'reponse-creature' ? 'La créature entre en jeu.'
          : etape === 'reponse-sort' ? `Jouez une réponse, ou passez pour résoudre ${duel.mobaSortEnAttente?.armeMoba ? 'l’arme' : 'le sort'}.`
          : etape === 'reponse-arrivee' ? 'Jouez une réponse, ou passez pour résoudre la capacité.'
          : etape === 'fin' ? 'Passez pour commencer votre tour.'
            : etape === 'blocage' ? 'Jouez une réponse, ou passez pour résoudre l’attaque.'
            : carte && !cardById(carte)?.ascension && nombreSacrificesCarte(carte) > retourMobaChoisi.length ? 'Choisissez dans votre main la ou les cartes à remettre dans le deck pour invoquer.'
            : carte && cardById(carte)?.ascension && nombreSacrificesCarte(carte) > sacrificesChoisis.length ? 'Choisissez vos créatures dégagées comme matériaux d’Ascension.'
            : carte ? 'Choisissez une case illuminée pour invoquer votre créature.'
              : 'Jouez une carte, ou sélectionnez vos créatures prêtes pour attaquer.';
  const reserveAscensionDisponible = etape === 'tour' && mainSide === 'joueur' && !iaAgit && !fini && !carte;
  const estCarteIndisponible = (id, cibleRetourMoba = false) => {
    const card = cardById(id);
    return cibleRetourMoba ? false : mainSide !== 'joueur' || fini || Boolean(destruction || (site && !defausse)) || (!defausse && ((id === 'memoire-de-l-armurerie' && !campMainVisible.cimetiere.includes('sabre-maudit')) || !!cibleRapideEnCours || etape === 'arrivee' || (MOBA_CONTRESORTS.includes(id) && !(etape === 'reponse-sort' && (duel.mobaSortEnAttente?.armeMoba ? id === 'contresort-des-abimes' : id !== 'ecueil') && duel.mobaSortEnAttente?.cote !== mainSide || etape === 'reponse-creature' && (id === 'contresort-des-abimes' || (id === 'ecueil' && cardById(duel.mobaCreatureEnAttente?.carteId)?.kind !== 'site')) && duel.mobaCreatureEnAttente?.cote !== mainSide)) || (['blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !card.instant && !rpgMobaPeutEmbuscade(duel, mainSide, id)) || !rpgMobaPeutPayer(duel, mainSide, card)));
  };
  const sansPorteurMoba = (c) => carteEstArme(c) && !c.armeVivante && !campMainVisible.creatures.some(e => !e.mur && rpgArmeCompatible(c, e));
  const sansCibleMoba = (c) => c.kind === 'magie' && !MOBA_CONTRESORTS.includes(c.id) && !rpgSortACibleValide(duel, 'joueur', c);
  const sansPlaceMoba = (c) => ['creature', 'hero', 'site'].includes(c.kind) && !duel.moba.lanes.some(l => mobaVoieJouable(duel.moba, 'joueur', l.id) && l.slots.joueur.some(slot => !slot));
  // Payable, mais sans porteur, sans cible ou sans case : la carte ne peut pas
  // partir maintenant, elle reste donc grise dans la main.
  const sansIssueMoba = (id) => { const c = cardById(id); return sansPorteurMoba(c) || sansCibleMoba(c) || sansPlaceMoba(c); };
  const raisonIndisponibleMoba = (id, disabled = estCarteIndisponible(id)) => {
    const c = cardById(id);
    if (!c || !campMainVisible.main.includes(id)) return null;
    return raisonCarteIndisponible({ jouable: !disabled, terminee: fini,
      attente: destruction || site || recherche || etape === 'arrivee' ? 'Terminez d’abord le choix obligatoire sur le plateau.'
        : cibleRapideEnCours ? 'Terminez ou annulez l’attaque sélectionnée.' : null,
      horsTour: mainSide !== 'joueur',
      phaseIncompatible: ['blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !c.instant && !rpgMobaPeutEmbuscade(duel, mainSide, id),
      or: campMainVisible.or ?? 0, cout: c.cost ?? 0,
      sansPorteur: sansPorteurMoba(c),
      sansCible: sansCibleMoba(c),
      sansPlace: sansPlaceMoba(c),
      condition: MOBA_CONTRESORTS.includes(id) ? 'Aucune annonce compatible à contrer.' : id === 'memoire-de-l-armurerie' ? 'Aucun Sabre maudit à récupérer dans votre cimetière.' : null,
    });
  };
  const sourceFaille = duel.joueur.creatures.find(e => e.id === activationSource);
  const activationFaille = rpgCarteEvolution(cardById(sourceFaille?.carteId), sourceFaille)?.activation?.effet?.type === 'teleportation-frappe';
  const choixFaille = activationFaille ? new Set(rpgMobaChoixActivation(duel, 'joueur', activationSource).map(c => c.cibleId)) : new Set();
  const aideSelectionMain = Boolean(carte && !destruction && !site && !defausse && !fini && !selectionAscension.rituel);
  const raisonMain = carteExpliquee ? raisonIndisponibleMoba(carteExpliquee) : null;
  return <main data-main-ciblage={aideSelectionMain ? 'true' : undefined} ref={plateauRef} onClick={cliquerVide} onClickCapture={selectionAscension.intercepterClick} onPointerDownCapture={selectionAscension.intercepterPointer} onContextMenuCapture={selectionAscension.intercepterContexte} onKeyDownCapture={selectionAscension.intercepterClavier} className={`moba moba--${plateauMoba.id}${selectionAscension.rituel ? ' is-ascension-selecting' : ''}`} aria-label="MOBA, partie contre l’IA" data-moba-plateau={plateauMoba.id} style={{ '--moba-table': `url("${import.meta.env.BASE_URL}card-table.jpg")`, '--moba-map': `url("${import.meta.env.BASE_URL}${plateauMoba.fichier}")`, '--moba-card-back': `url("${import.meta.env.BASE_URL}dos-de-carte.jpg")`, '--rpg-dos-de-carte': `url("${import.meta.env.BASE_URL}dos-de-carte.jpg")` }}>
    <RpgAideMain nom={cardById(raisonMain ? carteExpliquee : carte)?.name} raison={raisonMain}
      instruction={aideSelectionMain ? instruction : null} annulable={aideSelectionMain} />
    <RpgFailleSpatiale duel={duel} surfaceRef={plateauRef} />
    <EffetsSprite />
    <RpgFlashCarte evenement={flashCarte} />
    <CimetiereVols vols={volsCimetiere} />
      <GainsOr pieces={piecesOr} />
    <RpgBordurePlateau plateau={plateauMoba.id} />
    <RpgTextesEtatDisparus duel={duel} surfaceRef={plateauRef} />
    <RpgGuideCibles surfaceRef={plateauRef} moba attaque={Boolean(cibleRapideEnCours)} actif={Boolean(!fini && !iaAgit && !destruction && !site && !defausse && !selectionAscension.rituel && !cibleVoieEnCours && (carte || cibleRapideEnCours || (etape === 'arrivee' && duel.arriveeEnAttente?.entiteId)))} sourceId={cibleRapideEnCours ?? (etape === 'arrivee' ? duel.arriveeEnAttente?.entiteId : null)} />
    <RpgVerdictScene vainqueur={vainqueur} />
    <p className="moba__sr-only moba__combat-result" role="status" aria-atomic="true">{[combatFeedback?.annonce, ...Object.values(impactsIndividuels).map((impact) => impact.annonce)].filter(Boolean).join(' ; ')}</p>
    <p className="moba__sr-only" role="status" aria-atomic="true">{duel.moba.lanes.filter((lane) => !lane.active && lane.conqueredBy).map((lane) => `${voies[lane.id]} conquise par ${noms[lane.conqueredBy]} ; ${lane.id === 'center' && duel.moba.centerJoined ? 'présence sur les deux voies latérales actives' : 'voie fermée'}.`).join(' ')}</p>
    <p className="moba__sr-only" role="status" aria-atomic="true">{Object.entries(retoursExil).filter(([id, retour]) => duel[retour.side]?.creatures.some((entity) => entity.id === id)).map(([, retour]) => `${retour.name}, ${noms[retour.side]}, ${voies[retour.laneId]} : revient d’exil`).join(' ; ')}</p>
    <p className="moba__sr-only" role="status" aria-atomic="true">{Object.values(sortiesVisuelles).filter((sortie) => !rpgMobaSortieRemplacee(sortie, retoursExil)).map((sortie) => `${sortie.name}, ${noms[sortie.side]}, ${voies[sortie.laneId]} : ${sortie.variante === 'exil' ? 'exilée' : 'renvoyée en main'}`).join(' ; ')}</p>
    <p className="moba__sr-only" role="status" aria-atomic="true">{[
      ...Object.entries(soinsCreatures).map(([id, soin]) => `${['joueur', 'sorcier'].flatMap((side) => duel[side].creatures).find((entity) => entity.id === id)?.name ?? 'Créature'} regagne ${soin.montant} PV`),
      ...Object.entries(soinsParVoie).map(([cle, montant]) => { const [lane, side] = cle.split(':'); return `${voies[lane]}, ${noms[side]} : ${montant} PV regagnés`; }),
      ...Object.keys(boucliersAjoutes).map((id) => ['joueur', 'sorcier'].flatMap((side) => duel[side].creatures).find((entity) => entity.id === id)).filter(Boolean).map((entity) => `${entity.name} reçoit un bouclier`),
    ].join(' ; ')}</p>
    {rendu?.AnnonceTour ? <rendu.AnnonceTour annonce={annonceTourVisible} /> : <div className="rpg-annonce-tour" style={{ '--rpg-annonce-tour-duree': `${dureeAnnonceTour}ms` }} role="status" aria-live="polite" aria-atomic="true">
      {annonceTourVisible && <p key={annonceTourVisible.token} className={`rpg-annonce-tour__bandeau is-${annonceTourVisible.camp}`}><span className="rpg-annonce-tour__lamp" aria-hidden="true" /><strong>{annonceTourVisible.camp === 'joueur' ? 'Votre tour' : 'Tour de l’adversaire'} · Tour {annonceTourVisible.numeroTour}</strong><span className="rpg-annonce-tour__lamp" aria-hidden="true" /></p>}
    </div>}
    <RpgVagueTour annonce={!fini ? annonceTourVisible : null} />
    {prixPvFlash && <span key={`prix-pv-${prixPvFlash}`} className="rpg-prix-pv-vignette" aria-hidden="true" />}
    <div className={`moba__surface${secousseEcran.ecran ? ` rpg-combat-screen-shake--${secousseEcran.ecran % 2 ? 'a' : 'b'}` : ''}`} data-screen-impact={secousseEcran.ecran ? 'combat' : undefined} data-apercu-carte={apercu || apercuAnnonceOuvert ? 'ouvert' : undefined} inert={Boolean(cerclesSacrifice.length || etape === 'mulligan' || etape === 'choix' || fini || duel.moba.centerChoice || apercuAnnonceOuvert || apercu || confirmerSortie || parametresOuverts || cimetiere || selectionAscension.apercuId || (recherche?.cote === 'joueur'))}>
    <header className="moba__header" inert={selectionAscension.rituel ? true : undefined}>
      <div className="moba__brand"><span>LE SABLIER <i>✦</i> DUEL SOLO</span><h1>MOBA <small>Les trois voies</small></h1></div>
      <div className="moba__header-meta"><span className="moba__gold-reserves"><span className="moba__gold-reserve"><span aria-hidden="true">Vous</span><RpgGoldCounter cote="joueur" montant={duel.joueur.or ?? 0} label="Votre or" prochainRevenu={rpgProchainRevenuOr(duel)} /></span><span className="moba__gold-reserve"><span aria-hidden="true">Adv.</span><RpgGoldCounter cote="sorcier" montant={duel.sorcier.or ?? 0} label="Or adverse" /></span></span><strong className="moba__turn-number" aria-label={`Tour ${rpgNumeroTour(duel)}`}>Tour {rpgNumeroTour(duel)}</strong><span className="moba__trial">{modeHistoire ? `HISTOIRE · CHAPITRE ${chapitreIndex + 1}/${MOBA_HISTOIRE.length}` : 'ESSAI · DUEL SOLO'}</span>{onToggleSound && <button type="button" className="moba__back moba__sound" aria-pressed={sonActif} aria-label={sonActif ? 'Couper tous les sons' : 'Activer tous les sons'} onClick={onToggleSound}><span aria-hidden="true">{sonActif ? '♫' : '♪'}</span> <span className="moba__sound-label">{sonActif ? 'Son activé' : 'Son coupé'}</span></button>}{rendu?.VolumesDuel && onToggleSound && onChangeVolumeSfx && onChangeVolumeVoix && onChangeVolumeMusique && <button type="button" ref={boutonParametres} className="moba__back moba__settings-button" aria-label="Paramètres audio" aria-haspopup="dialog" aria-expanded={parametresOuverts} onClick={() => setParametresOuverts(true)}><span aria-hidden="true">⚙</span></button>}<button type="button" ref={boutonQuitter} className="moba__back moba__quit" aria-label="Quitter la partie" onClick={() => setConfirmerSortie(true)}>← <span>Quitter la partie</span></button></div>
    </header>
    <div className="moba__intro">
      <p className="moba__notice">{modeHistoire ? `${MOBA_HISTOIRE[chapitreIndex].titre} · ${deckSorcier?.name} · Conquérez 2 voies pour avancer` : 'Affrontez l’IA · Conquérez 2 voies pour gagner · Decks de 30 cartes adaptés au MOBA'}</p>
      <details className="moba__rules"><summary>Règles du plateau</summary><div>
        <p>La réserve d’Ascension est hors du paquet. Sacrifiez les créatures du type demandé dont les coûts imprimés totalisent exactement le seuil : cette Ascension se joue en plus de vos poses normales.</p>
        <p>Trois voies indépendantes : 20 / 15 / 20 PV par camp et 2 / 1 / 2 emplacements. Conquérir deux voies remporte la partie.</p>
        <p>Chaque créature attaque une fois par tour et peut viser une créature adverse sur toute voie active. Un Défenseur attire les attaques, y compris Attaque ciblée et Envol ; Infiltration ignore cette priorité. Une créature À distance est protégée par une mêlée placée devant elle, sauf contre Attaque ciblée ou Envol. Une créature avec Envol ne peut être visée que par À distance, Attaque ciblée ou une autre créature avec Envol. Infiltration reste visible uniquement aux attaquants avec Infiltration ou Clairvoyance, et frappe sans riposte sauf face à Clairvoyance. Les sorts et effets activés ne peuvent pas la cibler tant qu’elle a Infiltration. Les zones, arrivées et morts restent applicables.</p>
        <p>Après la conquête du centre, le vainqueur conserve sa case centrale et peut y jouer. Les créatures centrales participent aux deux voies latérales actives ; les PV restants du centre disparaissent.</p>
        <p>Chaque camp gagne 1 pièce au début de son premier tour, 2 dès le deuxième, 3 dès le quatrième et 4 à partir du septième ; il conserve son or non dépensé. Jouer une carte coûte son prix imprimé en pièces. Une créature ne se sacrifie pas contre de l’or ; envoyer un site au cimetière avec le crâne rapporte 2 pièces ; détruire une créature adverse ne rapporte pas d’or. Une créature peut riposter dès son arrivée, mais la commande Défendre attend son prochain tour. Seule une créature avec Rapidité peut attaquer ou utiliser son effet activé dès son arrivée, sauf pendant le premier tour de la partie. Les Sandales de Tislit donnent +1/+1 et Envol en MOBA et s’attachent uniquement pendant votre tour ; les jetons ne se jouent pas depuis la main, mais sont créés par des effets. Chaque camp peut invoquer autant de créatures par tour que son or, les places disponibles et les autres règles le permettent. Aucune carte ne doit être remise dans le deck pour une invocation normale. Les armes jouées depuis la main coûtent leur prix imprimé en or, sans seuil de tour. Les armes ne sont pas limitées en nombre par tour. Après avoir attaqué, une créature ne peut pas être sacrifiée avant le début de son prochain tour. Choisissez les victimes parmi vos créatures dégagées (hors Sites) : la dernière choisie est la case de la nouvelle créature, sans second appui.</p>
        <p>Un deck vide ne provoque pas de fatigue. Certaines cartes et fenêtres de réponse ne sont pas encore disponibles.</p>
      </div></details>
    </div>
    <div className="moba__scoreboard" aria-label="Score de conquête">
      {['joueur', 'sorcier'].map((side) => <div key={side} className={`moba__player moba__player--${side}${partieCommencee && actif === side ? ' is-active' : ''}`}>
        <span className="moba__player-emblem" aria-hidden="true"><img src={cardArt(side === 'joueur' ? 'tin-hinan' : (deckPour('sorcier').cardIds.find((id) => cardById(id)?.kind === 'creature') ?? 'ifrit-des-ergs'))} alt="" /></span>
        <span className="moba__player-name"><small>{partieCommencee && side === actif ? 'TOUR ACTIF' : 'DUELLISTE'}</small><strong>{noms[side]}</strong></span>
        <span className="moba__player-score" aria-label={`${scores[side]} voies conquises sur 2`}><Marque active={scores[side] > 0} /><Marque active={scores[side] > 1} /><small>{scores[side]} / 2</small></span>
      </div>)}
      <div className="moba__score-center"><span>◆</span><small>CONQUÊTE</small></div>
    </div>
    {rendu?.FaceDownHand ? <rendu.FaceDownHand count={duel.sorcier.main.length} /> : <div className="moba__hidden-hand" aria-label={`Main adverse : ${duel.sorcier.main.length} cartes, faces cachées`}><div aria-hidden="true">{Array.from({ length: Math.min(duel.sorcier.main.length, 7) }, (_, index) => <span key={index} />)}</div><small>Main adverse · {duel.sorcier.main.length}</small></div>}
    {['sorcier', 'joueur'].map((side) => <div className={`moba__piles moba__piles--${side}`} role="group" aria-label={side === 'joueur' ? 'Vos zones de cartes' : 'Zones de l’IA'} key={side}>
      <ZoneReserveAscension duel={duel} cote={side} ouverte={reserveAscensionOuverte === side && !selectionAscension.rituel} disponible={etape === 'tour' && !iaAgit && !carte && !fini} onOpen={ouvrirReserveAscension} />
      {rendu?.CardPile ? <><rendu.CardPile count={duel[side].deck.length} label="Paquet" variant="deck" /><rendu.CardPile count={duel[side].cimetiere.length} label="Cimetière" variant="graveyard" cartes={duel[side].cimetiere} topCard={duel[side].cimetiere.at(-1)} onClick={(event) => ouvrirCimetiere(side, event)} /></> : <><span className="moba__pile-fallback" data-moba-pile="deck">Paquet · {duel[side].deck.length}</span><button type="button" className="moba__pile-fallback" data-moba-pile="cimetiere" disabled={!duel[side].cimetiere.length} onClick={(event) => ouvrirCimetiere(side, event)}>Cimetière · {duel[side].cimetiere.length}<RpgBrumeCimetiere cartes={duel[side].cimetiere} /></button></>}
    </div>)}
    <p className="moba__sr-only" role="status" aria-live="polite">{Object.values(mouvementsCartes).map((mouvement) => `${mouvement.cote === 'joueur' ? 'Vous' : 'Le sorcier'} ${mouvement.type === 'recherche' ? (mouvement.cote === 'joueur' ? 'ajoutez' : 'ajoute') : mouvement.type === 'pioche' ? (mouvement.cote === 'joueur' ? 'piochez' : 'pioche') : (mouvement.cote === 'joueur' ? 'défaussez' : 'défausse')} ${mouvement.nombre} carte${mouvement.nombre > 1 ? 's' : ''}${mouvement.type === 'recherche' ? ' du paquet à la main' : ''}.`).join(' ')}</p>
    {Object.entries(mouvementsCartes).map(([id, mouvement]) => <span key={id} className={`moba__card-flight moba__card-flight--${mouvement.type}`} data-moba-card-move={`${mouvement.cote}-${mouvement.type}`} aria-hidden="true" style={{ left: mouvement.x, top: mouvement.y, '--flight-dx': `${mouvement.dx}px`, '--flight-dy': `${mouvement.dy}px`, '--flight-delay': `${mouvement.delai}ms` }}>
      <span className="moba__card-flight-face" style={mouvement.cote === 'joueur' && mouvement.type !== 'pioche' ? { backgroundImage: `url("${cardArt(mouvement.carteId)}")` } : undefined} />
      {mouvement.type === 'recherche' && <span className="rpg-trace-recherche" />}
      <span className="moba__card-flight-label">{mouvement.type === 'recherche' ? 'TROUVÉE' : mouvement.type === 'pioche' ? 'PIOCHE' : 'DÉFAUSSE'}{mouvement.nombre > 1 ? ` ×${mouvement.nombre}` : ''}</span>
    </span>)}
    <div className="moba__ai-status" role="status">{iaBloquee ? <><span>{erreur} </span><button type="button" onClick={() => { setErreur(''); setIaBloquee(false); }}>Réessayer</button></> : iaAgit ? 'L’IA réfléchit…' : ''}</div>
    <div inert={iaAgit}>
    {duel.mobaSortEnAttente && !fini && (() => {
      const attente = duel.mobaSortEnAttente;
      const carteAttendue = cardById(attente.carteId);
      if (!carteAttendue) return null;
      const cibleAttendue = cibleSortEnAttente(duel, attente);
      return <div className={`moba__pending-spell moba__pending-spell--${attente.cote}`} role="status" aria-label={`${attente.armeMoba ? 'Arme' : 'Sort'} ${attente.cote === 'sorcier' ? 'adverse' : 'joué'}, en attente : ${carteAttendue.name}. Cible : ${cibleAttendue}.`}>
        {rendu?.ApercuCarteAppuiLong
          ? <button type="button" className="moba__pending-art" aria-label={`Voir la fiche de ${carteAttendue.name}`} onClick={(event) => ouvrirApercu(carteAttendue.id, null, event.currentTarget)}><img src={cardArt(carteAttendue)} alt="" /><RpgCadreCarte carte={carteAttendue} table /><RpgElementCarte carte={carteAttendue} /></button>
          : <span className="moba__pending-art"><img src={cardArt(carteAttendue)} alt="" /><RpgCadreCarte carte={carteAttendue} table /><RpgElementCarte carte={carteAttendue} /></span>}
        <div className="moba__pending-copy"><small>{attente.armeMoba ? 'ARME' : 'SORT'} {attente.cote === 'sorcier' ? 'ADVERSE' : 'JOUÉ'} · EN ATTENTE</small><strong title={carteAttendue.name}>{carteAttendue.name}</strong><span title={cibleAttendue}>⌖ {cibleAttendue}</span></div>
      </div>;
    })()}
    {choixCoutDemande && <RpgChoixCoutInvocation key={choixCoutDemande.carteId} duel={duel} cote={choixCoutDemande.cote} carteId={choixCoutDemande.carteId} interactionsApercu={interactionsApercu}
      onAnnuler={() => setChoixCoutDemande(null)}
      onChoisirNormal={rpgInvocationNormalePossible(duel, choixCoutDemande.cote, cardById(choixCoutDemande.carteId))
        ? () => { const demande = choixCoutDemande; setChoixCoutDemande(null); setInvocationNormale(demande.carteId); poser(demande.lane, demande.slot, demande.carteId, demande.sacrificeIds, null, true); }
        : null}
      onChoisir={(choix) => { const demande = choixCoutDemande; setChoixCoutDemande(null); poser(demande.lane, demande.slot, demande.carteId, demande.sacrificeIds, choix); }} />}
    {carte && nombreSacrificesCarte(carte) > 0 && (etape === 'tour' || rpgMobaPeutEmbuscade(duel, mainSide, carte)) && <div className="moba__sacrifice-hint" role="status">
      {cardById(carte).ascension ? <>
        Ascension prête pour {cardById(carte).name} : choisissez la place de l’un des sacrifices sélectionnés. Les sacrifices seront payés à la résolution.
        <button type="button" onClick={() => { setCarte(null); setSacrificesChoisis([]); ouvrirReserveAscension('joueur'); }}>Modifier les sacrifices</button>
      </> : <>Retour au deck pour {cardById(carte).name} : {retourMobaChoisi.length}/{nombreSacrificesCarte(carte)}. Touchez les cartes de votre main à remettre dans le deck, puis une case libre de la voie. <button type="button" onClick={() => { setRetourMobaChoisi([]); }}>Recommencer</button> <button type="button" onClick={() => { setCarte(null); setRetourMobaChoisi([]); setErreur(''); }}>Annuler</button></>}
    </div>}
    {/* Chaque voie conquise révèle uniquement son calque de ruines, à la même
        projection que la carte. Le centre garde sa case au camp vainqueur. */}
    {duel.moba.lanes.filter((lane) => !lane.active).map((lane) =>
      <div key={lane.id} className="moba__map-ruin" data-moba-ruin={lane.id}
        aria-hidden="true" style={{ backgroundImage: `url("${import.meta.env.BASE_URL}${plateauMoba.ruines[lane.id]}")` }} />)}
    <div className="moba__field-scroll" role="region" aria-label="Plateau des trois voies" tabIndex={0}>
    <div className="moba__battlefield" ref={terrainRef}>
    <RpgAmbiancePlateau plateau={plateauMoba.id} />
    <RpgCiblesAvantImpactOrbe attentes={impactOrbe.attentes} />
    {Object.entries(projectilesVisuels).map(([id, tir]) => <RpgProjectileCombat key={id} tir={tir} moba />)}
    {Object.entries(signaturesVisuelles).map(([id, effet]) => {
      const Composant = effet.type === 'feu' ? rendu?.RoueDeFeu : rendu?.TempeteSable;
      return Composant ? <Composant key={id} effet={effet} /> : null;
    })}
    {Object.entries(tonnerresVisibles).map(([id, effet]) => <RpgTonnerre key={id} effet={effet} />)}
    {glitchsArrivee.map(effet => <RpgGlitchArrivee key={`glitch-${effet.id}`} effet={effet} />)}
    {Object.entries(coupsVisibles).map(([id, effet]) => <RpgCoups key={id} effet={effet} />)}
    {Object.entries(mortsVisibles).map(([id, effet]) => <RpgMorts key={id} effet={effet} />)}
    {Object.entries(chocsVisuels).map(([id, choc]) => <span key={id} className="moba__exchange-clash" data-moba-clash="" aria-hidden="true" style={{ left: choc.x, top: choc.y }}><i /><i /></span>)}
    {Object.entries(ripostesVisuelles).map(([id, effet]) => <span key={id} className="rpg-counterattack-slashes moba__counterattack-slashes" data-moba-counterattack={effet.cible} style={effet.rect} aria-hidden="true"><i className="rpg-counterattack-slashes__slash rpg-counterattack-slashes__slash--a" /><i className="rpg-counterattack-slashes__slash rpg-counterattack-slashes__slash--b" /></span>)}
    {Object.entries(poidsVisibles).map(([id, impact]) => <RpgPoidsCoups key={id} impact={impact} surfaceRef={terrainRef} />)}
    {Object.values(impactsIndividuels).map((impactIndividuel) => impactIndividuel.positions && <svg key={impactIndividuel.token} className={`moba__impact-cinema${impactIndividuel.tirCible ? ' is-targeted' : ''}`} viewBox={`0 0 ${impactIndividuel.positions.width} ${impactIndividuel.positions.height}`} preserveAspectRatio="none" aria-hidden="true">
      {impactIndividuel.source && impactIndividuel.destination && <>
        <circle className="moba__impact-source" cx={impactIndividuel.source.x} cy={impactIndividuel.source.y} r="17" />
        {!impactIndividuel.tirCible && <line className="moba__impact-trail" x1={impactIndividuel.source.x} y1={impactIndividuel.source.y} x2={impactIndividuel.destination.x} y2={impactIndividuel.destination.y} pathLength="1" />}
      </>}
      {impactIndividuel.impacts.map((impact, index) => impact.point && <g key={`${impact.id}-${index}`} className={`moba__impact-mark${impact.critique ? ' is-critical' : ''}`} transform={`translate(${impact.point.x} ${impact.point.y})`}>
        <ellipse className="rpg-impact-ombre" cy="18" rx="37" ry="11" />
        <ellipse className="rpg-impact-onde" cy="18" rx="37" ry="11" />
        <circle className="moba__impact-burst" r="22" />
        <text className="moba__impact-number" x={impact.decalageX || undefined} y="-18" textAnchor="middle">−{impact.montant}</text>
      </g>)}
    </svg>)}
    {/* Pas de flèche pour les attaques ; conserver les assignations de blocage. */}
    {rendu?.BlockerArrows && <rendu.BlockerArrows tableRef={terrainRef} assignments={indications.blockArrows} resolveTarget={rpgMobaArrowTarget} />}
    <p className="moba__sr-only" aria-live="polite">{indications.descriptions.join(' ; ')}</p>

    <div className="moba__lanes" data-moba-joined-lane={rattachement?.laneId || undefined} data-moba-joined-side={rattachement?.side || undefined}>
      {duel.moba.lanes.map((lane) => <section key={lane.id} className={`moba__lane${lane.active ? '' : ` is-conquered is-conquered--${lane.conqueredBy}${lane.id !== 'center' ? ' is-sealed' : ' is-center-conquered'}`}`} aria-label={voies[lane.id]}>
        {conquetesVisuelles[lane.id] && <div key={conquetesVisuelles[lane.id].token} className={`moba__conquest-fx moba__conquest-fx--${conquetesVisuelles[lane.id].side}`} aria-hidden="true"><i /><i /><i /></div>}
        {['sorcier', 'joueur'].map((side) => <div className={`moba__side moba__side--${side}${rattachement?.side === side && lane.id === 'center' ? ' is-joined-center' : ''}${rattachement?.side === side && lane.id === rattachement.laneId ? ' is-joined-flank' : ''}${!lane.active && lane.id === 'center' && lane.conqueredBy !== side ? ' is-lost-center' : ''}`} key={side} inert={!mobaVoieJouable(duel.moba, side, lane.id)} aria-hidden={!mobaVoieJouable(duel.moba, side, lane.id)}>
          {!fini && lane.active && rpgVieCritique(lane.hp[side], mobaVieMaxPourCamp(duel.moba, side, lane.id)) && <RpgDangerVie cote={side} />}
          {side === 'joueur' && <div className="moba__frontline" aria-hidden="true"><span>✦</span></div>}
          {/* Les PV du centre disparaissent ; les deux flancs gardent leurs jauges. */}
          {!(lane.id === 'center' && lane.conqueredBy === side) && <div className="moba__health" data-moba-lane-hp={`@moba:${lane.id}:${side}`}><span>{noms[side]}</span><div className={`moba__health-bar${!fini && lane.active && rpgVieCritique(lane.hp[side], mobaVieMaxPourCamp(duel.moba, side, lane.id)) ? ' is-danger' : ''}`} role="progressbar" aria-label={`${voies[lane.id]}, ${noms[side]}`} aria-valuemin={0} aria-valuemax={mobaVieMaxPourCamp(duel.moba, side, lane.id)} aria-valuenow={lane.hp[side]}><i style={{ width: `${lane.hp[side] / mobaVieMaxPourCamp(duel.moba, side, lane.id) * 100}%` }} /></div><strong key={`${lane.id}-${side}-${lane.hp[side]}`} className={events.some((e) => e.laneId === lane.id && e.targetSide === side && e.damage > 0 && !e.prix) ? 'is-damaged' : prixParVoie[`${lane.id}:${side}`] > 0 ? 'is-priced' : prixParVoie[`${lane.id}:${side}`] < 0 ? 'is-refunded' : soinsVoies.some((e) => e.laneId === lane.id && e.side === side && e.healing > 0) ? 'is-healed' : ''}>{lane.hp[side]}<small> / {mobaVieMaxPourCamp(duel.moba, side, lane.id)}</small></strong>{Boolean(prixParVoie[`${lane.id}:${side}`]) && <span key={`prix-${lane.id}-${side}-${prixParVoie[`${lane.id}:${side}`]}`} className={`moba__lane-price${prixParVoie[`${lane.id}:${side}`] < 0 ? ' is-refund' : ''}`} aria-hidden="true">{prixParVoie[`${lane.id}:${side}`] > 0 ? `−${prixParVoie[`${lane.id}:${side}`]}` : `+${Math.abs(prixParVoie[`${lane.id}:${side}`])}`} PV</span>}{soinsParVoie[`${lane.id}:${side}`] > 0 && <span key={soinsVoiesEtat.token} className="moba__lane-heal" aria-hidden="true">+{soinsParVoie[`${lane.id}:${side}`]}</span>}{etape === 'tour' && !iaAgit && !destruction && !site && !defausse && !fini && side === defenseur && lane.active && cibleRapideEnCours && !cibleVoieEnCours && rpgMobaCiblesIndividuelles(duel, actif, cibleRapideEnCours, lane.id).directe && <button type="button" className="moba__attack-direct" aria-label={`Attaquer directement ${voies[lane.id].toLowerCase()} de ${noms[side]}`} onClick={() => declarer(cibleRapideEnCours, null, lane.id)}>⚔ Attaquer</button>}</div>}
          {['tour', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !destruction && side === autre(mainSide) && lane.active && carte && MOBA_MAGIES_VOIES.includes(carte) && !defausse && !fini && rpgMobaPeutPayer(duel, mainSide, cardById(carte)) && <button type="button" className="moba__lane-target" aria-label={`Cibler ${voies[lane.id]} de ${noms[side]}`} onClick={() => lancerSurVoie(lane.id)}>✦ Cibler cette voie</button>}
          {['tour', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !destruction && side === mainSide && lane.active && carte && MOBA_MAGIES_PRIX.includes(carte) && (!MOBA_MAGIES_TRANSFERT.includes(carte) && !MOBA_MAGIES_SPATIALES.includes(carte) || !prixLane) && lane.hp[side] > cardById(carte).prixPv && !defausse && !fini && rpgMobaPeutPayer(duel, mainSide, cardById(carte)) && <button type="button" className="moba__lane-target" aria-label={`Payer ${cardById(carte).prixPv} PV de ${voies[lane.id]} de ${noms[side]}`} onClick={() => payerDepuisVoie(lane.id)}>✦ Payer {cardById(carte).prixPv} PV</button>}
          {['tour', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !destruction && side === autre(mainSide) && lane.active && carte && MOBA_MAGIES_TRANSFERT.includes(carte) && (!MOBA_MAGIES_PRIX.includes(carte) || prixLane) && (!poidsLie || cibleSortPrimaire) && !defausse && !fini && rpgMobaPeutPayer(duel, mainSide, cardById(carte)) && <button type="button" className="moba__lane-target" aria-label={`Transférer les PV de ${voies[lane.id]}`} onClick={() => transfererVoie(lane.id)}>✦ Transférer les PV de cette voie</button>}
          {etape === 'arrivee' && !Number.isFinite(duel.arriveeEnAttente?.abordage) && duel.arriveeEnAttente?.carteId === 'maitre-du-marteau' && side === autre(arriveeSide) && lane.active && mobaVoiesCombat(duel.moba, getEntity(arriveeSide, duel.arriveeEnAttente.entiteId)?.mobaLane)[0] === lane.id && <button type="button" className="moba__lane-target" aria-label={`Frapper ${voies[lane.id]} de ${noms[side]} avec le Maître`} onClick={() => choisirCibleArrivee('sorcier')}>✦ Frapper {mobaVoiesCombat(duel.moba, getEntity(arriveeSide, duel.arriveeEnAttente.entiteId)?.mobaLane).length > 1 ? 'les deux voies' : 'cette voie'}</button>}
          {['tour', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && !destruction && side === mainSide && lane.active && carte && MOBA_MAGIES_SPATIALES.includes(carte) && (!MOBA_MAGIES_PRIX.includes(carte) || prixLane) && !defausse && !fini && rpgMobaPeutPayer(duel, mainSide, cardById(carte)) && <button type="button" className="moba__lane-target" aria-label={`Appliquer ${cardById(carte)?.name} sur ${voies[lane.id]}`} onClick={() => lancerMagie(carte, null, lane.id, prixLane)}>✦ Cibler cette voie</button>}
          {etape === 'tour' && !destruction && side === actif && lane.active && carte && MOBA_MAGIES_SOINS.includes(carte) && !defausse && !fini && rpgMobaPeutPayer(duel, actif, cardById(carte)) && <button type="button" className="moba__lane-target" aria-label={`Soigner ${voies[lane.id]} de ${noms[side]}`} onClick={() => soignerVoie(lane.id)}>✦ Soigner cette voie</button>}
          <div className="moba__slots">{lane.slots[side].map((id, i) => {
            const entity = id && getEntity(side, id);
            const miss = signalMissCarte(combatFeedback?.miss[id], defenseVisuelle[`${side}:${id}`]);
            const isAttacker = id && attaquants.includes(id);
            const isBlocked = id && Object.values(blocages).some((ids) => ids.includes(id));
            const isRapidTarget = id && etape === 'blocage' && (duel.combatDeclare?.cibleIndividuelle?.cibleId === id || Object.values(duel.combatDeclare?.ciblesAttaque ?? {}).includes(id));
            const mayAttack = etape === 'tour' && (!cibleRapideEnCours || cibleRapideEnCours === id) && !carte && !defausse && side === actif && entity && rpgPeutAttaquer(entity) && !camp.manaChoixEnAttente && !fini;
            const mayTarget = !duel.combatDeclare?.cibleIndividuelle && etape === 'blocage' && !defausse && !carte && side === actif && isAttacker && !duel.combatDeclare?.ciblesAttaque?.[id];
            const mayTargetRapide = etape === 'tour' && side === defenseur && entity && cibleRapideEnCours && rpgMobaCiblesIndividuelles(duel, actif, cibleRapideEnCours).cibles.includes(id);
            const chosenAttacker = cible && getEntity(actif, cible);
            const mayBlock = !duel.combatDeclare?.cibleIndividuelle && etape === 'blocage' && !duel.combatDeclare?.blocages && !defausse && !carte && side === defenseur && entity && chosenAttacker && !duel.combatDeclare?.ciblesAttaque?.[cible] && chosenAttacker.mobaLane === entity.mobaLane && ((blocages[cible] ?? []).includes(id) || (!entity.attaquee && !estEtourdie(entity) && !(entity.gelToursRestants > 0) && !(entity.empecheBlocageToursRestants > 0) && rpgPeutBloquerAttaquant(entity, chosenAttacker) && !rpgEstProtegee(chosenAttacker, cardColors(cardById(entity.carteId)))));
            const mayDeathTarget = Boolean(destruction && side === autre(destruction.cote) && entity && ciblesDestruction.has(id));
            const maySiteTarget = Boolean(site && !destruction && !defausse && !recherche && side === site.cote && entity && ciblesSite.has(id));
            const carteCiblee = carte && (MOBA_MAGIES_CIBLEES.includes(carte) || MOBA_ARMES.includes(carte) || poidsLie);
            const carteReanimation = MOBA_MAGIES_REANIMATION.includes(carte);
            const carteArmeVivante = carte === 'lame-des-ergs';
            const carteSite = cardById(carte)?.kind === 'site';
            const estSitePose = cardById(entity?.carteId)?.kind === 'site';
            const siteCube = estSitePose;
            const annuleArmeSite = Boolean(carteEstArme(cardById(carte)) && estSitePose && !destruction && !site && !defausse && !fini);
            const carteSoin = carte && MOBA_MAGIES_SOINS.includes(carte);
            const cartePrix = carte && MOBA_MAGIES_PRIX.includes(carte);
            const carteTransfert = carte && MOBA_MAGIES_TRANSFERT.includes(carte);
            const nombreSacrifices = nombreSacrificesCarte(carte);
            const carteAscension = Boolean(carte && cardById(carte)?.ascension);
            // Le prix d'une invocation ordinaire vient de la main : les voies
            // n'ont plus de victime à désigner, seulement une case libre.
            const retourPret = !carteAscension && nombreSacrifices > 0 && retourMobaChoisi.length === nombreSacrifices;
            const maySacrifice = carteAscension && (etape === 'tour' && side === actif) && entity && carte && nombreSacrifices > 0
              && sacrificesChoisis.length < nombreSacrifices && !sacrificesChoisis.includes(id) && !entity.attaquee && cardById(entity.carteId)?.kind !== 'site'
              && mobaVoieJouable(duel.moba, side, lane.id) && !defausse && !fini && rpgMobaPeutPayer(duel, mainSide, cardById(carte));
            const sacrificeCible = Boolean(carteAscension && entity && !entity.attaquee && sacrificesChoisis.includes(id));
            const failleId = `faille:${({ left: 0, center: 2, right: 3 })[lane.id] + i}`;
            const mayTeleport = Boolean(activationFaille && side === 'joueur' && !id && choixFaille.has(failleId));
            const annuleFaille = activationFaille && id === activationSource;
            const mayPlace = ((etape === 'tour' && side === actif) || (side === mainSide && rpgMobaPeutEmbuscade(duel, mainSide, carte)))
              && (carteAscension ? (nombreSacrifices > 0 ? sacrificeCible : !id) : (!id && (nombreSacrifices === 0 || retourPret)))
              && mobaVoieJouable(duel.moba, side, lane.id) && carte
              && (carteAscension ? sacrificesChoisis.length === nombreSacrifices : (nombreSacrifices === 0 || retourPret))
              && (!carteCiblee || carteArmeVivante) && !carteSoin && !cartePrix && !carteTransfert && !MOBA_MAGIES_SPATIALES.includes(carte) && !defausse && !fini && rpgMobaPeutPayer(duel, mainSide, cardById(carte));
            const campCibleMagie = MOBA_ARMES.includes(carte) || MOBA_MAGIES_ALLIEES.includes(carte) || (carte === 'defi-du-jarl' && !cibleSortPrimaire) ? mainSide : autre(mainSide);
            const maySpellTarget = ['tour', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && (side === campCibleMagie || MOBA_MAGIES_NEUTRES.includes(carte)) && mobaVoiesCombat(duel.moba, entity?.mobaLane).length > 0 && carteCiblee && !defausse && !fini
              && (!MOBA_ARMES.includes(carte) || !entity.mur)
              && !(carteEstArme(cardById(carte)) && estSitePose)
              && (carte !== 'brise-lame' || armesPortees(entity).length > 0)
              && (carte !== 'memoire-de-l-armurerie' || (duel[mainSide].cimetiere.includes('sabre-maudit') && !rpgEstProtegee(entity, cardColors(cardById('sabre-maudit')))))
              && !(cardById(carte)?.effet?.type === 'retour-main' && cardById(entity?.carteId)?.kind === 'site')
              && (MOBA_ARMES.includes(carte) || rpgCibleSortVisible(entity))
              && rpgMobaPeutPayer(duel, mainSide, cardById(carte)) && cibleRespecteCoutMax(cardById(carte), entity) && !rpgEstProtegee(entity, cardColors(cardById(carte)))
              && (MOBA_ARMES.includes(carte) || !rpgEstProtegeeDesSorts(entity, cardColors(cardById(carte))));
            const arriveeOffensive = MOBA_ARRIVEES_HOSTILES.includes(duel.arriveeEnAttente?.carteId);
            const mayArrivalTarget = etape === 'arrivee' && (Number.isFinite(duel.arriveeEnAttente?.abordage) ? side === autre(arriveeSide) && entity && rpgMobaCiblesPrise(duel, arriveeSide).includes(id) : (MOBA_ARRIVEES_NEUTRES.includes(duel.arriveeEnAttente?.carteId) || side === (arriveeOffensive ? autre(arriveeSide) : arriveeSide)) && (cardById(duel.arriveeEnAttente?.carteId)?.arrivee?.porteeGlobale || MOBA_ARRIVEES_ALLIEES.includes(duel.arriveeEnAttente?.carteId) || mobaPartageVoie(duel.moba, entity?.mobaLane, getEntity(arriveeSide, duel.arriveeEnAttente?.entiteId)?.mobaLane)) && mobaVoiesCombat(duel.moba, entity?.mobaLane).length > 0 && !fini
              && rpgCibleArriveeAPortee(duel, arriveeSide, entity)
              && (entity.id !== duel.arriveeEnAttente?.entiteId || cardById(duel.arriveeEnAttente?.carteId)?.arrivee?.cibleSoi)
              && (!(['gardienne-du-croissant', 'veilleuse-des-citernes'].includes(duel.arriveeEnAttente?.carteId)) || cardById(entity.carteId)?.kind !== 'site')
              && cibleRespecteCoutMax(cardById(duel.arriveeEnAttente?.carteId), entity)
              && rpgCibleEmbuscadeLegale(duel, arriveeSide, cardById(duel.arriveeEnAttente?.carteId), entity)
              && (!cardById(duel.arriveeEnAttente?.carteId)?.arrivee?.attaquanteSeulement || (duel.arriveeEnAttente?.attaquants ?? []).includes(entity.id))
              && (duel.arriveeEnAttente?.carteId !== 'kraken' || cardHasPrintedType(entity.carteId, 'Navire'))
              && (duel.arriveeEnAttente?.carteId === 'guetteuse-des-marees' ? cardById(entity.carteId)?.kind !== 'site' : !rpgEstProtegee(entity, cardColors(cardById(duel.arriveeEnAttente?.carteId))))) && !fini;
            const position = { lane: lane.id, side, slot: i, id };
            const cibleGlisser = Boolean(glissement && peutDeposer(glissement, position));
            const peutGlisserBloqueur = !duel.combatDeclare?.cibleIndividuelle && side === 'joueur' && entity && etape === 'blocage' && defenseur === 'joueur'
              && duel.moba.lanes.flatMap((origin) => origin.slots[actif]).some((attackerId) => attackerId && getEntity(actif, attackerId)?.mobaLane === entity.mobaLane && peutDeposer({ type: 'bloqueur', id }, { ...position, side: actif, id: attackerId }));
            const statutDefenseur = side === defenseur && entity
              ? (prioriteDefenseur?.prioritaires.has(id) ? 'prioritaire' : prioriteDefenseur?.protegees.has(id) ? 'protegee' : null) : null;
            const positionProps = { 'data-moba-position': '', 'data-moba-lane': lane.id, 'data-moba-side': side, 'data-moba-slot': i, 'data-moba-entity': id || undefined, 'data-rpg-guide-cible': entity && !destruction && !site && !selectionAscension.rituel && !maySacrifice && !mayPlace && (mayArrivalTarget || mayTargetRapide || maySpellTarget) ? 'true' : undefined,
              ...(!rendu?.TableCard && statutDefenseur === 'protegee' ? { tabIndex: 0, role: 'group', 'aria-label': `${entity.name}. ${descriptionPrioriteDefenseur(statutDefenseur)}` } : {}),
              onDragOver: (event) => { if (peutDeposer(glissementRef.current, position)) { event.preventDefault(); if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'; } },
              onDrop: (event) => { if (peutDeposer(glissementRef.current, position)) { event.preventDefault(); deposerGlissement(glissementRef.current, position); } finGlissement(); },
            };
            const carteEntiteSurCase = entity ? rpgCarteEvolution(cardById(entity.carteId), entity) : null;
            const armeEntiteSurCase = entity ? cardById(entity.arme?.carteId ?? entity.armes?.[0]) : null;
            const rechargeActivationSurCase = entity ? rpgActivationRechargeRestante(entity) : 0;
            const rechargeArmeSurCase = entity ? rpgActivationArmeRechargeRestante(entity) : 0;
            const badgeActivationCreatureSurCase = Boolean(carteEntiteSurCase?.activation && (carteEntiteSurCase.activation.niveauMinimum ?? 1) <= (carteEntiteSurCase.niveauEvolution ?? 1));
            const badgeActivationArmeSurCase = Boolean(armeEntiteSurCase?.activation && (armeEntiteSurCase.activation.niveauMinimum ?? 1) <= (armeEntiteSurCase.niveauEvolution ?? 1));
            const etats = etatsCreature(entity, duel);
            const label = entity ? `${entity.name}, ${noms[side]}, ${voies[lane.id]}, ${estSitePose ? (entity.siteEveille ? `${cardById(entity.carteId)?.structure ? 'structure' : 'site éveillé'}, ${entity.pv} PV` : 'site protégé') : `attaque ${entity.atk}, défense ${entity.pv} sur ${entity.pvMax}`}${etats.length ? `, ${etats.join(', ')}` : ''}${mayTargetRapide || isRapidTarget ? ', cible de l’attaque' : ''}${(cibleSortPrimaire === id || (etape === 'arrivee' && duel.arriveeEnAttente?.cibleOni === id)) ? ', première cible sélectionnée' : maySpellTarget ? (MOBA_ARMES.includes(carte) ? ', porteur de l’arme' : ', cible de magie') : ''}${maySacrifice ? ', sacrifier pour invoquer' : sacrificeCible ? ', sacrifice sélectionné, invoquer à cette place' : ''}${mayDeathTarget ? ', cible de la destruction du Ghul' : ''}${maySiteTarget ? ', cible de la Source de Bimini' : ''}${mayArrivalTarget && !destruction ? (Number.isFinite(duel.arriveeEnAttente?.abordage) ? ', cible de prise en cale' : arriveeOffensive || MOBA_ARRIVEES_NEUTRES.includes(duel.arriveeEnAttente?.carteId) ? ', cible de la capacité' : duel.arriveeEnAttente?.carteId === 'volva-soigneuse' ? ', cible de soin' : duel.arriveeEnAttente?.carteId === 'faiseur-de-passage' ? ', cible d’infiltration' : duel.arriveeEnAttente?.carteId === 'guetteuse-des-marees' ? ', alliée à exiler temporairement' : ', cible de bouclier') : ''}` : `${voies[lane.id]}, ${noms[side]}, emplacement ${i + 1}${mayPlace ? (carteReanimation ? ', réanimer ici' : carteArmeVivante ? ', créer le Chien porteur ici' : carteSite ? ', installer le Site ici' : ', invoquer') : ''}`;
            const sortiesCase = rpgAnimationsReduites() ? [] : Object.values(sortiesVisuelles).filter((item) => item.laneId === lane.id && item.side === side && item.slot === i
              // Un retour très rapide met fin à son départ, même dans une autre case.
              && !rpgMobaSortieRemplacee(item, retoursExil));
            const tourbillons = sortiesCase.length > 0 && <div className="moba__departure-zone" aria-hidden="true">{sortiesCase.map((effet) => <TourbillonEau key={effet.effectId} effet={effet} effetNefaste={effetsNefastes[effet.entityId]} />)}</div>;
            const fantomesCase = fantomes.filter((item) => item.laneId === lane.id && item.side === side && item.slot === i);
            const critiquesDisparues = Object.entries(combatFeedback?.critiques ?? {}).filter(([, effet]) => effet.position?.laneId === lane.id && effet.position?.side === side && effet.position?.slot === i)
              .map(([critiqueId, effet]) => <span className="moba__critique-disparue" key={`${critiqueId}-${effet.token}`}><RpgCritiqueVisuel /></span>);
            const missDisparus = Object.entries(combatFeedback?.miss ?? {}).filter(([, effet]) => effet.position?.laneId === lane.id && effet.position?.side === side && effet.position?.slot === i)
              .map(([missId, effet]) => <span className="moba__critique-disparue" key={`miss-${missId}-${effet.token}`}><RpgMissVisuel esquive={Boolean(effet.esquive)} /></span>);
            const Fantome = rendu?.FantomeCarteDetruite ?? RpgAdieuAutonome;
            const adieux = fantomesCase.map((effet) => <Fantome key={effet.effectId} effet={effet} effetNefaste={effetsNefastes[effet.entityId]} onTermine={(effectId) => setFantomes((old) => old.filter((item) => item.effectId !== effectId))} />);
            const invocationEnCours = Boolean(entity && cerclesSacrifice.some((effet) => effet.entiteArriveeId === id || (rituelSacrificeRef.current && effet.entityId === id)));
            const soutien = entity && <>
              {entreesVisuelles[id] && !invocationEnCours && !rendu?.TableCard && cardById(entity.carteId)?.kind !== 'site' && <RpgPortailInvocation key={`portail-${entreesVisuelles[id].token}`} carte={cardById(entity.carteId)} />}
              {entreesVisuelles[id] && !invocationEnCours && !rendu?.TableCard && <span key={`lumiere-${entreesVisuelles[id].token}`} className="rpg-lumiere-invocation rpg-lumiere-invocation--case" style={rpgLumiereElementaire(cardById(entity.carteId))} aria-hidden="true" />}
              {entreesVisuelles[id] && !invocationEnCours && !rendu?.TableCard && rpgEstLegendaire(cardById(entity.carteId)) && <RpgEntreeLegendaire key={`legende-${entreesVisuelles[id].token}`} />}
              {entreesVisuelles[id] && !invocationEnCours && <span key={`entree-${entreesVisuelles[id].token}`} className={`moba__summon-fx${entreesVisuelles[id].origine === 'retour-exil' ? ' moba__summon-fx--retour-exil' : ''}`} aria-hidden="true"><i /><i /><i /></span>}
              {!rendu?.TableCard && paradesVisuelles[id] && <RpgEclatsBouclier key={paradesVisuelles[id].token} effet={paradesVisuelles[id]} entite={entity} />}
              {!rendu?.TableCard && (sortFx[id]?.action ?? combatFx[id])?.impactVerifie && <RpgFissureImpact key={(sortFx[id]?.action ?? combatFx[id])?.token ?? 'hit'} />}
              {boucliersAjoutes[id] && <span key={`bouclier-${boucliersAjoutes[id]}`} className="moba__shield-fx" aria-hidden="true"><i /></span>}
              {!rendu?.TableCard && soinsCreatures[id] && <span key={`soin-${soinsCreatures[id].token}`} className="moba__creature-heal" aria-hidden="true">+{soinsCreatures[id].montant}</span>}
            </>;
            const sacrifice = rendu?.CercleMagique ? cerclesSacrifice
              .filter((effet) => effet.laneId === lane.id && effet.side === side && effet.slot === i)
              .map((effet) => <div className="moba__sacrifice-zone" key={effet.effectId} aria-hidden="true">
                <img className="moba__sacrifice-victim" src={cardArt(effet.cardId)} alt="" />
                <rendu.CercleMagique effet={{ ...effet, relativementAuSlot: true }} onTermine={terminerCercleMoba} />
              </div>) : null;
            const ascensionSelection = entity ? selectionAscension.pourCreature(duel, side, entity, reserveAscensionDisponible) : null;
            const menuPossible = Boolean((rendu?.TableCard || rpgMobaCiblesArme(duel, 'joueur', id).length > 0) && entity && !estEtourdie(entity) && !entity.attaquee && side === 'joueur' && actif === 'joueur' && etape === 'tour' && !iaAgit && !fini && !carte && !defausse && !destruction && !site && !recherche && !activationSource && !activationArmeSource && !cibleRapideEnCours && !selectionAscension.rituel);
            const action = () => { if (annuleFaille) { annulerChoix(); return; } if (mayTeleport) { activerCapacite('joueur', activationSource, { cibleId: failleId }); return; } if (annuleArmeSite) { annulerChoix(); return; } if (menuPossible) { setMenuCreature(id); return; } if (selectionAscension.rituel) { if (ascensionSelection?.cliquable) ascensionSelection.onChoisir(); return; } if (destruction) { if (mayDeathTarget) choisirCibleDestruction(id); return; } if (site) { if (maySiteTarget) choisirCibleSite(id); return; } if (maySacrifice) { const victimes = [...sacrificesChoisis, id]; setSacrificesChoisis(victimes); if (victimes.length === nombreSacrifices) poser(lane.id, i, carte, victimes); return; } if (mayPlace) { if (carteReanimation || carteArmeVivante) lancerMagie(carte, null, lane.id, null, null, i); else poser(lane.id, i, carte, carteAscension ? sacrificesChoisis : [], null, invocationNormale === carte, retourPret ? retourMobaChoisi : null); } else if (mayArrivalTarget) choisirCibleArrivee(id); else if (mayTargetRapide) choisirCibleRapide(id); else if (maySpellTarget) lancerSurCreature(id); else if (mayTarget) setCible(id); else if (mayBlock) assigner(id); else if (mayAttack) choisirAttaquant(id); };
            if (entity && rendu?.TableCard) {
              const TableCard = rendu.TableCard;
              return <div className={`moba__real-slot${cibleGlisser ? ' is-moba-drop' : ''}`} key={i} {...positionProps} {...interactionsApercu(entity.carteId, entity)} aria-description={descriptionPrioriteDefenseur(statutDefenseur)}>
                <TableCard effetNefaste={effetsNefastes[entity.id]} attractionDefenseur={attractions.get(`${side}:${entity.id}`)} statutDefenseur={statutDefenseur} onInspectWeapon={(arme, event) => { annulerAppuiLong(); if (maySpellTarget && cardById(carte)?.effet?.type === 'destruction-arme') action(); else ouvrirApercu(arme.id, null, event.currentTarget); }} armeFx={armesAjoutees[`${side}:${entity.id}`]} armeDepartFx={armesRetirees[`${side}:${entity.id}`]} envolTransitionFx={effetsEnvol[`${side}:${entity.id}`]} ticsAfflictionsFx={ticsAfflictions[`${side}:${entity.id}`]} signauxTexte={rpgSignauxTexte(duel, [`${side}:${entity.id}`])} defenseVisuelleFx={defenseVisuelle[`${side}:${entity.id}`]} retourTenaciteFx={retoursTenaciteFx[`${side}:${entity.id}`]} ascensionSelection={ascensionSelection} key={`${entity.id}-${invocationEnCours ? 'rituel' : 'pose'}`} entite={entity} cote={side === 'joueur' ? 'joueur' : 'ennemi'} playerTurn={side === actif && etape === 'tour'} actionFx={sortFx[entity.id]?.action ?? combatFx[entity.id] ?? null} miss={miss} critiqueFx={combatFeedback?.critiques[entity.id]} soin={soinsCreatures[entity.id] ?? null} bouclierFx={paradesVisuelles[entity.id] ?? null} selected={Boolean(isAttacker)} blocking={Boolean(isBlocked)} declaredAttacker={Boolean(duel.combatDeclare?.attaquants?.includes(id))} canTarget={Boolean(annuleFaille || (destruction ? mayDeathTarget : site ? maySiteTarget : (maySacrifice || mayPlace || maySpellTarget || mayArrivalTarget || mayBlock || mayTarget || mayTargetRapide)))} onClick={action}
                  effetMenuOuvert={menuPossible && menuCreature === id}
                  onFermerMenuEffet={() => setMenuCreature(null)}
                  onAttaquerMenu={() => { setMenuCreature(null); if (mayAttack) choisirAttaquant(id); }}
                  activationDispo={menuPossible && rpgMobaChoixActivation(duel, 'joueur', id).length > 0}
                  actionsArme={menuPossible && rpgMobaCiblesArme(duel, 'joueur', id).length ? [{
                    id: 'arme', label: `Activer l’effet de l’arme ${cardById(entity.arme?.carteId)?.name}`,
                    onActiver: () => { setMenuCreature(null); setActivationArmeSource(id); setAttaquants([]); setCible(null); },
                  }] : []}
                  onActiver={() => { setMenuCreature(null); setActivationSource(id); setAttaquants([]); setCible(null); }}
                  onDefendre={menuPossible && cardById(entity.carteId)?.kind !== 'site' ? () => { const res = rpgDefendre(duel, 'joueur', id); setMenuCreature(null); afficherResultat(res); } : null}
                  evolution={menuPossible && side === 'joueur' && cardById(entity.carteId)?.kind !== 'site' ? (() => {
                    const fiche = rpgCarteEvolution(cardById(entity.carteId), entity);
                    const prix = rpgPrixEvolution(fiche, entity);
                    if (prix == null) return null;
                    return { niveau: (entity.niveauEvolution ?? 1) + 1, prix, refus: rpgRefusEvoluerCreature(duel, 'joueur', id),
                      onEvoluer: () => { const avant = instantaneDestructions(); const res = rpgEvoluerCreature(duel, 'joueur', id); setMenuCreature(null); if (afficherResultat(res)) montrerDestructions(avant); } };
                  })() : null}
                  defensePossible={rpgPeutDefendre(duel, 'joueur', id)}
                  onEnvoyerCimetiere={menuPossible && cardById(entity.carteId)?.kind === 'site' ? () => { const avant = instantaneDestructions(); const res = rpgEnvoyerCreatureCimetiere(duel, 'joueur', id); setMenuCreature(null); if (afficherResultat(res)) { montrerDestructions(avant); if (duel.effetCreatureEnAttente) setEtape('reponse-arrivee'); } } : null}
                  moba={{ className: `moba__slot has-creature${invocationEnCours ? ' is-invoking' : ''}${isAttacker ? ' is-attacking' : ''}${isBlocked ? ' is-blocking' : ''}${cible === id || isRapidTarget || cibleSortPrimaire === id || (etape === 'arrivee' && duel.arriveeEnAttente?.cibleOni === id) ? ' is-target' : ''}${sacrificeCible ? ' is-sacrifice' : ''}${combatFeedback?.critiques[id] ? ' is-moba-critique' : ''}`, disabled: destruction ? !mayDeathTarget : site ? !maySiteTarget : !(mayTeleport || annuleFaille || annuleArmeSite || menuPossible || maySacrifice || mayPlace || mayAttack || mayTarget || mayBlock || maySpellTarget || mayArrivalTarget || mayTargetRapide || peutGlisserBloqueur), ariaLabel: label, draggable: Boolean(!destruction && peutGlisserBloqueur), onPointerDown: !destruction && peutGlisserBloqueur ? (event) => glisserTactile(event, { type: 'bloqueur', id }) : undefined, onDragStart: !destruction && peutGlisserBloqueur ? (event) => glisserSouris(event, { type: 'bloqueur', id }) : undefined, onDragEnd: finGlissement }} />
                {adieux.length > 0 && <div className="moba__ghost-zone" aria-hidden="true">{adieux}</div>}
                {sacrifice}
                {critiquesDisparues}
                {missDisparus}
                {soutien}
                {tourbillons}
              </div>;
            }
            const voieJouable = mobaVoieJouable(duel.moba, side, lane.id);
            const libelleCase = !voieJouable ? ['VOIE FERMÉE', 'FERMÉE']
              : !mayPlace ? ['EMPLACEMENT', 'LIBRE']
                : carteReanimation ? ['RÉANIMER', 'RANIMER']
                  : carteArmeVivante ? ['CRÉER LE CHIEN', 'CHIEN']
                    : carteSite ? ['INSTALLER', 'SITE'] : ['INVOQUER', 'POSER'];
            const slot = <button type="button" data-etourdie={estEtourdie(entity) ? 'true' : undefined} data-defenseur-ciblage={statutDefenseur ?? undefined} aria-description={[descriptionPrioriteDefenseur(statutDefenseur), entity && estDefenseur(entity) && 'Défenseur : ne peut pas attaquer', descriptionAttractionDefenseur(attractions.get(`${side}:${id}`)), miss && (miss.esquive ? 'Esquive réussie' : 'Attaque ratée (MISS)')].filter(Boolean).join('. ') || undefined} data-ascension-material={ascensionSelection?.eligible ? entity.id : undefined} data-ascension-order={ascensionSelection?.numero || undefined} aria-pressed={ascensionSelection ? Boolean(ascensionSelection.numero) : undefined} aria-label={mayTeleport ? `Téléporter le Capitaine : ${voies[lane.id]}, case ${i + 1}` : ascensionSelection?.label ?? label} title={entity ? cardById(entity.carteId)?.text || entity.name : undefined} className={`moba__slot${mayTeleport ? ' is-faille-destination' : ''}${entity ? ' has-creature' : ' is-empty'}${!siteCube && entity && rpgActivationRechargeRestante(entity) === 0 && rpgEstEffetReponse(rpgCarteEvolution(cardById(entity.carteId), entity)) ? ' has-reponse-badge' : ''}${siteCube ? ` rpg-card--site rpg-card--elem-${cardById(entity.carteId)?.element}` : ''}${entity && classeBouclier(cardById(entity.carteId), entity) ? ' rpg-carte-bouclier' : ''}${entity?.envol ? ' is-envol' : ''}${rpgSouffreMalInvocation(entity) ? ' is-summoning-sick' : ''}${entity?.attaquee || entity?.aActiveEffetCeTour || entity?.defensePreparee ? ' is-attacked is-action-effectuee' : ''}${miss ? ' is-miss' : ''}${invocationEnCours ? ' is-invoking' : ''}${isAttacker ? ' is-attacking' : ''}${isBlocked ? ' is-blocking' : ''}${(cible === id || isRapidTarget || cibleSortPrimaire === id || (etape === 'arrivee' && duel.arriveeEnAttente?.cibleOni === id)) && id ? ' is-target' : ''}`} disabled={selectionAscension.rituel ? !ascensionSelection?.cliquable : destruction ? !mayDeathTarget : site ? !maySiteTarget : !(mayTeleport || annuleFaille || annuleArmeSite || menuPossible || maySacrifice || mayPlace || mayAttack || mayTarget || mayBlock || maySpellTarget || mayArrivalTarget || mayTargetRapide || peutGlisserBloqueur)} draggable={Boolean(!destruction && peutGlisserBloqueur)} onPointerDown={!destruction && peutGlisserBloqueur ? (event) => glisserTactile(event, { type: 'bloqueur', id }) : undefined} onDragStart={!destruction && peutGlisserBloqueur ? (event) => glisserSouris(event, { type: 'bloqueur', id }) : undefined} onDragEnd={finGlissement} onClick={action}>
              {siteCube ? <><span className="rpg-site-cube" data-site-carte={entity.carteId} data-site-etape={rpgEtapeVisuelleSite(cardById(entity.carteId), entity)} data-site-derniere={cardById(entity.carteId)?.site?.recompense === 'effets' && entity.heures?.restants === 1 ? 'true' : undefined} aria-hidden="true"><span className="rpg-site-cube__face"><img key={cardArtEntite(entity)} className="rpg-card__img--site-stage" src={cardArtEntite(entity)} alt="" /><span className="rpg-site-cube__energie" /></span></span>{entity.heures?.restants > 0 && <span className="rpg-card__compteurs-creature" aria-hidden="true"><CompteurCarte type="heures" valeur={entity.heures.restants} /></span>}<RpgPvSite carte={cardById(entity.carteId)} entite={entity} pose /></> : entity ? <><RpgLueurArme key={entity.id} armes={armesPortees(entity)} token={armesAjoutees[`${side}:${entity.id}`]} autonome /><RpgDepartArme effet={armesRetirees[`${side}:${entity.id}`]} /><img src={cardArtEntite(entity)} alt="" /><RpgCadreCarte carte={cardById(entity.carteId)} entite={entity} afficherActivation={false} table chrome />{!estSitePose && <IconesCarte carte={cardById(entity.carteId)} entite={entity} effetsActives={defenseVisuelle[`${side}:${entity.id}`]} className="rpg-card-icones--colonne rpg-card-icones--moba-simple" />}{badgeActivationCreatureSurCase && <RpgBadgeActivation carte={carteEntiteSurCase} entite={entity} rechargeToursRestants={rechargeActivationSurCase} className={badgeActivationArmeSurCase ? 'rpg-card__effet-badge--duo-principal' : ''} decoratif indisponible={rechargeActivationSurCase > 0 || (!rpgEstEffetReponse(carteEntiteSurCase) && rpgActivationAttendProchainTour(entity))} />}{!estSitePose && <RpgBadgeEffetPassif carte={carteEntiteSurCase} entite={entity} className={badgeActivationArmeSurCase ? 'rpg-card__effet-badge--duo-principal' : ''} />}{badgeActivationArmeSurCase && <RpgBadgeActivation carte={armeEntiteSurCase} rechargeToursRestants={rechargeArmeSurCase} className={(badgeActivationCreatureSurCase || rpgEffetPassifMontre(carteEntiteSurCase, entity)) ? 'rpg-card__effet-badge--arme-duo' : 'rpg-card__effet-badge--arme-seule'} decoratif indisponible={rechargeArmeSurCase > 0} />} <span className="moba__slot-label"><b>{entity.name}</b><small>{!estSitePose && <em>⚔ {entity.atk}</em>}<em key={`defense-${defenseVisuelle[`${side}:${entity.id}`]?.blocage ?? 0}`} className={`moba__stat-defense${defenseVisuelle[`${side}:${entity.id}`]?.blocage ? ' is-blocage-actif' : ''}`}>◆ {entity.pv}/{entity.pvMax}</em></small></span>{isAttacker && <span className="moba__slot-tag">ATTAQUE</span>}{isBlocked && <span className="moba__slot-tag">BLOQUE</span>}{isRapidTarget && <span className="moba__slot-tag">CIBLÉE</span>}</> : <span className="moba__empty-label" aria-hidden="true"><i>{mayPlace ? '+' : '◇'}</i><span className="moba__empty-label-long">{libelleCase[0]}</span><span className="moba__empty-label-short">{libelleCase[1]}</span></span>}
              {entity && <ManaCost carte={cardById(entity.carteId)} compact entite={entity} />}
              {entity && <RpgElementCarte carte={cardById(entity.carteId)} />}
              {entity && <RpgEffetNefaste token={effetsNefastes[entity.id]} />}
              {entity && <RpgPrioriteDefenseur statut={statutDefenseur} />}
              {entity && !estSitePose && <RpgContourDefenseur carte={cardById(entity.carteId)} />}
              {entity && <RpgAttractionDefenseur attraction={attractions.get(`${side}:${id}`)} />}
              {entity && !carteSite && <><RpgAfflictionsVisuelles entite={entity} /><RpgTicsAfflictions effets={ticsAfflictions[`${side}:${entity.id}`]} /><RpgRetourTenacite effet={retoursTenaciteFx[`${side}:${entity.id}`]} /><RpgEnvolTransition effet={effetsEnvol[`${side}:${entity.id}`]} /><RpgDegelVisuel entite={entity} /><RpgDegagementVisuel entite={entity} /><RpgFinPoisonVisuel entite={entity} /><RpgTexteEtat entite={entity} signaux={rpgSignauxTexte(duel, [`${side}:${entity.id}`])} tenacite={retoursTenaciteFx[`${side}:${entity.id}`]} /></>}
              {entity && miss && <RpgMissVisuel key={miss.token} esquive={Boolean(miss.esquive)} />}
              {entity && combatFeedback?.critiques[id] && <RpgCritiqueVisuel key={combatFeedback.critiques[id].token} />}
            </button>;
            const menuArmeSimple = menuPossible && menuCreature === id && <div className="moba__buttons" role="group" aria-label={`Actions de ${entity.name}`}>
              {mayAttack && <button type="button" aria-label="Attaquer" onClick={() => { setMenuCreature(null); choisirAttaquant(id); }}>⚔</button>}
              <button type="button" aria-label={`Activer l’effet de l’arme ${cardById(entity.arme?.carteId)?.name}`} onClick={() => { setMenuCreature(null); setActivationArmeSource(id); setAttaquants([]); setCible(null); }}><RpgEffetArmeIcon /></button>
              {rpgMobaChoixActivation(duel, 'joueur', id).length > 0 && <button type="button" aria-label="Activer l’effet" onClick={() => { setMenuCreature(null); setActivationSource(id); }}>ϟ</button>}
              <button type="button" aria-label="Défendre" disabled={!rpgPeutDefendre(duel, 'joueur', id)} onClick={() => { setMenuCreature(null); afficherResultat(rpgDefendre(duel, 'joueur', id)); }}>⛨</button>
            </div>;
            return adieux.length ? <div className={`moba__ghost-slot${cibleGlisser ? ' is-moba-drop' : ''}`} key={i} {...positionProps}>{slot}{menuArmeSimple}<div className="moba__ghost-zone moba__ghost-zone--empty" aria-hidden="true">{adieux}</div>{sacrifice}{critiquesDisparues}{missDisparus}{soutien}{tourbillons}</div> : <div className={`moba__plain-slot${cibleGlisser ? ' is-moba-drop' : ''}`} key={i} {...positionProps}>{slot}{menuArmeSimple}{sacrifice}{critiquesDisparues}{missDisparus}{soutien}{tourbillons}</div>;
          })}</div>
        </div>)}
      </section>)}
    </div></div></div>
    {annonceSort && rendu?.SpellAnnouncement && <rendu.SpellAnnouncement annonce={annonceSort} camp={annonceSort.camp} nomLanceur={noms[annonceSort.camp]} />}
    <RpgReponsesSurPlateau surfaceRef={plateauRef}
      entites={!apercuAnnonceOuvert && !apercu && !confirmerSortie && !parametresOuverts && !cimetiere ? reponsesSurPlateau.filter(e => !cardById(e.carteId)?.activation?.reponseAttaque) : []}
      onActiver={(id) => activerReponse('joueur', id)} />
    {etape === 'tour' && actif === 'joueur' && !fini && !defausse && !destruction && !site && !recherche && !carte && !activationArmeSource && !selectionAscension.rituel && <section className="moba__controls" aria-label="Capacités des créatures">
      <div className="moba__buttons">
        {!activationSource ? duel.joueur.creatures.filter(e => rpgMobaChoixActivation(duel, 'joueur', e.id).length > 0).map(e =>
          <button type="button" key={e.id} onClick={() => { setActivationSource(e.id); setAttaquants([]); setCible(null); }}>Activer {rpgCarteEvolution(cardById(e.carteId), e)?.activation?.nom ?? 'l’effet'} · {e.name}</button>)
          : <><strong>{activationFaille ? 'Choisissez une case vide bleue sur le plateau pour vous téléporter et frapper dans sa colonne.' : `Choisissez les cibles de ${duel.joueur.creatures.find(e => e.id === activationSource)?.name} :`}</strong>
            {!activationFaille && rpgMobaChoixActivation(duel, 'joueur', activationSource).map(choix => {
              const cible = [...duel.joueur.creatures, ...duel.sorcier.creatures].find(e => e.id === choix.cibleId);
              const champion = duel.joueur.creatures.find(e => e.id === choix.championId);
              const cibleSecondaire = duel.sorcier.creatures.find(e => e.id === choix.cibleSecondaireId);
              const nomVoie = e => { const cote = duel.joueur.creatures.includes(e) ? 'joueur' : 'sorcier'; const voie = duel.moba.lanes.find(l => l.slots[cote].includes(e?.id)); return voie ? `${voies[voie.id]}, case ${voie.slots[cote].indexOf(e.id) + 1}` : ''; };
              return <button type="button" key={JSON.stringify(choix)} onClick={() => activerCapacite('joueur', activationSource, choix)}>{choix.zone ? libelleZoneMoba(choix.zone) : choix.voieSoin ? `Voie ${voies[choix.voieSoin]}` : choix.cibleId === null ? 'Résoudre la capacité' : champion ? `${champion.name} (${nomVoie(champion)}) contre ${cible?.name} (${nomVoie(cible)})` : choix.armeCarteId ? `${cardById(choix.armeCarteId)?.name} → ${cible?.name} (${nomVoie(cible)})` : cibleSecondaire ? `Deux cibles : ${cible?.name} (${nomVoie(cible)}) et ${cibleSecondaire.name} (${nomVoie(cibleSecondaire)})` : cardById(duel.joueur.creatures.find(e => e.id === activationSource)?.carteId)?.activation?.effet?.choixDegats ? `Cible unique : ${cible?.name} (${nomVoie(cible)})` : `${cible?.name} (${nomVoie(cible)})`}</button>;
            })}
            {!activationFaille && <button type="button" onClick={() => setActivationSource(null)}>Annuler</button>}</>}
      </div>
    </section>}
    <RpgReponseAttaque duel={duel} sources={reponsesSurPlateau.filter(e => cardById(e.carteId)?.activation?.reponseAttaque)} onActiver={(id, cibleId) => activerReponse('joueur', id, cibleId)} onPasser={() => resoudre()} />
    {etape === 'tour' && actif === 'joueur' && !fini && !defausse && !destruction && !site && !recherche && !carte && !activationSource && activationArmeSource && !selectionAscension.rituel &&
      <section className="moba__controls" aria-label="Capacités des armes"><strong>Choisissez la cible de l’arme :</strong><div className="moba__buttons">
        {duel.joueur.creatures.filter(e => e.id === activationArmeSource).flatMap(e => rpgMobaCiblesArme(duel, 'joueur', e.id).map(id => {
          const cible = [...duel.joueur.creatures, ...duel.sorcier.creatures].find(c => c.id === id);
          const camp = duel.joueur.creatures.includes(cible) ? 'joueur' : 'sorcier';
          const voie = duel.moba.lanes.find(l => l.slots[camp].includes(id));
          return <button type="button" key={`${e.id}:${id}`} data-arme-cible={id} onClick={() => activerArmeCiblee(e.id, id)}>⚔ {e.name} · {cardById(e.arme?.carteId)?.name} → {cible?.name} ({voie ? `${voies[voie.id]}, case ${voie.slots[camp].indexOf(id) + 1}` : ''}, {noms[camp]})</button>;
        }))}
      </div></section>}
    <div className="moba__controls" inert={selectionAscension.rituel ? true : undefined}><div className="moba__phase"><span>✦</span><div><small>TOUR {rpgNumeroTour(duel)} · VOTRE STRATÉGIE</small><strong>{etape === 'arrivee' ? 'Choix de la cible' : etape === 'reponse-creature' ? 'Arrivée de la créature' : etape === 'reponse-sort' ? (arriveeSansReponse ? 'Arrivée de l’arme' : 'Réponse au sort') : etape === 'reponse-arrivee' ? 'Réponse à la capacité' : etape === 'fin' ? 'Réponse de fin de tour' : etape === 'blocage' ? 'Réponse à l’attaque' : defausse ? 'Défausse' : duel.attaqueJouee === actif ? 'Après le combat' : 'Phase principale'}</strong></div></div>{duel.brouillardCombat && <abbr className="moba__fog" title="Voile actif : les créatures ne peuvent pas infliger de dégâts de combat ce tour." aria-label="Voile actif : les créatures ne peuvent pas infliger de dégâts de combat ce tour">☁<span> Voile</span></abbr>}{camp.prochaineArriveeAbordage && <abbr className="moba__boarding" title="La prochaine créature jouée ce tour a Abordage." aria-label="La prochaine créature jouée ce tour a Abordage">⚓<span> Abordage</span></abbr>}{rendu?.PhaseTrack && <div className="moba__phase-track"><rendu.PhaseTrack current={phaseVisuelle} jouees={[]} steps={MOBA_PHASE_STEPS} ariaLabel="Repères du tour MOBA" currentSuffix="repère actuel" /></div>}<div className="moba__buttons">
      {annonceRepondable && !apercuAnnonceOuvert && <button type="button" ref={boutonRevoirAnnonce} aria-label={`Voir l’annonce de ${carteAnnonce.name}`} onClick={() => { setAnnoncesApercues((anciennes) => anciennes.filter((item) => item !== attenteAnnonce)); }}>Voir l’annonce</button>}
      {destruction || site ? null : etape === 'tour' ? <>{attaqueTousDisponible && <button type="button" className="moba__attack-all" title="Attaques successives : cibles légales choisies automatiquement, Défenseurs prioritaires" data-attaque-directe="tous" onClick={lancerAttaqueTous}>Attaquer avec tous ({vagueAttaqueTous.length})</button>}{cibleRapideEnCours && cibleVoieEnCours && <div role="group" aria-label="Choisir la voie de l’attaque"><span>Choisissez la voie de cette attaque :</span>{mobaVoiesCombat(duel.moba, getEntity(actif, cibleRapideEnCours)?.mobaLane).filter((voie) => rpgMobaCiblesIndividuelles(duel, actif, cibleRapideEnCours, voie).cibles.includes(cibleVoieEnCours)).map((voie) => <button key={voie} type="button" onClick={() => declarer(cibleRapideEnCours, cibleVoieEnCours, voie)}>{voies[voie]}</button>)}<button type="button" onClick={() => setCibleVoieEnCours(null)}>Changer de cible</button></div>}
      {cibleRapideEnCours && !cibleVoieEnCours && (() => {
        const voiesAttaque = mobaVoiesCombat(duel.moba, getEntity(actif, cibleRapideEnCours)?.mobaLane);
        return voiesAttaque.filter((voie) => rpgMobaCiblesIndividuelles(duel, actif, cibleRapideEnCours, voie).directe).map((voie) => <button key={voie} type="button" onClick={() => declarer(cibleRapideEnCours, null, voie)}>{voiesAttaque.length > 1 ? `Attaquer directement ${voies[voie].toLowerCase()}` : 'Attaquer directement la voie'}</button>);
      })()}<button type="button" className="moba__primary" disabled={fini || !!cibleRapideEnCours || !!defausse || camp.manaChoixEnAttente} onClick={finTour}>Fin du tour <span>→</span></button></> : etape === 'blocage' ? (resolutionAutomatique ? <span role="status">Résolution automatique de l’attaque…</span> : repondant === 'joueur' && !iaAgit ? <button type="button" className="moba__primary" disabled={!!defausse} onClick={() => resoudre()}>{duel.combatDeclare?.cibleIndividuelle ? 'Passer et résoudre l’attaque →' : peutOuvrirPorte(blocages) ? 'Déclarer les bloqueurs →' : 'Résoudre le combat →'}</button> : null) : etape === 'fin' ? <button type="button" className="moba__primary" disabled={!!defausse} onClick={passerFinTour}>Passer et commencer mon tour →</button>  : etape === 'reponse-sort' && !arriveeSansReponse ? <button type="button" className="moba__primary" disabled={!!defausse} onClick={passerSort}>Passer et résoudre le sort →</button> : etape === 'reponse-arrivee' ? <button type="button" className="moba__primary" disabled={!!defausse} onClick={passerEffetCreature}>Passer et résoudre l’effet →</button> : null}
    </div>
    {/* Les consignes restent disponibles aux lecteurs d’écran sans texte visible sous les commandes. */}
    <p className="moba__hint moba__sr-only" aria-live="polite">{!destruction && etape === 'reponse-creature' && <><strong>{cardById(duel.mobaCreatureEnAttente?.carteId)?.name} → {voies[duel.mobaCreatureEnAttente?.laneId]} · {noms[duel.mobaCreatureEnAttente?.cote]} · emplacement {(duel.mobaCreatureEnAttente?.slot ?? 0) + 1}.</strong>{' '}</>}{!destruction && etape === 'reponse-sort' && <><strong>{cardById(duel.mobaSortEnAttente?.carteId)?.name} → {duel.mobaSortEnAttente?.laneId ? `${duel.mobaSortEnAttente.carteId === 'festin-des-vaillants' ? 'Alliés + ' : ''}${voies[duel.mobaSortEnAttente.laneId]} · ${noms[duel.mobaSortEnAttente.cibleCote]}${duel.mobaSortEnAttente.carteId === 'le-poids' && duel.mobaSortEnAttente.cibleId ? ` + ${getEntity(autre(duel.mobaSortEnAttente.cote), duel.mobaSortEnAttente.cibleId)?.name ?? 'créature ciblée'}` : ''}` : `${duel.mobaSortEnAttente?.cibleNom} · ${noms[duel.mobaSortEnAttente?.cibleCote]}` }.</strong>{' '} </>}{!destruction && etape === 'reponse-sort' && !arriveeSansReponse && !iaAgit && !defausse ? (carte && MOBA_MAGIES_PRIX.includes(carte) && (!MOBA_MAGIES_TRANSFERT.includes(carte) && !MOBA_MAGIES_SPATIALES.includes(carte) || !prixLane) ? 'Choisissez une voie pour payer.' : carte ? 'Cible ?' : 'Répondez ou passez.') : instruction}</p>
    {(erreur || (!destruction && (carte || cibleRapideEnCours || activationArmeSource) && !defausse && !fini)) && <div className="moba__directive">
      {prioriteDefenseur && <p className="moba__priorite-defenseur" data-defenseur-message="" aria-hidden="true">{textePrioriteDefenseur(prioriteDefenseur)}</p>}
      {erreur && <p className="moba__error" role="alert">{erreur}</p>}
      {!destruction && (carte || cibleRapideEnCours || activationArmeSource) && !defausse && !fini && <button type="button" className="moba__cancel-choice" onClick={annulerChoix}>Annuler le choix</button>}
    </div>}
    </div>
    {['tour', 'arrivee', 'blocage', 'fin', 'reponse-arrivee', 'reponse-sort', 'reponse-creature'].includes(etape) && <section className="moba__hand" aria-label="Votre main" inert={selectionAscension.rituel ? true : undefined}><div className="moba__handhead"><div><span>VOTRE RÉSERVE</span><h2>Votre main</h2></div><span className="moba__deck-count">PIOCHE <b>{campMainVisible.deck.length}</b></span>{nombrePagesMain > 1 && <div className="moba__hand-pages" aria-label="Pages de la main"><button type="button" aria-label="Page précédente de la main" disabled={pageMainVisible === 0} onClick={() => setPageMain(pageMainVisible - 1)}>‹</button><span>{pageMainVisible + 1} / {nombrePagesMain}</span>{receptionHorsPage && <span className="moba__hand-new-page" aria-hidden="true">Nouvelle carte p. {Math.floor(receptionHorsPage.indexMain / TAILLE_PAGE_MAIN) + 1}</span>}<button type="button" aria-label="Page suivante de la main" disabled={pageMainVisible >= nombrePagesMain - 1} onClick={() => setPageMain(pageMainVisible + 1)}>›</button></div>}</div><div className="moba__hand-cards" style={{ '--hand-count': Math.max(1, cartesMainPage.length) }}>{cartesMainPage.map((id, pageIndex) => {
      const index = debutPageMain + pageIndex;
      const eventail = pageIndex - (cartesMainPage.length - 1) / 2;
      const reception = receptionsMain.find((mouvement) => mouvement.indexMain === index);
      const card = rpgMobaCartePourApercu(cardById(id));
      const cibleRetourMoba = Boolean(carte) && !cardById(carte)?.ascension && nombreSacrificesCarte(carte) > 0 && id !== carte && retourDeckAdmissible(id, cardById(carte)) && etape === 'tour' && !fini;
      const disabled = estCarteIndisponible(id, cibleRetourMoba);
      const eteinte = disabled || (!defausse && !cibleRetourMoba && sansIssueMoba(id));
      const raison = raisonIndisponibleMoba(id, eteinte);
      const specialementJouable = !disabled && !defausse && !iaAgit && ['creature', 'hero'].includes(card.kind) && rpgMobaInvocationSpecialeDisponible(duel, mainSide, id);
      const mythiqueCreature = ['creature', 'hero'].includes(card.kind) && cardRarityInfo(card).key === 'mythique';
      const selected = carte === id && !defausse;
      const peutGlisserCarte = !disabled && !iaAgit && ((etape === 'tour' && actif === 'joueur') || specialementJouable) && ['creature', 'hero', 'site'].includes(card.kind) && !defausse;
      if (rendu?.ManaCost && rendu?.CardStatIcon) {
        const { ManaCost, CardStatIcon } = rendu;
        const creature = ['creature', 'hero'].includes(card.kind);
        return <div className={`moba__hand-item${reception ? ' is-new-card' : ''}`} key={`${id}-${index}`} style={{ '--hand-fan': eventail, '--hand-fan-arc': eventail * eventail }} data-moba-received={reception?.type} {...interactionsApercu(id)}
          onMouseEnter={(event) => onHoverHand?.(card, event)} onMouseLeave={onLeaveHoverHand}
          onFocus={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onHoverHand?.(card, event); }}
          onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) onLeaveHoverHand?.(); }}>
          <button type="button" className={`moba__card moba__real-hand rpg-hand__card rpg-hand__card--img${creature ? ' rpg-hand__card--type-creature' : ''} rpg-hand__card--elem-${card.element} ${cardFrameClass(card)} ${cardMotifClass(card)}${mythiqueCreature ? ' is-mythique-creature' : ''}${selected ? ' is-selected is-targeting' : ''}${eteinte ? ' is-unplayable' : ' is-playable'}${specialementJouable ? ' is-special-ambush' : ''}`} style={{ '--rpg-frame-color': cardFrameColor(card) }} data-card-id={id} aria-disabled={disabled || undefined} aria-description={raison ?? undefined} draggable={Boolean(peutGlisserCarte)} onPointerDown={peutGlisserCarte ? (event) => glisserTactile(event, { type: 'creature', id }) : undefined} onDragStart={peutGlisserCarte ? (event) => glisserSouris(event, { type: 'creature', id }) : undefined} onDragEnd={finGlissement} aria-label={`${card.name}${magieFamille(card) ? `, ${magieFamilleInfo(card).label}` : ''}${card.cost != null ? `, coût imprimé ${card.cost}` : ''}, ${card.text || 'aucune capacité'}`}  aria-pressed={selected} onClick={() => { if (disabled) { expliquerCarte(id); return; } expliquerCarte(null); if (cibleRetourMoba) { setRetourMobaChoisi(retourMobaChoisi.includes(id) ? retourMobaChoisi.filter((x) => x !== id) : [...retourMobaChoisi, id]); return; } jouerCarte(id, index); }}>
            <img draggable="false" className="rpg-hand__img" src={cardArt(id)} alt="" aria-hidden="true" />
            <RpgCadreCarte carte={card} table />
            <RpgBadgeEffetPassif carte={card} />
            <span className="rpg-hand__title"><ManaCost carte={card} showElement={false} /></span>
            <RpgElementCarte carte={card} />
            {magieFamille(card) && <SortSceau carte={card} className="rpg-hand__sceau" />}
            <IconesCarte carte={card} className="rpg-card-icones--colonne rpg-card-icones--main" />
            {creature && <span className="rpg-hand__stats" aria-hidden="true"><span className="rpg-hand__stat rpg-hand__stat--atk"><CardStatIcon type="attack" attaqueCiblee={card.coupRapide} distance={card.distance} /><span className="rpg-stat-value">{card.atk}</span></span><span className="rpg-hand__stat rpg-hand__stat--def"><CardStatIcon type="defense" /><span className="rpg-stat-value">{card.def}</span></span></span>}
            {card.kind === 'site' && <RpgPvSite carte={card} main />}
            {carteEstArme(card) && <span className="rpg-hand__stats" aria-hidden="true"><span className="rpg-hand__stat rpg-hand__stat--atk"><CardStatIcon type="attack" /><span className="rpg-stat-value">{signeBonus(bonusArme(card)?.atk)}</span></span><span className="rpg-hand__stat rpg-hand__stat--def"><CardStatIcon type="defense" /><span className="rpg-stat-value">{signeBonus(bonusArme(card)?.def)}</span></span></span>}
            <span className="moba__sr-only">{card.name}</span>
          </button>
          {reception && <span className="moba__hand-receipt" aria-hidden="true">{reception.type === 'recherche' ? 'TROUVÉE' : 'PIOCHÉE'}</span>}
        </div>;
      }
      return <button type="button" key={`${id}-${index}`} className={`moba__card${mythiqueCreature ? ' is-mythique-creature' : ''}${selected ? ' is-selected' : ''}${specialementJouable ? ' is-special-ambush' : ''}${reception ? ' is-new-card' : ''}`} data-moba-received={reception?.type} aria-disabled={disabled || undefined} aria-description={raison ?? undefined} draggable={Boolean(peutGlisserCarte)} onPointerDown={peutGlisserCarte ? (event) => glisserTactile(event, { type: 'creature', id }) : undefined} onDragStart={peutGlisserCarte ? (event) => glisserSouris(event, { type: 'creature', id }) : undefined} onDragEnd={finGlissement} onClick={() => { if (disabled) { expliquerCarte(id); return; } expliquerCarte(null); if (cibleRetourMoba) { setRetourMobaChoisi(retourMobaChoisi.includes(id) ? retourMobaChoisi.filter((x) => x !== id) : [...retourMobaChoisi, id]); return; } jouerCarte(id, index); }} title={card.text}><span className="moba__card-art"><img src={cardArt(id)} alt="" /><RpgCadreCarte carte={card} /><ManaCost carte={card} /><RpgElementCarte carte={card} /></span><span className="moba__card-info"><b>{card.name}</b><small>{card.kind === 'magie' ? 'MAGIE' : card.kind === 'arme' ? 'ARME' : card.kind === 'site' ? (card.structure ? `STRUCTURE · ${card.def} PV` : 'SITE') : `⚔ ${card.atk}  ◆ ${card.def}`}</small><small className="moba__cardtext">{card.text ? <RpgCardRules carte={card} activationSeparee aideInteractive={false} /> : !card.activation ? 'Aucune capacité.' : ''}<RpgActivationDescription carte={card} aideInteractive={false} /></small></span>{reception && <span className="moba__hand-receipt" aria-hidden="true">{reception.type === 'recherche' ? 'TROUVÉE' : 'PIOCHÉE'}</span>}</button>;
    })}</div></section>}
    </div>
    <details className="moba__journal"><summary>Journal du duel</summary>
      {rendu?.CombatFeedEvent && <div className="moba__journal-tabs" role="group" aria-label="Vue du journal"><button type="button" aria-pressed={vueJournal === 'texte'} onClick={() => { setVueJournal('texte'); setPageJournal(0); }}>Événements</button><button type="button" aria-pressed={vueJournal === 'combat'} onClick={() => { setVueJournal('combat'); setPageJournal(0); }}>Combats</button></div>}
      {vueJournal === 'combat' && rendu?.CombatFeedEvent ? <ol className="rpg-combat-feed__list" aria-label="Échanges de combat">{contenuJournal.slice(pageJournalVisible * 2, pageJournalVisible * 2 + 2).map((event) => <rendu.CombatFeedEvent key={event.id} event={event} />)}</ol> : contenuJournal.slice(pageJournalVisible * 2, pageJournalVisible * 2 + 2).map((line, i) => <p key={i}>{line}</p>)}
      {!contenuJournal.length && <p>{vueJournal === 'combat' ? 'Aucun échange enregistré.' : 'Aucun événement enregistré.'}</p>}
      {pagesJournal > 1 && <div className="moba__journal-pages" aria-label="Pages du journal"><button type="button" aria-label="Page précédente du journal" disabled={pageJournalVisible === 0} onClick={() => setPageJournal(pageJournalVisible - 1)}>‹</button><span>{pageJournalVisible + 1} / {pagesJournal}</span><button type="button" aria-label="Page suivante du journal" disabled={pageJournalVisible >= pagesJournal - 1} onClick={() => setPageJournal(pageJournalVisible + 1)}>›</button></div>}</details>
    </div>

    {reserveAscensionOuverte && <ReserveAscension
      duel={duel}
      cote={reserveAscensionOuverte}
      selection={selectionAscension}
      TableCard={rendu?.TableCard}
      HoverCardPreview={rendu?.HoverCardPreview}
      cartePourApercu={rpgMobaCartePourApercu}
      notesPourApercu={rpgMobaNotesCarte}
      disponible={reserveAscensionDisponible}
      choixEmplacement
      onClose={() => selectionAscension.fermer()}
      onInvoquer={reserveAscensionOuverte === 'joueur' ? (carteId, sacrificeIds) => {
        if (etape !== 'tour' || mainSide !== 'joueur' || iaAgit || carte || fini
          || !ascensionDisponible(duel, 'joueur', carteId)
          || !validerMateriauxAscension(duel.joueur, carteId, sacrificeIds).ok) return;
        setCarte(carteId); setSacrificesChoisis(sacrificeIds);
        setPrixLane(null); setCibleSortPrimaire(null); setErreur('');
        selectionAscension.fermer();
      } : null}
    />}
    {cimetiere && <div className="moba__graveyard-layer" onKeyDown={(event) => {
      if (event.key === 'Escape') { event.stopPropagation(); fermerCimetiere(); }
      if (event.key === 'Tab') {
        const boutons = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')];
        const premier = boutons[0], dernier = boutons[boutons.length - 1];
        if (premier && event.shiftKey && document.activeElement === premier) { event.preventDefault(); dernier.focus(); }
        else if (dernier && !event.shiftKey && document.activeElement === dernier) { event.preventDefault(); premier.focus(); }
      }
    }}>
      {rendu?.CimetiereCarousel ? <rendu.CimetiereCarousel cartes={duel[cimetiere].cimetiere} campLabel={cimetiere === 'joueur' ? 'votre camp' : 'l’IA'} onClose={fermerCimetiere} /> : <div className="moba__overlay" role="dialog" aria-modal="true" aria-label={`Cimetière de ${cimetiere === 'joueur' ? 'votre camp' : 'l’IA'}`}><div className="moba__modal"><h2>Cimetière de {cimetiere === 'joueur' ? 'votre camp' : 'l’IA'}</h2><ul>{duel[cimetiere].cimetiere.slice().reverse().map((id, index) => <li key={`${id}-${index}`}>{cardById(id)?.name ?? id}</li>)}</ul><button type="button" autoFocus onClick={fermerCimetiere}>Fermer le cimetière</button></div></div>}
    </div>}
    {apercu && rendu?.ApercuCarteAppuiLong && <div className="moba__preview-layer" onKeyDown={(event) => {
      if (event.key === 'Escape') { event.stopPropagation(); fermerApercu(); }
      if (event.key === 'Tab') {
        const boutons = [...event.currentTarget.querySelectorAll('button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])')];
        const premier = boutons[0], dernier = boutons[boutons.length - 1];
        if (premier && event.shiftKey && document.activeElement === premier) { event.preventDefault(); dernier.focus(); }
        else if (dernier && !event.shiftKey && document.activeElement === dernier) { event.preventDefault(); premier.focus(); }
      }
    }}><rendu.ApercuCarteAppuiLong carte={rpgMobaCartePourApercu(cardById(apercu.carteId))} notesMoba={rpgMobaNotesCarte(cardById(apercu.carteId))} armes={apercu.armes.map(cardById).filter(Boolean)} furieDeclenchee={Boolean(apercu.entity?.furieDeclenchee)} statsFurie={apercu.entity?.furieDeclenchee ? { atk: apercu.entity.atk, def: apercu.entity.pv } : null} entite={actualiserStatsApercu(apercu.entiteVisuelle ?? apercu.entity, duel)} effetsEpuises={apercu.effetsEpuises} onFermer={fermerApercu} /></div>}
    {etape === 'choix' && !edition && !annoncePremier && <div className="moba__overlay moba__setup-overlay" role="dialog" aria-modal="true" aria-label="Choix des decks">
      <div className="moba__modal moba__setup">
        <div className="moba__setup-kicker"><span>LE SABLIER</span><i aria-hidden="true">✦</i><span>DUEL SOLO</span></div>
        <h2>Préparez votre duel</h2>
        <p>Deux decks. Trois voies. Une seule victoire.</p>
        <div className="moba__setup-rules"><span><b>03</b> voies</span><span><b>20 / 15 / 20</b> PV par voie</span><span><b>02</b> conquêtes pour gagner</span></div>
        <div className="moba__deck-picker-heading"><div><span>VOTRE CAMP</span><h3>Choisissez votre deck</h3></div><p>Cinq decks de départ gratuits, et vos propres créations.</p></div>
        <section className="moba__booster-group" aria-label="Decks de départ et personnels">
          <div className="moba__booster-list">
            {decksPersonnalises.joueur && <BoosterDeck deck={decksPersonnalises.joueur} selected category="Personnalisé pour ce duel" onSelect={() => {}} />}
            {MOBA_DECKS.map((option) => <BoosterDeck key={option.id} deck={option} category="Départ" selected={!decksPersonnalises.joueur && deckPour('joueur')?.id === option.id} onSelect={() => choisirDeck(option.id)} />)}
            {decksPersonnels.map((option) => <BoosterDeck key={option.id} deck={option} category="Personnel" selected={!decksPersonnalises.joueur && deckPour('joueur')?.id === option.id} onSelect={() => choisirDeck(option.id)} />)}
          </div>
        </section>
        <fieldset className="moba__plateau-picker">
          <legend>Choisissez votre plateau</legend>
          <div className="moba__plateau-options">{MOBA_PLATEAUX.map((plateau) => <button
            key={plateau.id} type="button" className={`moba__plateau-option${plateau.id === plateauMoba.id ? ' is-selected' : ''}`}
            aria-pressed={plateau.id === plateauMoba.id} onClick={() => setPlateauMoba(plateau)}>
            <img src={`${import.meta.env.BASE_URL}${plateau.fichier}`} alt="" loading="lazy" />
            <span>{plateau.nom}</span>
          </button>)}</div>
        </fieldset>
        {!validationDeckJoueur.ok && <p className="moba__setup-warning" role="status">{deckPour('joueur') ? `Deck non compatible : ${validationDeckJoueur.raison}` : validationDeckJoueur.raison}</p>}
        <div className="moba__story-start">
          <div><span>✦ CAMPAGNE · {MOBA_HISTOIRE.length} CHAPITRES</span><strong>Du seuil au Styx</strong><small>{MOBA_HISTOIRE.length} duels, {MOBA_HISTOIRE.length} plateaux, {MOBA_HISTOIRE.length} adversaires. Votre deck vous accompagne ; chaque victoire ouvre le chapitre suivant.</small></div>
          <button type="button" className="moba__primary" disabled={!validationDeckJoueur.ok} onClick={demarrerHistoire}>Jouer l’histoire →</button>
        </div>
        <div className="moba__setup-actions">
          <button type="button" onClick={onQuitter}>← Retour au menu</button>
          <button type="button" onClick={() => setEdition('joueur')}>{deckPour('joueur') ? 'Personnaliser le deck' : 'Créer un deck'}</button>
          <button type="button" className="moba__primary" disabled={!validationDeckJoueur.ok} onClick={() => { if (!validationDeckJoueur.ok) return; const adversaire = rpgMobaDeckLibreAleatoire() ?? MOBA_DECKS[0]; setModeHistoire(false); setDeckSorcier(adversaire); setDuel(nouveau(deckPour('joueur'), adversaire)); setEtape('mulligan'); }}>Commencer le duel libre <span aria-hidden="true">→</span></button>
        </div>
      </div>
    </div>}
    {etape === 'choix' && edition && !annoncePremier && <RpgMobaDeckEditor key={edition} inerte={Boolean(apercu)} onOuvrirCarte={rendu?.ApercuCarteAppuiLong ? (id, source) => ouvrirApercu(id, null, source) : null} interactionsApercu={interactionsApercu} deck={deckPour(edition) ?? { cardIds: [], elements: [] }} joueur={noms[edition]} onCancel={() => setEdition(null)} onSave={(deck) => { setDecksPersonnalises((decks) => ({ ...decks, [edition]: deck })); setEdition(null); }} />}
    {etape === 'mulligan' && <div className="moba__overlay moba__mulligan-overlay" inert={Boolean(apercu)} role="dialog" aria-modal="true" aria-label="Votre main de départ"><div className="moba__modal moba__mulligan"><div className="moba__mulligan-intro"><span>PRÉPARATION · {noms[mulliganSide].toUpperCase()}</span><h2>Votre main de départ</h2><p>Touchez les cartes à échanger, ou gardez votre main.</p></div><div className="moba__mulligan-cards">{duel[mulliganSide].main.map((id, index) => {
      const card = cardById(id), choisi = mulliganIndices.includes(index);
      const toggle = () => setMulliganIndices((ids) => ids.includes(index) ? ids.filter((n) => n !== index) : [...ids, index]);
      if (rendu?.CarteMulligan) {
        const CarteMulligan = rendu.CarteMulligan;
        return <div className="moba__mulligan-item" key={`${id}-${index}`} {...interactionsApercu(id)}>
          <CarteMulligan carte={card} index={index} selectionnee={choisi} onBasculer={toggle} afficherIcones={false} moba />
          <IconesCarte carte={rpgMobaCartePourApercu(card)} className="rpg-card-icones--colonne rpg-card-icones--mulligan-moba" />
        </div>;
      }
      return <button type="button" autoFocus={index === 0} key={`${id}-${index}`} aria-pressed={choisi} className={`moba__mulligan-card${choisi ? ' is-selected' : ''}`} onClick={toggle}><img src={cardArt(id)} alt="" /><RpgCadreCarte carte={card} table /><RpgElementCarte carte={card} /><b>{card.name}</b><small>{choisi ? 'À ÉCHANGER' : card.cost != null ? `COÛT ${card.cost}` : cardTypeLine(card)}</small></button>;
    })}</div>{erreur && <p className="moba__error" role="alert">{erreur}</p>}<button type="button" className="moba__primary" onClick={confirmerMulligan}>{mulliganIndices.length ? `Échanger ${mulliganIndices.length} carte(s)` : 'Garder ma main'} →</button></div></div>}

    {apercuAnnonceOuvert && <section className={`rpg-annonce-sort moba__card-announcement${carteAnnonce.kind === 'magie' ? ' rpg-annonce-sort--magie' : ''}`} role="dialog" aria-modal="true" aria-label={`L’IA annonce ${carteAnnonce.name}. Cible : ${cibleAnnonce}.`} onKeyDown={clavierAnnonce}>
      <div className="rpg-annonce-sort__panel">
        {(() => {
          const commandes = <div className="rpg-annonce-sort__controls">
            {rpgEffetsReponseDisponibles(duel, 'joueur').map((entite) => <button key={entite.id} type="button" className="rpg-btn rpg-annonce-sort__respond" onClick={() => activerReponse('joueur', entite.id)}>Contrer avec {entite.name} — {cardById(entite.carteId)?.activation?.nom}</button>)}
            <button type="button" autoFocus className="rpg-btn rpg-annonce-sort__respond" aria-label={`Répondre à ${carteAnnonce.name}`} onClick={repondreAnnonce}><span aria-hidden="true">✦</span><span>Répondre</span></button>
            <button type="button" className="rpg-btn rpg-annonce-sort__pass" aria-label={`Laisser passer ${carteAnnonce.name}`} onClick={() => { onPlaySfx?.('pass'); passerSort(); }}><span aria-hidden="true">➜</span><span>Laisser passer</span></button>
          </div>;
          return rendu?.HoverCardPreview
            ? <rendu.HoverCardPreview carte={carteAnnonce} cible={{ nom: cibleAnnonce }} variante="annonce" controls={commandes} />
            : <div className="moba__announcement-fallback"><img src={cardArt(carteAnnonce)} alt="" /><div role="region" aria-label="Détails de la carte annoncée" tabIndex={0}><small>CARTE ANNONCÉE</small><strong>{carteAnnonce.name}</strong><p>{carteAnnonce.text || 'Aucune capacité.'}</p><p>⌖ {cibleAnnonce}</p>{commandes}</div></div>;
        })()}
      </div>
    </section>}

    {parametresOuverts && rendu?.VolumesDuel && <div className="moba__overlay moba__settings-overlay" role="dialog" aria-modal="true" aria-labelledby="moba-settings-title" onKeyDown={clavierParametres}>
      <div className="moba__modal moba__settings-modal">
        <h2 id="moba-settings-title">Paramètres audio</h2>
        <rendu.VolumesDuel sonActif={sonActif} volumeSfx={volumeSfx} volumeVoix={volumeVoix} volumeMusique={volumeMusique}
          changerVolumeSfx={onChangeVolumeSfx} changerVolumeVoix={onChangeVolumeVoix} changerVolumeMusique={onChangeVolumeMusique} />
        <div className="moba__settings-actions">
          <button type="button" aria-pressed={sonActif} onClick={onToggleSound}>{sonActif ? 'Couper tous les sons' : 'Activer tous les sons'}</button>
          <button type="button" autoFocus className="moba__primary" onClick={fermerParametres}>Fermer</button>
        </div>
      </div>
    </div>}
    {confirmerSortie && !fini && <div className="moba__overlay" role="dialog" aria-modal="true" aria-labelledby="moba-quitter-title" aria-describedby="moba-quitter-description" onKeyDown={clavierConfirmation}><div className="moba__modal moba__quit-modal"><span>FIN DE PARTIE</span><h2 id="moba-quitter-title">Quitter le duel ?</h2><p id="moba-quitter-description">La partie en cours ne sera pas sauvegardée.</p><button type="button" autoFocus className="moba__primary" onClick={fermerConfirmation}>Continuer le duel</button><button type="button" onClick={onQuitter}>Quitter sans sauvegarder</button></div></div>}
    {recherche?.cote === 'joueur' && !fini && !confirmerSortie && <div className="moba__overlay" inert={Boolean(apercu)} role="dialog" aria-modal="true" aria-label="Choix de carte"><div className="moba__modal moba__mulligan"><span>{recherche.renfort && !recherche.recherche ? 'INVOCATION SPÉCIALE' : 'CAPACITÉ D’ARRIVÉE'}</span><h2>Choisissez une carte</h2><p>{recherche.sourceCarteId === 'porteur-de-la-plume' ? 'Choisissez une créature de coût 2 ou 3 dans votre deck pour la mettre dans votre cimetière.' : recherche.sourceCarteId === 'convoi-des-dunes' ? 'Choisissez une créature Braise, Sable ou Ténèbres dans votre cimetière pour la renvoyer en main.' : recherche.sourceCarteId === 'dune-marchante' ? 'Choisissez une créature avec un effet dans votre deck pour l’ajouter à votre main.' : recherche.sourceCarteId === 'tiziri-du-djurdjura' ? 'Choisissez une créature avec un effet, de coût 3 ou moins, dans votre deck pour l’ajouter à votre main.' : recherche.sourceCarteId === 'sahir-des-braises' ? 'Choisissez un Djinn de coût 4 ou moins dans votre deck pour l’invoquer spécialement.' : recherche.renfort ? (['appel-des-marees', 'veilleuse-des-citernes'].includes(recherche.sourceCarteId) ? 'Regardez les trois cartes du dessus : choisissez une créature Eau de coût 3 ou moins, les autres vont sous le deck.' : recherche.sourceCarteId === 'ralliement-des-neiges' ? 'Choisissez une créature de coût 5 dans votre main.' : recherche.sourceCarteId === 'veilleur-des-cendres' ? 'Choisissez une créature Ténèbres, Neige ou Braise de coût 3 ou moins dans votre cimetière.' : recherche.sourceCarteId === 'djinn-des-cendres-vengeresses' ? 'Choisissez un Djinn de coût 3 ou moins dans votre cimetière.' : ['reanimation', 'reveil-de-la-horde', 'passeur-au-masque-de-chacal', 'retour-des-ensevelis'].includes(recherche.sourceCarteId) ? 'Choisissez une créature admissible dans votre cimetière.' : recherche.sourceCarteId === 'gardienne-des-sables-ensevelis' ? 'Choisissez une créature de coût 3 ou moins dans votre cimetière.' : recherche.sourceCarteId === 'valkyrie-de-la-derniere-aurore' ? 'Choisissez une créature Viking dans votre cimetière.' : recherche.sourceCarteId === 'colosse-du-verre-ardent' ? `Choisissez jusqu’à ${recherche.restant} Djinn${recherche.restant > 1 ? 's' : ''} de coût 3 ou moins dans votre cimetière.` : 'Choisissez une créature Braise de coût 3 dans votre main. Elle sera détruite à la fin du tour.') : `${cardById(recherche.sourceCarteId)?.name} cherche dans votre deck. Choisissez une carte admissible à ajouter à votre main.`}</p><div className="moba__mulligan-cards moba__search-cards">{(recherche.renfort ? rpgCartesRenfortChoisi(duel, 'joueur') : rpgMobaCandidatsRecherche(duel, 'joueur').map((id, index) => ({ id, index, admissible: true }))).map((c, index) => <div className="moba__search-item" key={c.index} {...interactionsApercu(c.id)}><button type="button" autoFocus={index === 0 && c.admissible} disabled={!c.admissible} className="moba__mulligan-card" onClick={() => choisirRecherche('joueur', c.id, recherche.renfort ? c.index : undefined)}><span className="rpg-cadre-vignette"><img src={cardArt(c.id)} alt="" /><RpgCadreCarte carte={cardById(c.id)} /></span><b>{cardById(c.id)?.name}</b>{(cardById(c.id)?.cost != null || !c.admissible) && <small>{cardById(c.id)?.cost != null ? `COÛT ${cardById(c.id).cost}` : ''}{c.admissible ? '' : ' · NON ADMISSIBLE'}</small>}<small className="moba__search-text"><RpgCardRules carte={cardById(c.id)} activationSeparee aideInteractive={false} /><RpgActivationDescription carte={rpgMobaCartePourApercu(cardById(c.id))} aideInteractive={false} /></small></button></div>)}</div>{recherche.renfort && !rpgMobaCandidatsRecherche(duel, 'joueur').length && <button type="button" autoFocus className="moba__primary" onClick={() => choisirRecherche('joueur', null)}>{recherche.recherche ? 'Aucune carte admissible · Continuer' : 'Aucune invocation possible · Continuer'}</button>}{recherche.renfort && recherche.sourceCarteId === 'colosse-du-verre-ardent' && rpgMobaCandidatsRecherche(duel, 'joueur').length > 0 && <button type="button" className="moba__primary" onClick={() => choisirRecherche('joueur', null)}>Terminer sans invoquer davantage</button>}{erreur && <p className="moba__error" role="alert">{erreur}</p>}</div></div>}
    {chapitreAnnonce && <section className={`moba__interlude moba__interlude--${chapitreAnnonce.ambiance}`} role="dialog" aria-modal="true" aria-labelledby="moba-interlude-titre" onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); if (annoncePremier) revenirDeLAnnonce(); else setInterlude(false); } else if (event.key === 'Tab') { const boutons = [...event.currentTarget.querySelectorAll('button')]; if (event.shiftKey && document.activeElement === boutons[0]) { event.preventDefault(); boutons.at(-1)?.focus(); } else if (!event.shiftKey && document.activeElement === boutons.at(-1)) { event.preventDefault(); boutons[0]?.focus(); } } }} style={{ '--moba-interlude-decor': `url("${import.meta.env.BASE_URL}${chapitreAnnonce.decor}")` }}>
      <div className="moba__interlude-scene" aria-hidden="true" />
      <div className="moba__interlude-hero"><img src={cardArt(chapitreAnnonce.portrait)} alt={`Illustration de ${cardById(chapitreAnnonce.portrait)?.name ?? chapitreAnnonce.deck.name}`} draggable={false} /></div>
      <div className={`moba__interlude-particles moba__interlude-particles--${chapitreAnnonce.ambiance}`} aria-hidden="true">{PARTICULES_INTERLUDE.map((style, index) => <i key={index} style={style} />)}</div>
      <div className="moba__interlude-copy">
        <span className="moba__interlude-kicker">LE SABLIER · CHAPITRE {annoncePremier ? 1 : chapitreIndex + 2} / {MOBA_HISTOIRE.length}</span>
        <span className="moba__interlude-rule" aria-hidden="true">✦ ─────────── ✦</span>
        <p className="moba__interlude-eyebrow">{annoncePremier ? 'LE PREMIER AFFRONTEMENT' : 'LE PROCHAIN ADVERSAIRE'}</p>
        <h2 id="moba-interlude-titre">{chapitreAnnonce.deck.name}</h2>
        <p className="moba__interlude-text">{chapitreAnnonce.texte}</p>
        <p className="moba__interlude-destination">✦ {chapitreAnnonce.titre} · {chapitreAnnonce.plateau.nom}</p>
        <div className="moba__interlude-actions"><button type="button" autoFocus className="moba__primary" onClick={annoncePremier ? lancerPremierChapitre : ouvrirProchainChapitre}>Affronter {chapitreAnnonce.deck.name} →</button><button type="button" onClick={annoncePremier ? revenirDeLAnnonce : onQuitter}>{annoncePremier ? etape === 'choix' ? 'Retour à la préparation' : 'Retour au résultat' : 'Quitter l’histoire'}</button></div>
      </div>
    </section>}
    {fini && !interlude && !annoncePremier && <div className="moba__end-overlay" role="dialog" aria-modal="true" aria-label={vainqueur === 'joueur' ? 'Victoire' : vainqueur === 'sorcier' ? 'Défaite' : vainqueur === 'nul' ? 'Match nul' : 'Partie terminée'} onKeyDown={(event) => {
      if (event.key !== 'Tab') return;
      const elements = [...event.currentTarget.querySelectorAll('button:not(:disabled), summary')];
      if (event.shiftKey && document.activeElement === elements[0]) { event.preventDefault(); elements.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === elements.at(-1)) { event.preventDefault(); elements[0]?.focus(); }
    }}><div className={`rpg-overlay ${vainqueur === 'joueur' ? 'rpg-overlay--win' : 'rpg-overlay--loss'} moba__end-panel`}>
      {Object.keys(conquetesVisuelles).length > 0 && <span className="moba__end-conquest-fx" aria-hidden="true" />}
      <h2>{vainqueur === 'joueur' ? modeHistoire && !prochainChapitre ? 'Histoire accomplie !' : 'Victoire !' : vainqueur === 'sorcier' ? 'Défaite' : vainqueur === 'nul' ? 'Match nul' : 'Partie terminée'}</h2>
      {modeHistoire && <p className="moba__end-chapter">Chapitre {chapitreIndex + 1} / {MOBA_HISTOIRE.length} · {MOBA_HISTOIRE[chapitreIndex].titre} · {deckSorcier?.name}</p>}
      <p>{duel.moba.winner ? `${duel.moba.winner === 'joueur' ? 'Vous avez conquis' : 'L’IA a conquis'} deux voies.` : 'Le Sablier a rendu son verdict.'}</p>
      <p className="moba__end-score">Voies conquises : vous {scores.joueur} · IA {scores.sorcier}</p>
      <details className="rpg-bilan-fin moba__end-bilan"><summary>Voir le bilan du duel</summary>
        <ul>{duel.moba.lanes.map((lane) => <li key={lane.id}><strong>{voies[lane.id]}</strong> : {lane.conqueredBy ? `conquise par ${noms[lane.conqueredBy]}` : `vous ${lane.hp.joueur} PV · IA ${lane.hp.sorcier} PV`}</li>)}</ul>
        <strong>Derniers événements</strong>{lignesJournal.length ? <ol>{lignesJournal.slice(0, 2).map((line, index) => <li key={index}>{line}</li>)}</ol> : <p>Aucun événement enregistré.</p>}
      </details>
      <div className="moba__end-actions">
        {modeHistoire ? prochainChapitre
          ? <button type="button" autoFocus className="moba__primary" onClick={() => setInterlude(true)}>Découvrir le prochain adversaire →</button>
          : <button type="button" autoFocus className="moba__primary" onClick={vainqueur === 'joueur' ? demarrerHistoire : rejouerChapitre}>{vainqueur === 'joueur' ? 'Recommencer l’histoire' : 'Réessayer ce chapitre'}</button>
          : <button type="button" autoFocus className="moba__primary" onClick={() => { setModeHistoire(false); nouvellePartie(); }}>Rejouer</button>}
        <button type="button" onClick={onQuitter}>Retour au menu</button>
      </div>
    </div></div>}
  </main>;
}
