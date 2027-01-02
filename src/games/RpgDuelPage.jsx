import { useImpactOrbe, RpgCiblesAvantImpactOrbe } from './RpgImpactOrbe.jsx';
import { instantaneCarteOrbe } from './rpgOrbeChaosTiming.js';
import { creerClientIAWorker, rpgInstantaneIA, rpgInstantaneIAToujoursValide } from './rpgIAWorkerClient.js';
import RpgFailleSpatiale from './RpgFailleSpatiale.jsx';
import useRpgTracesDragon from './useRpgTracesDragon.js';
import { rpgEstEffetReponse } from './rpgEffetReponse.js';
import { rpgCarteEvolution, rpgTransitionEvolutionAnimee, rpgPrixEvolution, rpgNiveauEvolution } from './rpgEvolution.js';
import RpgEvolutionToile from './RpgEvolutionToile.jsx';
import { DUREE_EVOLUTION_MS } from './rpgEvolutionCanvas.js';
import { rpgPvpZoneArbitre } from './rpgPvp.js';
import RpgProjectileCombat from './RpgProjectileCombat.jsx';
import RpgEffetArmeIcon from './RpgEffetArmeIcon.jsx';
import RpgReponseAttaque from './RpgReponseAttaque.jsx';
import { etatActionCreature } from './rpgEtatActionCreature.js';
import RpgDeckLecture from './RpgDeckLecture.jsx';
import RpgActionsFinEtage from './RpgActionsFinEtage.jsx';
import { ObjetGagne } from './RpgObjetsTours.jsx';
import RpgCompteur from './RpgCompteur.jsx';
import RpgNiveauScene from './RpgNiveauScene.jsx';
import { approcherTour, entrerEcran, prendreEnMain, sensDuPassage } from './rpgPassages.js';
import RpgFicheVictoire, { DUREE_RECOLTE, LigneCredits, VieAdverse } from './RpgFicheVictoire.jsx';
import { illustrationChargementEtage } from './rpgChargementEtage.js';
import RpgRaccourcisDuel from './RpgRaccourcisDuel.jsx';
import RpgChargementEtage, { RpgPlongee } from './RpgChargementEtage.jsx';
import RpgDialogueGardien from './RpgDialogueGardien.jsx';
import { gardienDeLEnquete, tourAttendChoix } from './rpgEnqueteTours.js';
import RpgAideMain, { useCarteExpliquee } from './RpgAideMain.jsx';
import { raisonCarteIndisponible } from './rpgAideMain.js';
import { lectureCarte } from './rpgLectureCarte.js';
import RpgRegleDetails from './RpgRegleDetails.jsx';
import RpgDecorAnime from './RpgDecorAnime.jsx';
import RpgRiviereNil from './RpgRiviereNil.jsx';
import { estEtourdie } from './rpgEtourdissement.js';
import { rpgCampTouche } from './rpgPrixPv.js';
import { useRpgPrixPv } from './useRpgPrixPv.js';
import { RPG_OR_SACRIFICE_SITE } from './rpgEconomie.js';
import { GainsOr, useRpgGainsOr } from './RpgGainsOr.jsx';
import { casesEmpreinte, largeurCarteDuel, largeurEntite } from './rpgEmpreinteBase.js';
import { ajusterDestinationVol, origineFixe } from './rpgVolCarte.js';
import { POSE_VISEE_ID, cartePoseeParAdversaire, colonnesCentrees, creerPoseVisee } from './rpgPoseVisee.js';
import RpgContourDefenseur from './RpgContourDefenseur.jsx';
import { attractionsDefenseur } from './rpgAttractionDefenseur.js';
import { RpgAttractionDefenseur, descriptionAttractionDefenseur } from './RpgAttractionDefenseur.jsx';
import { apercuRapideAutorise } from './rpgApercuRapide.js';
import RpgMissVisuel from './RpgMissVisuel.jsx';
import { partiesRegleSite } from './rpgSitePreview.js';
import { RpgFlashCarte, useFlashCartes, useBloquerInteractionsFlash } from './RpgFlashCarte.jsx';
import { RpgEffetNefaste, useEffetsNefastes } from './RpgEffetNefaste.jsx';
import { creerMinuteriesPause } from './rpgMinuteriesPause.js';
import { rpgActivationAttendProchainTour } from './rpgStatutsCreature.js';
import { RPG_ACTIVATION_RECHARGE_TOURS, rpgActivationArmeRechargeRestante, rpgActivationRechargeRestante, rpgTexteRechargeActivation } from './rpgActivationRecharge.js';
import { rpgCibleSortVisible } from './rpgInfiltration.js';
import { peutViserEnCombat, possedeClairvoyance } from './rpgClairvoyance.js';
import { equipementRetire } from './rpgEquipementsRetires.js';
import { rpgEtapeVisuelleSite } from './rpgSitesLegendaires.js';
import RpgReponsesSurPlateau from './RpgReponsesSurPlateau.jsx';
import { RpgActivationDescription, RpgActivationNote } from './RpgActivationDescription.jsx';
import { RpgBordurePlateau, RpgPortailInvocation, RpgBrumeCimetiere, RpgLueurArme, RpgDepartArme, useArmesAjoutees, useArmesRetirees } from './RpgOrnements.jsx';
import { RpgFissureImpact, RpgVagueTour } from './RpgEffetsComplementaires.jsx';
import RpgAfflictionsVisuelles from './RpgAfflictionsVisuelles.jsx';
import { RpgPrioriteDefenseur, descriptionPrioriteDefenseur } from './RpgPrioriteDefenseur.jsx';
import { prioriteDefenseurVisuelle, prioriteDefenseurCollective, textePrioriteDefenseur } from './rpgPrioriteDefenseurVisuelle.js';
import { RpgTicsAfflictions, useTicsAfflictions } from './RpgTicsAfflictions.jsx';
import { RpgRetourTenacite, useRetoursTenacite } from './RpgRetourTenacite.jsx';
import { retourTenacitePourPile } from './rpgRetourTenacite.js';
import { ticsPourPile } from './rpgTicsAfflictions.js';
import { useRpgDefenseVisuelle } from './useRpgDefenseVisuelle.js';
import { defenseVisuellePourPile, signalMissCarte } from './rpgDefenseVisuelle.js';
import { RpgEnvolTransition, useEnvolTransitions } from './RpgEnvolTransition.jsx';
import RpgInfiltrationGlitch from './RpgInfiltrationGlitch.jsx';
import RpgDegelVisuel from './RpgDegelVisuel.jsx';
import RpgDegagementVisuel from './RpgDegagementVisuel.jsx';
import RpgFinPoisonVisuel from './RpgFinPoisonVisuel.jsx';
import { RpgEntreeLegendaire, rpgEstLegendaire, RpgGuideCibles, RpgVerdictScene } from './RpgMiseEnScene.jsx';
import { texteActivation } from './rpgActivationTexte.js';
import { RpgAmbiancePlateau, RpgDangerVie } from './RpgAmbiancePlateau.jsx';
import { rpgVieCritique, rpgElementParticule } from './rpgAmbianceVisuelle.js';
import { rpgLumiereElementaire, rpgSurvolRelief, rpgEffacerRelief } from './rpgReliefVisuel.js';
import RpgCadreCarte, { RpgBadgeActivation, RpgBadgeEffetPassif } from './RpgCadreCarte.jsx';
import RpgElementCarte from './RpgElementCarte.jsx';
import RpgEclairActivation from './RpgEclairActivation.jsx';
import { rpgEffetPassifMontre } from './rpgEffetPassif.js';
import RpgChoixCoutInvocation from './RpgChoixCoutInvocation.jsx';
import { MOBA_EMBUSCADES_IMPRIMEES } from './rpgMobaEmbuscadesImprimees.js';
import RpgBossReserve from './RpgBossReserve.jsx';
import { bossEnReserve } from './rpgBossIA.js';
import ReserveAscension, { ZoneReserveAscension, useReserveAscension } from './RpgReserveAscension.jsx';
import { CimetiereVols, useCimetiereVols } from './RpgCimetiereVols.jsx';
import { libelleRecetteAscension, ascensionDisponible, validerMateriauxAscension } from './rpgAscension.js';
import { rpgAttaqueTousDisponible, rpgPlanAttaqueTousClassique, rpgProchaineAttaqueTous } from './rpgAttaqueTous.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from './rpgCombatIndividuelClassique.js';
import { TourbillonEau } from './TourbillonEau.jsx';
import { DUREE_TROU_NOIR } from './TrouNoirExil.jsx';
export { TourbillonEau } from './TourbillonEau.jsx';
import { rpgMobaCartePourApercu } from './rpgMobaPresentation.js';
import { SACRIFICE_ANIMATION, instantaneSansSacrificesAnimes } from './rpgSacrificeAnimation.js';
import { instantanePrisesAnimation, prisesPourAnimation } from './rpgPrisesAnimation.js';
import { sacrificesInvocation, invocationPossible, rpgInvocationSpecialeSurSonTour, rpgInvocationNormalePossible, retoursAuDeckInvocation, retourDeckPossible, retourDeckAdmissible, limiteTourSite, rpgNumeroTour } from './rpgInvocation.js';
import { CardHourglass } from './CardHourglass.jsx';
import { projectilesCombat, estTraitFeu, DUREE_PROJECTILES_COMBAT, DUREE_TRAIT_FEU } from './rpgProjectilesCombat.js';
import { ORBE_CHAOS_IMPACT_MS } from './rpgOrbeChaosTiming.js';
import RpgCoups from './RpgCoups.jsx';
import RpgPoidsCoups from './RpgPoidsCoups.jsx';
import { DUREE_POIDS } from './rpgPoidsCoups.js';
import RpgCoupFinal from './RpgCoupFinal.jsx';
import { ATTENTE_COUP_FINAL, RETARD_RALENTI, campDuCoupFinal } from './rpgCoupFinal.js';
import RpgMorts from './RpgMorts.jsx';
import { DUREE_MORTS, elementsDesMorts, mortsVisuelles } from './rpgMorts.js';
import { DUREE_COUPS, coupsVisuels } from './rpgCoups.js';
import RpgSortZoneFx from './RpgSortZoneFx.jsx';
import useDecorFige from './useDecorFige.js';
import { RpgReglageFluidite, RpgReglageFluiditeDuel, useModeFluide } from './RpgFluidite.jsx';
import { animationsSortsZone, SORT_ZONE_ANIMATION_DUREE } from './rpgSortZoneAnimation.js';
import { fauchagesCombat, positionsCasesFauchage } from './rpgFauchageAnimation.js';
import { cinematiqueCombatClassique, elementVieSorcier, positionsCombatClassique } from './rpgCombatClassiqueCinematique.js';
import { rpgMobaDecalerChiffres } from './rpgMobaImpact.js';
import { LanguageContext } from '../i18n/LanguageContext';
import { onlineModeText } from '../lib/onlineModeText.js';
import { choixAttaque, cibleAttaquePermiseDefenseur, defenseurPerdu, estDefenseur } from './rpgDefenseur.js';
import { rpgPossedeEffetEsquive } from './rpgEsquiveEffet.js';
import { classeBouclier } from './rpgBouclier.js';
import { menuActionsOuvrable } from './rpgMenuActionsCreature.js';
import { champMax, nombreCorps, ligneDeCase, caseChoisissable, ligneChoisissable, ligneDePose, lignesActives,
  RPG_LIGNE_FOND, RPG_LIGNES_CASES } from './rpgLignes.js';
import { arriveeChoisitRangee, campDeZoneImpose, zoneFormeCarte } from './rpgZoneCartes.js';
import { casesDeZone, libelleZone, zoneDepuisAncre } from './rpgZones.js';
import { campDeLaCreature, campPoseDe, caseLocale, envahisseurs, occupantsDeCamp, positionDe } from './rpgChamp.js';
import { rpgCasesPose } from './rpgRecul.js';
import RpgPvSite from './RpgPvSite.jsx';
import { RpgBoutonAmeliorer, RpgBoutonEvoluer, RpgCadreStructure, RpgCoffreStructure, RpgNiveauStructure, RpgNiveauxStructure } from './RpgStructureNiveau.jsx';
import { rpgFaveurStructure, rpgNiveauMaxStructure, rpgCarteAuNiveau, rpgNiveauStructure, rpgPrixAmelioration } from './rpgStructuresNiveaux.js';
import { texteSurCarte, typeSurCarte } from './rpgTexteCarte.js';
import CardStatIcon from './RpgCardStatIcon.jsx';
import RpgFaceCarte from './RpgFaceCarte.jsx';
import { isOnlineModeEnabled } from '../lib/onlineMode.js';
import { armureArme, plafondSoinCreature } from './rpgArmure.js';
import { actualiserStatsApercu } from './rpgApercuStatistiques.js';
import { convertirDeckSansTerrain, preparerDeckSorcierSansTerrain } from './rpgCards.js';
/**
 * Le Sablier — duel de cartes tactique.
 * Les tours gardent leur liberté d'une partie de cartes à collectionner :
 * poser un terrain, lancer des sorts, déclarer ses attaquants, puis défendre
 * pendant la fenêtre de réponse de l'adversaire.
 */

import { Fragment, memo, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './rpg-battle.css';
import './rpg-relief-visuel.css';
import './rpg-mobile.css';
import './rpg-sites.css';
import './rpg-pose-visee.css';
import './rpg-story.css';
import './rpg-deckbox.css';
import './rpg-mana-essai.css';
import './rpg-soins.css';
import './rpg-vie-compteurs.css';
import './rpg-avatars-plateau.css';
import './rpg-bouclier.css';
import './rpg-etats-cartes.css';
import './rpg-portrait.css';
import './rpg-mobile-immersif.css';
import './rpg-navigation-bas.css';
import './rpg-or.css';
import './rpg-main-eventail-mobile.css';
import './rpg-main-eventail-pc.css';
import './rpg-rail-identite-pc.css';
import './rpg-duel-premium-pc.css';
import './rpg-duel-plateau-pc.css';
import { ManaCost, RpgGoldCounter, rpgCoutCarteAffiche } from './RpgOr.jsx';
import RpgZonesMobile from './RpgZonesMobile.jsx';
import RpgCardPileStack from './RpgCardPileStack.jsx';
import './rpg-zones-mobile.css';
import './rpg-duel-mobile-polish.css';
// Dernière feuille du duel : elle seule place les blocs au doigt, téléphone couché.
import './rpg-duel-paysage.css';
// Son pendant à la souris : la même disposition, aux proportions du bureau.
import './rpg-duel-disposition-pc.css';
// La matière des barres de vie et des portraits, sans rien placer.
import './rpg-vie-dark-fantasy.css';
import RpgAccueilVeillee from './RpgAccueilVeillee.jsx';
import RpgInviteCompte from './RpgInviteCompte.jsx';
import { useInviteSablier } from './inviteSablier.js';
import { PREMIER_DUEL, conseilPremierDuel, estPremierDuel, preparerPremierDuel, situationPremierDuel } from './rpgPremierDuel.js';
import { mesurer } from './sablierMesure.js';
import './rpg-interface-moderne.css';
// L'habillage de la barre passe après le thème, sans toucher à sa disposition.
import './rpg-navigation-relief.css';
import './rpg-navigation-icones.css';
import './rpg-deck-fiche.css';
import RpgConqueteCarte from './RpgConqueteCarte.jsx';
import RpgConqueteCarteMondeSauvage from './RpgConqueteCarteMondeSauvage.jsx';
import RpgConqueteChoixCarte from './RpgConqueteChoixCarte.jsx';
import { RPG_TOUR_SAUVAGE_TOURS } from './rpgToursMondeSauvage.js';
import RpgTourEtages from './RpgTourEtages.jsx';
import RpgTourSemaine from './RpgTourSemaine.jsx';
import './rpg-conquete-profil-moderne.css';
import './rpg-apercu-lecture.css';
import { rpgProchainRevenuOr } from './rpgRevenuOr.js';
import { etalActif, rpgNiveauEtal } from './rpgEtal.js';
import { RpgEtalAmeliorer, RpgEtalDecor, RpgEtalPrix, RpgEtalRenouveler } from './RpgEtal.jsx';
import './rpg-etal.css';
import './rpg-cimetiere.css';
import { CompteurCarte, PlaqueVie } from './RpgVieCompteurs.jsx';
import useRpgMythicImpact from './useRpgMythicImpact.js';
import FullscreenIcon from './FullscreenIcon.jsx';
import RpgMessagerieBouton from './RpgMessagerieBouton.jsx';
import RpgMessageriePanel from './RpgMessageriePanel.jsx';
import { avancerEcranJeu, normaliserEcranJeu, reculerEcranJeu } from './rpgNavigationBack.js';
import useGameFullscreen from './useGameFullscreen.js';
import { gesteSurMiseAJourDesktop } from './gameFullscreen.js';
import { AuthContext } from '../auth/AuthContext';
import { supabase } from '../lib/supabase';
import { useFriends } from '../friends/FriendsContext.jsx';
import { useMessages } from '../messages/MessagesContext.jsx';
import { LetsTalkMark } from '../social/LetsTalkLogo.jsx';
import {
  plateauDeRepli,
  plateauParId,
  resoudrePlateauxDuDuel,
} from './rpgPlateaux.js';
import { territoireDuDuel } from './rpgTerritoire.js';
import RpgPlumesVikings from './RpgPlumesVikings.jsx';
import RpgBraisesVikings from './RpgBraisesVikings.jsx';
import { groupTerrainStacks } from './rpgTerrainStacks.js';
import {
  RPG_MANA_ESSAI_CHAMP_MAX,
  RPG_MANA_ESSAI_MAIN_MAX,
  RPG_MANA_ESSAI_MAX,
  RPG_MODE_MANA_ESSAI,
  adversaireManaEssai,
  deckManaEssaiParId,
} from './rpgManaEssai.js';
import { armesPortees, groupEntitesParCarte, rpgSignaturePile, trierCartesMainParCout, trierMainAvecRenvois } from './rpgCardStacks.js';
import { classeVariationStatCreature, libelleVariationStatCreature } from './rpgCreatureStats.js';
import {
  RPG_VITESSES_ANIMATION,
  dureeAnimation,
  readRpgReducedPref,
  readRpgVitessePref,
  rpgAnimationsReduites,
  writeRpgReducedPref,
  writeRpgVitessePref,
} from './rpgAnimations.js';
import {
  DUREE_REAGENCEMENT_CREATURE_MS,
  animerDeplacementsCreatures,
  deplacementsReagencementCreatures,
  positionsReagencementCreatures,
} from './rpgReagencementCreatures.js';
import { peutDemarrerAppuiLong, startRpgLongPress } from './rpgLongPress.js';
import { startRpgTouchDrag } from './rpgTouchDrag.js';
import { demarrerGlisserAttaque } from './rpgGlisserAttaque.js';
import { CIBLE_SORCIER, decrireIssue, prevoirAttaques } from './rpgApercuAttaque.js';
import RpgDecorTactile from './RpgDecorTactile.jsx';
import RpgIssueAttaque, { RpgApresCombat } from './RpgIssueAttaque.jsx';
import RpgSignalAction from './RpgSignalAction.jsx';
import './rpg-glisser-attaque.css';
import './rpg-passages.css';
import './rpg-lieux.css';
import { cibleApercuClicDroit } from './rpgApercuCible.js';
import {
  etageEstDebloque,
  etageEstVaincu,
  resumeTourHistoire,
  tourEstDebloquee,
  tourEstTerminee,
} from './rpgStory.js';
import {
  deckHistoire,
  etageHistoireParId,
  prochainEtage,
  RPG_CONQUETE_TOURS,
  RPG_STORY_TOURS,
  tourHistoireParId,
} from './rpgStoryTours.js';
import {
  RPG_TOUR_SEMAINE_ID,
  RPG_TOUR_SEMAINE_PREREQUIS,
  etageJouableParId,
  etageSemaineOuvert,
  etageSemaineParId,
  entreeCarteSemaine,
  prochainEtageJouable,
  resumeTourSemaine,
  tourDeLaSemaine,
} from './rpgTourSemaine.js';
import { useRpgStory } from './useRpgStory.js';
import { rpgIndicationsModes } from './rpgModeAccueil.js';
import { enregistrerDerniereTour, lireDerniereTour, resumeConquete } from './rpgConqueteAccueil.js';
import RpgConqueteRecit from './RpgConqueteRecit.jsx';
import { personnageEtage, portraitHistoire } from './rpgStoryCast.js';
import { avatarDuel } from './rpgDuelAvatars.js';
import { sauverCollectionDistante, collectionJoueur, possedeCarte, nombreExemplaires } from './rpgCollection.js';
import { choisirSourceContreIA, rpgDelaiReflexionIA } from './rpgAI.js';
import { RpgConqueteMusic, campMusicalDuTerritoire, plateauMusicalDuCamp } from './rpgConqueteMusic.js';
import { avatarDeProfil, vignetteAvatar } from './rpgAvatars.js';
import RpgAvatarEclatement from './RpgAvatarEclatement.jsx';
import { DUREE_ECLATEMENT_MAX, DUREE_REPLIQUE } from './rpgAvatarEclats.js';
import { repliqueDefaite } from './rpgRepliquesDefaite.js';
import {
  RpgMainThemeMusic,
  RPG_PLATEAUX_MUSICAUX,
  reprendreThemePrincipal,
} from './rpgPlateauMusic.js';
import {
  clampRpgVolume,
  RPG_ABORDAGE_SFX,
  RPG_NAVIRE_ARRIVEE_SFX,
  RPG_PIRATE_ARRIVEE_SFX,
  RPG_WEAPON_BREAK_SFX,
  RpgAudioPlayer,
  rpgActivationsFurieDepuisJournal,
  rpgSonArriveePirate,
  rpgSonsFurie,
} from './rpgAudio.js';
import { rpgEstCartePirate } from './rpgLettresDeMarque.js';
import { RPG_DWARF_DIALOGUE_SFX, rpgDwarfSoundFor } from './rpgDwarfAudio.js';
import { rpgACarteUneVoix, rpgArrivalVoiceUrl, rpgArriveesSansVoix, rpgRetoursTenaciteEntreEtats } from './rpgArrivalVoices.js';
import { rpgCombatSound, rpgFireSoundFor } from './rpgFireAudio.js';
import { sonArriveeALaDesignation, sonArriveeAuPose } from './rpgArriveeAudio.js';
import { sonSortAuLancement } from './rpgSortAudio.js';
import { rpgSonsResolutionCombat, rpgSonsAttaquesRateesAnimations, rpgSonActivationCreature, rpgVagueAnnonceAcier } from './rpgAttackAudio.js';
import { rpgBouclierVientDeRompre } from './rpgShieldAudio.js';
import { rpgApercuBlocages, rpgCiblesFlechesAttaque, rpgSortBloqueParBouclier } from './rpgCombatIndications.js';
import { rpgBilanDuel } from './rpgBilanDuel.js';
import { effacerDuelSauve, preparerRepriseDuel } from './rpgDuelSauve.js';
import { useDuelSauve } from './useDuelSauve.js';
import RpgTonnerre from './RpgTonnerre.jsx';
import RpgGlitchArrivee from './RpgGlitchArrivee.jsx';
import useRpgGlitchArrivee from './useRpgGlitchArrivee.js';
import { DUREE_TONNERRE, estTonnerre, orageVisuel, tonnerresVisuels, victimesTempete } from './rpgTonnerre.js';
import { blessureDuMarteau, MAITRE_DU_MARTEAU_ID, rpgFoudreSoundFor } from './rpgFoudreAudio.js';
import { blessuresVisuelles } from './rpgAnimationsElementaires.js';
import { annonceSoins, regrouperSoins, RPG_SOIN_DUREE, sonDuSoin } from './rpgSoins.js';
import RpgDeckCreation from './RpgDeckCreation.jsx';
import RpgCardGuide from './RpgCardGuide.jsx';
import RpgCardRules from './RpgCardRules.jsx';
import { conditionEmbuscadeCourtePourApercu, texteApercuSansDoublons } from './rpgCardResume.js';
import { EffetsSprite, IconesCarte, PastillesCarte, DefinitionsMotsCles, PASTILLE_DISTANCE, PlaqueForme, ELEMENT_TEINTES } from './effetIcons.jsx';
import { poidsMotsCles, repartirMotsCles, definitionPastille, effetsEpuisesPourEntite, effetsFurieInactifs, effetsDetailles, texteCombatIndividuel } from './effetIcons.js';
import { capacitesDuCatalogue, carteACapacite } from './rpgCatalogueCapacites.js';
import RpgTutorialOverlay from './RpgTutorialOverlay.jsx';
import RpgEntraineur from './RpgEntraineur.jsx';
import { conseilAttaque } from './rpgConseilCreatures.js';
import { conseilPouvoir } from './rpgConseilPouvoirs.js';
import RpgTutorialMenu from './RpgTutorialMenu.jsx';
import RpgTableScene3D from './RpgTableScene3D.jsx';
import { prechargerScenes3D } from './rpgSceneModules.js';
import { readRpgTable3dPref, writeRpgTable3dPref } from './rpgTableSceneThemes.js';
import { useDecksSablier } from './useDecksSablier.js';
import { useSablierBourse } from './useSablierBourse.js';
import { accueilSablierPret } from './useStatutSyncSablier.js';
import RpgSouk from './RpgSouk.jsx';
import RpgCatalogueAchat from './RpgCatalogueAchat.jsx';
import { prixCarteCatalogue } from './rpgCatalogueAchat.js';
import { OFFRE_LANCEMENT, offreLancementActive } from './rpgOffreLancement.js';
import RpgProfilJoueur from './RpgProfilJoueur.jsx';
import RpgPisteGains from './RpgPisteGains.jsx';
import RpgBoosterOuverture from './RpgBoosterOuverture.jsx';
import RpgCoffretBienvenue from './RpgCoffretBienvenue.jsx';
import { coffretEnDeckMaison } from './rpgCoffretBienvenue.js';
import coffretSouk from './navigation/coffret-souk.webp';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import RpgModeIcon from './RpgModeIcon.jsx';
import RpgIconeAction from './RpgIconeAction.jsx';
import RpgMobaBoard from './RpgMobaBoard.jsx';
import RpgCritiqueVisuel from './RpgCritiqueVisuel.jsx';
import RpgTexteEtat, { RpgTextesEtatDisparus } from './RpgTexteEtat.jsx';
import { rpgSignauxTexte } from './rpgTexteEtat.js';
import { RpgMiseAJourCarte } from './RpgMiseAJour.jsx';
import { RpgAssetsJeuCarte } from './RpgAssetsJeu.jsx';
import RpgCardCopyBadge from './RpgCardCopyBadge.jsx';
import RpgQuetesDuJour from './RpgQuetesDuJour.jsx';
import { coffreDeLaQuete, genreCoffre, vueDesCoffres } from './rpgCoffresQuetes.js';
import { metalPourGain } from './rpgCoffreMetal.js';
import RpgCoffreOuverture from './RpgCoffreOuverture.jsx';
import {
  GAINS,
  creditsLisible,
  exemplairesDuPortefeuille,
  illustrationsAffichees as illustrationsAfficheesDuPortefeuille,
} from './rpgCredits.js';
import {
  glypheEmbleme,
  niveauDeXp,
  progressionDeXp,
  pseudoLisible,
  xpLisible,
} from './rpgProfil.js';
import {
  appliquerManaInitialTutoriel,
  choisirManaTutoriel,
  paquetDeLaLecon,
  preparerDuelTutoriel,
  preparerEtapeTutoriel,
  RPG_TUTORIELS,
  RPG_TUTORIAL_OPPONENT_DECK,
  RPG_TUTORIAL_PLAYER_DECK,
  tutorielParId,
} from './rpgTutorial.js';
import {
  chargerDeckChoisi,
  deckAdverseParDefaut,
  deckAdversePour,
  deckEstSelectionnable,
  deckParDefaut,
  deckSeJoue,
  sauverDeckChoisi,
} from './rpgDeckChoice.js';
import {
  RPG_DECK_NOM_MAX,
  RPG_DECKS_MAISON_LIMITE,
  nomDeckMaisonParDefaut,
  rpgValiderDeckMaison,
} from './rpgDeckBuilder.js';
import {
  deckColors,
  deckCorrespondCouleur,
  filtrerDecksParCouleur,
  filtresCouleurDecks,
} from './rpgDeckFilter.js';
import {
  RPG_PV_JOUEUR,
  RPG_PV_SORCIER_BASE,
  arriveeCiblePortee,
  arriveeConsulteDeck,
  arriveeViseSorcier,
  rpgCibleAuto,
  rpgChoisirAttaquants,
  rpgContreJouable,
  rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgDefendre, rpgPeutDefendre, rpgEnvoyerCreatureCimetiere,
  rpgAmeliorerEtal, rpgAmeliorerEtalIA, rpgRefusAmeliorerEtal, rpgRefusRenouvelerEtal, rpgRenouvelerEtal, rpgRenouvelerEtalIA,
  rpgRefusAmeliorerStructure, rpgAmeliorerStructure, rpgAmeliorerStructureIA, rpgPreparerBossIA,
  rpgRefusEvoluerCreature, rpgEvoluerCreature, rpgEvoluerCreatureIA,
  rpgSortACibleValide,
  rpgChampionsActivationLegales,
  rpgCartesRenfortChoisi,
  rpgResoudreRenfortChoisi,
  rpgDefinirPhase,
  rpgChoisirBloqueurs,
  rpgCiblesAttaqueRapide,
  rpgDefausserCarte,
  rpgExcesMainFinDeTour,
  rpgPreparerDefausseFinDeTour,
  rpgChoisirCouleurMana,
  rpgEngagerTerrain,
  rpgFermerFenetreReponse,
  rpgFinDeTour,
  rpgConsommerPresentations,
  rpgConsommerPrisesEnCale,
  rpgConsommerArriveesPirate,
  rpgConsommerArriveesNavire,
  rpgConsommerArriveesDwarf,
  rpgConsommerArriveesCreature,
  rpgConsommerSoins,
  rpgJouerCreature,
  rpgAppliquerBannieresAttaque,
  rpgLancerAttaque,
  rpgPayerTributDirect,
  rpgRembourserTributDirect,
  rpgPeutAttaquer,
  rpgSouffreMalInvocation,
  rpgLancerMagie,
  rpgNouveauDuel,
  rpgNombreDestructions,
  rpgDestructionsDepuis,
  rpgPrisesEnCale,
  rpgRenvoisEnMain,
  rpgExils,
  rpgNombreBlessures,
  rpgBlessuresDepuis,
  rpgSortViseUneZone,
  rpgNombreTransferts,
  rpgTransfertsDepuis,
  rpgNombreTributs,
  rpgTributsDepuis,
  rpgOuvrirFenetreReponse,
  rpgDeclencherReponsesAttaqueAuto,
  rpgOuvrirFinDeTour,
  rpgPeutRepondre,
  rpgSorcierMagieRapide,
  rpgEmplacementsChamp,
  rpgEstProtegee,
  rpgSiteEveille,
  rpgEstProtegeeDesSorts,
  rpgPeutBloquerAttaquant,
  rpgBlocageForceValide,
  rpgPeutPayer,
  rpgPoserTerrain,
  rpgResoudreArriveeCiblee,
  rpgCibleArriveeAPortee,
  rpgCiblesDestructionLegales,
  rpgResoudreEffetCreatureEnAttente,
  rpgResoudreDestructionCiblee,
  rpgResoudreSiteCible,
  rpgRemplacerSite,
  rpgResoudreContresortBoualem,
  rpgDissiperContresortBoualem,
  rpgDissiperDestructionsSansCible,
  cibleRespecteCoutMax,
  rpgConditionEmbuscadeRemplie,
  rpgCibleEmbuscadeLegale,
  rpgActiverArme,
  rpgCiblesArmeLegales,
  rpgActiverCapacite, rpgReprendreActivationApresFlash,
  rpgEngagerPourMana,
  rpgJouerArme,
  rpgModesArme,
  rpgPeutActiverArme,
  rpgArmeCompatible,
  rpgPeutActiverCapacite,
  rpgCiblesActivationLegales,
  rpgCiblesContresortBoualem,
  rpgPeutEngagerPourMana,
  rpgSorcierActiverArmes,
  rpgSorcierActiverCapacitesIA,
  rpgSorcierAnnonceSuivante,
  rpgSorcierPrepareTerrain,
  rpgSorcierResoudreAnnonce,
  rpgSacrificesAnnonceSorcier,
  rpgChanceEsquive,
  rpgSyncCompteurEntites,
  rpgVainqueur,
} from './rpgDuel.js';
import { tempsRestant } from './rpgPvpSalon.js';
import {
  cardRarityInfo,
  cardFrameClass,
  cardMotifClass,
  cardFrameColor,
  cardColorCost,
  cardCostColors,
  bonusArme,
  carteEstArme,
  cardColors,
  cardHybridGradient,
  terrainManaColors,
  RPG_ELEMENTS,
  RPG_DECKS,
  RPG_DECKS_PRECONSTRUITS,
  RPG_DECKS_ARCHETYPES,
  RPG_DUEL_CARDS,
  cardArtId,
  cardById,
  cardHasPrintedType,
  cardTypeLine,
  cardResonanceGroup,
  resonanceGroupLabel,
  armeById,
  effetLie,
  lienSatisfait,
  magieFamille,
  modificationStats,
  rpgValiderDeck,
  signeStat,
} from './rpgCards.js';
// La ligne de type conserve sa teinte et son texte, sans sceau sur la carte.
import { classeLigneFamille, SortSceau } from './rpgSortSignature.jsx';
import { cardArt, cardArtEntite, cardArtFurie, cardArtSurTable } from './rpgCardArt.js';
import { cardArtEcrite } from './rpgCardArtEcrite.js';
import {
  ALTERNATIVES_DE_BOUTIQUE,
  ALTERNATIVES_DE_L_ECHELLE,
  RPG_ILLUSTRATIONS_ALTERNATIVES,
  alternativeDeCarte,
  alternativeOuverte,
  alternativesGagneesEntre,
  alternativesRestantes,
  illustrationAlternativeUrl,
  nomDeLaCarte,
  prochaineAlternative,
} from './rpgCardArtAlternatives.js';
import { definirIllustrationsAffichees } from './rpgCardArt.js';
import {
  DeckBox,
  ElementEmblem,
  deckBoxArtUrl,
  deckColorModifier,
  inclinerBoitier,
  redresserBoitier,
} from './RpgDeckBox.jsx';

const ELEMENT_GLYPHS = { braise: '🔥', eau: '💧', sable: '⏳', neige: '❄️', tenebres: '💀', hybride: '🔥⏳' };
// Sur les pierres de couleur et de coût, le flocon SVG suit la teinte blanche
// voulue pour la Neige (contrairement à l’emoji ❄️, coloré par le système).
function GlyphePierreElement({ element }) {
  if (element === 'sable') return <CardHourglass />;
  if (element === 'neige') return <ElementEmblem element="neige" />;
  return ELEMENT_GLYPHS[element] ?? '◇';
}
const ELEMENT_LABELS = { braise: 'Braise', eau: 'Eau', sable: 'Sable', neige: 'Neige', tenebres: 'Ténèbres', hybride: 'Sable + Braise' };
const FILTRE_COULEUR_LABELS = { toutes: 'Toutes', sable: 'Sable', braise: 'Braise', eau: 'Eau', neige: 'Neige', tenebres: 'Ténèbres', hybride: 'Hybride' };
/**
 * Le dos commun à toutes les cartes du duel : la rune du Sablier gravée à l'or
 * sur le rouge sombre de la table. Il habille le paquet, le dessus de la pioche
 * et la main cachée du sorcier. Le chemin dépend de `BASE_URL` (le site vit
 * sous `/Let-s-Play/` hors Vercel) et la feuille de style ne peut pas le
 * calculer : il descend donc en variable CSS depuis la racine du duel, et
 * `rpg-battle.css` le lit avec `var(--rpg-dos-de-carte)`. Objet figé : React
 * garde la même référence d'un rendu à l'autre.
 */
const DOS_DE_CARTE_STYLE = Object.freeze({
  '--rpg-dos-de-carte': `url("${import.meta.env.BASE_URL}dos-de-carte.jpg")`,
});

const couleurLabel = (couleur) => ELEMENT_LABELS[couleur] ?? couleur;

function cardColorLabel(carte) {
  return cardColors(carte).map(couleurLabel).join(' + ') || couleurLabel(carte?.element);
}

function cardColorCostLabel(carte) {
  return Object.entries(cardColorCost(carte))
    .map(([couleur, quantite]) => `${quantite} ${couleurLabel(couleur)}`)
    .join(' et ');
}

function cardCostLabel(carte, entite = null) {
  const cout = rpgCoutCarteAffiche(carte, entite);
  return `${cout} pièce${cout > 1 ? 's' : ''} d’or`;
}

function describeAnnouncedMagicTarget(carte, cibleId, duel, sorcierArtId, sorcierPortraitUrl) {
  if (!carte || carte.kind !== 'magie') return null;
  const effet = carte.effet ?? {};

  // Pour une annonce du sorcier, l’identifiant réservé « sorcier » désigne
  // l’adversaire du lanceur : le joueur qui voit l’aperçu.
  if (cibleId === 'sorcier' || effet.cible === 'sorcier' || (carte.cibles?.includes('sorcier') && !cibleId)) {
    return { nom: 'Vous', illustrationId: 'salem' };
  }

  const entite = [...duel.joueur.creatures, ...duel.sorcier.creatures]
    .find((candidate) => candidate.id === cibleId);
  if (entite) return { nom: entite.name, illustrationId: entite.carteId };

  if (effet.type === 'destruction-totale') return { nom: 'Toutes les créatures des deux camps' };
  // Le Grand Hiver : la vague ne choisit pas son camp, la fiche le dit.
  if (effet.type === 'degats' && effet.cible === 'toutes-autres') {
    return { nom: 'Toutes les créatures des deux camps' };
  }
  if (effet.cible === 'toutes-creatures') return { nom: effet.inclutAllies ? 'Toutes les créatures des deux camps' : 'Toutes vos créatures' };
  if (effet.type === 'buff') return { nom: 'Toutes les créatures du sorcier' };
  if (effet.type === 'contresort') return { nom: 'La carte annoncée' };
  if (effet.cible === 'creature-amie') return { nom: 'Une créature du sorcier', illustrationId: sorcierArtId, illustrationUrl: sorcierPortraitUrl };
  if (effet.type === 'soin' || effet.type === 'pioche' || carte.cibles?.includes('soi')) {
    return { nom: 'Le sorcier', illustrationId: sorcierArtId, illustrationUrl: sorcierPortraitUrl };
  }
  // Le set Ténèbres : des sorts sans « créature ciblée », décrits pour ce
  // qu'ils font à chacun des deux camps.
  if (effet.type === 'transfert') return { nom: 'Vous et le sorcier' };
  if (effet.type === 'defausse-adverse') return { nom: 'Votre main' };
  if (effet.type === 'defaussePaquet') return { nom: 'Votre paquet' };
  if (effet.cible === 'creature') return { nom: 'Une créature ciblée' };
  return { nom: 'Champ de bataille' };
}

function cardEffectLines(text) {
  if (!text || text === '—') return [];
  return String(text)
    .split(/\n+|(?<=[.!?])\s+/u)
    .map((effet) => effet.trim())
    .filter(Boolean);
}

function deckColorLabel(deck) {
  return deckColors(deck).map(couleurLabel).join(' + ');
}

function deckColorGlyph(deck) {
  return deckColors(deck).map((couleur) => ELEMENT_GLYPHS[couleur] ?? '◇').join('\u00a0');
}

function mesurerRectangle(element, fallbackWidth = 128, fallbackHeight = 160) {
  if (!element?.getBoundingClientRect) return null;
  const rect = element.getBoundingClientRect();
  return {
    left: Number.isFinite(rect.left) ? rect.left : 0,
    top: Number.isFinite(rect.top) ? rect.top : 0,
    width: rect.width || element.offsetWidth || fallbackWidth,
    height: rect.height || element.offsetHeight || fallbackHeight,
  };
}

/* Une carte de la main se tient inclinée dans l'éventail (voir « L'éventail de
   la main » dans `rpg-battle.css`) : `getBoundingClientRect` rend alors la boîte
   **tournée**, plus large que la carte. Le vol de carte part donc de la boîte
   de mise en page (`offsetWidth`/`offsetHeight`), recentrée sur la boîte
   mesurée — la carte garde exactement sa taille en quittant la main, au lieu de
   grossir du quart de sa hauteur. Sans mise en page (jsdom), la mesure reste
   celle d'avant. */
function mesurerBoiteCarteMain(element, fallbackWidth = 128, fallbackHeight = 160) {
  const rect = mesurerRectangle(element, fallbackWidth, fallbackHeight);
  if (!rect) return null;
  const width = element.offsetWidth || rect.width;
  const height = element.offsetHeight || rect.height;
  const recentrage = (mesure, taille) => (mesure > taille + 1 ? (mesure - taille) / 2 : 0);
  return {
    left: rect.left + recentrage(rect.width, width),
    top: rect.top + recentrage(rect.height, height),
    width,
    height,
  };
}

/* La main adverse n'a pas de face : la carte part du dos le plus proche de la
   table, ou du portrait quand la main est masquée (téléphone), déjà à la taille
   de sa case pour que son illustration reste nette. */
function mesurerDepartVolAdverse(table, destination) {
  const source = [...table.querySelectorAll('.rpg-hidden-hand__card, .rpg-wizard-plate__avatar--ennemi, .rpg-wizard-plate--ennemi')]
    .map((element) => element.getBoundingClientRect())
    .find((rect) => rect.width > 0 && rect.height > 0);
  if (!source) return null;
  return {
    left: source.left + (source.width - destination.width) / 2,
    top: source.top + (source.height - destination.height) / 2,
    width: destination.width,
    height: destination.height,
  };
}

/** Les variables CSS d'un vol, communes aux deux camps. */
function styleDeVol(vol) {
  const destination = ajusterDestinationVol(vol.from, vol.to);
  return {
    left: `${vol.from.left - (vol.origine?.left ?? 0)}px`,
    top: `${vol.from.top - (vol.origine?.top ?? 0)}px`,
    width: `${vol.from.width}px`,
    height: `${vol.from.height}px`,
    '--rpg-flight-dx': `${destination.left - vol.from.left}px`,
    '--rpg-flight-dy': `${destination.top - vol.from.top}px`,
    '--rpg-flight-scale': destination.echelle,
  };
}

/** Le repère lumineux de la case où la carte va se poser. Pendant l'annonce
 * adverse, l'illustration en transparence dit déjà quelle carte arrive. */
function RepereDePose({ pose, colonne = null }) {
  return (
    <span
      className={`rpg-pose-visee rpg-pose-visee--${pose.cote === 'joueur' ? 'joueur' : 'ennemi'} is-${pose.etat}`}
      data-pose-visee={pose.reserve ?? pose.ligne}
      data-ligne={pose.ligne ?? undefined}
      style={colonne ? { '--case-col': colonne } : undefined}
      aria-hidden="true"
    >
      {pose.etat === 'annonce' && <img src={cardArt(cardById(pose.carteId))} alt="" />}
    </span>
  );
}

function mesurerDestinationVol(table, kind, from, carteId, emplacement = null) {
  const terrain = kind === 'terrain';
  // La place réservée sur le plateau (`RepereDePose`) est la destination : la
  // carte arrive là où elle sera dessinée, au pixel près.
  const repere = terrain ? null : table?.querySelector('[data-pose-visee]');
  if (repere?.getBoundingClientRect().width) return mesurerRectangle(repere);
  const zone = table?.querySelector(terrain ? '.rpg-terrains--joueur' : '.card-row--equipe');
  if (!zone) return from;
  const zoneRect = zone.getBoundingClientRect();
  const box = {
    left: Number.isFinite(zoneRect.left) ? zoneRect.left : 0,
    top: Number.isFinite(zoneRect.top) ? zoneRect.top : 0,
    width: zoneRect.width || zone.clientWidth || 0,
    height: zoneRect.height || zone.clientHeight || 0,
    right: Number.isFinite(zoneRect.right) ? zoneRect.right : (zoneRect.left || 0) + (zoneRect.width || 0),
    bottom: Number.isFinite(zoneRect.bottom) ? zoneRect.bottom : (zoneRect.top || 0) + (zoneRect.height || 0),
  };
  const styleOf = (element) => element && window.getComputedStyle?.(element);
  const readPx = (element, property, fallback = 0) => {
    const value = Number.parseFloat(styleOf(element)?.[property] ?? '');
    return Number.isFinite(value) ? value : fallback;
  };
  const paddingLeft = readPx(zone, 'paddingLeft');
  const paddingRight = readPx(zone, 'paddingRight');
  const paddingTop = readPx(zone, 'paddingTop');
  const paddingBottom = readPx(zone, 'paddingBottom');
  const gap = readPx(zone, 'columnGap', readPx(zone, 'gap', terrain ? 5 : 12));

  if (terrain) {
    const existing = [...zone.querySelectorAll('.rpg-terrain--joueur')];
    const stack = existing.find((element) => element.dataset.cardId === carteId);
    if (stack) return mesurerRectangle(stack);
    const last = existing.at(-1);
    const lastRect = last?.getBoundingClientRect();
    const lastWidth = last?.offsetWidth || lastRect?.width || 0;
    const width = lastWidth || readPx(zone.querySelector('.rpg-terrain--joueur'), 'width', table.closest('.rpg-battle--touch') ? 44 : Math.min(from.width, 68));
    const height = last?.offsetHeight || lastRect?.height || width * 1.25;
    if (styleOf(zone)?.display === 'grid') {
      const columns = styleOf(zone).gridTemplateColumns.split(' ').map(Number.parseFloat).filter(Number.isFinite);
      const column = existing.length % Math.max(1, columns.length);
      const row = Math.floor(existing.length / Math.max(1, columns.length));
      const rowHeight = readPx(zone, 'gridAutoRows', height + 16);
      return {
        left: box.left + paddingLeft + columns.slice(0, column).reduce((a, b) => a + b, 0)
          + column * gap + ((columns[column] || width) - width) / 2 - zone.scrollLeft,
        top: Math.max(box.top + paddingTop, Math.min(box.bottom - paddingBottom - height,
          box.top + paddingTop + row * (rowHeight + readPx(zone, 'rowGap', gap)) + (rowHeight - height) / 2 - zone.scrollTop)),
        width, height,
      };
    }
    return {
      left: last ? (lastRect?.right ?? box.left + paddingLeft + width) + gap : box.left + paddingLeft,
      top: last ? (lastRect?.top ?? box.top + paddingTop) : box.top + paddingTop,
      width,
      height,
    };
  }

  const cards = [...zone.querySelectorAll('.rpg-card--equipe')];
  const example = cards[0];
  const exampleRect = example?.getBoundingClientRect();
  const width = example?.offsetWidth || exampleRect?.width || readPx(example, 'width', Math.min(from.width, 142));
  const height = example?.offsetHeight || exampleRect?.height || width * 1.25;
  // Mode sans terrains : la carte jouée prend la place libre dessinée sur le
  // plateau. On vise la case elle-même (la cinquième reste toujours visible)
  // au lieu de répartir les cartes comme dans une rangée flexible.
  const slots = [...zone.querySelectorAll('.rpg-creature-slot')];
  // La case choisie par le joueur quand il en a désigné une ; sinon la
  // première case vide — pas la n-ième : une case libérée par une mort peut
  // se trouver au milieu de la rangée.
  const slotLibre = (Number.isInteger(emplacement) ? slots[emplacement] : null)
    ?? zone.querySelector('.rpg-creature-slot.is-empty') ?? slots[cards.length];
  const slotRect = slotLibre?.getBoundingClientRect();
  if (slotRect && (slotRect.width || slotLibre.offsetWidth) && (slotRect.height || slotLibre.offsetHeight)) {
    const slotWidth = slotRect.width || slotLibre.offsetWidth;
    const slotHeight = slotRect.height || slotLibre.offsetHeight;
    return {
      left: slotRect.left + (slotWidth - width) / 2,
      top: slotRect.top + slotHeight - height,
      width,
      height,
    };
  }
  const countAfterPlay = cards.length + 1;
  const available = Math.max(0, box.width - paddingLeft - paddingRight);
  const distributedSpace = Math.max(0, (available - countAfterPlay * width - (countAfterPlay - 1) * gap) / (countAfterPlay + 1));
  return {
    left: box.left + paddingLeft + distributedSpace + cards.length * (width + gap + distributedSpace),
    top: box.top + box.height - paddingBottom - height,
    width,
    height,
  };
}

/* L'aperçu au survol se colle à la carte survolée. Plutôt que d'estimer la
   taille du panneau (680 × 400, toujours fausse : le vrai panneau varie avec
   la carte lue), on le laisse se rendre puis on le repose d'après sa **boîte
   réelle**. La boîte inclut le rembourrage du panneau : on retire cette marge
   intérieure, pour que ce soit la face — pas le bord du panneau — qui se
   colle à la carte. Le panneau choisit le côté qui a la place, à droite
   d'abord ; si son bord déborderait de la fenêtre, il bascule à gauche. En
   hauteur, le haut de la face s'aligne sur celui de la carte, et le panneau
   remonte si son bas déborde. Main rangée à gauche du champ (PC) : l'aperçu
   s'ouvre après le bord de la main (`bordMain`), sans couvrir les voisines. */
function placerApercuSurvol(rectangle, panneau, bordMain = 0) {
  const largeurVue = Math.max(1, window.innerWidth || document.documentElement?.clientWidth || 1024);
  const hauteurVue = Math.max(1, window.innerHeight || document.documentElement?.clientHeight || 768);
  const marge = 10;
  const espace = 12;
  const boite = panneau?.getBoundingClientRect?.();
  const largeur = boite?.width || panneau?.offsetWidth || Math.min(680, Math.max(180, largeurVue - 20));
  const hauteur = boite?.height || panneau?.offsetHeight || Math.min(400, Math.max(150, hauteurVue - 20));
  const stylePanneau = panneau && typeof window.getComputedStyle === 'function' ? window.getComputedStyle(panneau) : null;
  const lireMargeInterieure = (propriete) => {
    const valeur = Number.parseFloat(stylePanneau?.[propriete] ?? '');
    return Number.isFinite(valeur) ? valeur : 0;
  };
  const margeGauche = lireMargeInterieure('paddingLeft');
  const margeDroite = lireMargeInterieure('paddingRight');
  const margeHaute = lireMargeInterieure('paddingTop');
  let left = Math.max(rectangle.right, bordMain) + espace - margeGauche;
  if (left + largeur > largeurVue - marge) {
    left = rectangle.left - largeur - espace + margeDroite;
  }
  left = Math.max(marge, Math.min(left, Math.max(marge, largeurVue - largeur - marge)));
  let top = rectangle.top - margeHaute;
  if (top + hauteur > hauteurVue - marge) top = hauteurVue - marge - hauteur;
  top = Math.max(marge, Math.min(top, Math.max(marge, hauteurVue - hauteur - marge)));
  return { left: `${left}px`, top: `${top}px` };
}



function WizardManaCounters({ mana }) {
  const resources = [
    ['braise', 'Mana braise'],
    ['eau', 'Mana eau'],
    ['sable', 'Mana sable'],
    ['neige', 'Mana neige'],
  ];
  const available = resources.filter(([color]) => Number(mana?.[color]) > 0);
  if (!available.length) return null;
  return (
    <span className="rpg-wizard-plate__sable">
      {available.map(([color, label]) => (
        <i key={color} className={`mana mana--${color}`} title={label}>{mana[color]}</i>
      ))}
    </span>
  );
}

export function calculerApercuDepenseMana(camp, carte) {
  if (!camp || !carte) return null;
  const cout = Math.max(0, Number(carte.cost) || 0);
  if (cout <= 0 || !rpgPeutPayer(camp, carte)) return null;
  const dispo = {};
  const depense = {};
  for (const couleur of RPG_ELEMENTS) {
    dispo[couleur] = Math.max(0, Math.floor(Number(camp.mana?.[couleur]) || 0));
    depense[couleur] = 0;
  }
  let reste = cout;
  const coutCouleur = cardColorCost(carte);
  for (const couleur of RPG_ELEMENTS) {
    const requis = Math.max(0, Number(coutCouleur[couleur]) || 0);
    if (!requis) continue;
    const pris = Math.min(dispo[couleur], requis);
    if (pris < requis) return null;
    dispo[couleur] -= pris;
    depense[couleur] += pris;
    reste -= pris;
  }
  const prioriteGenerique = [
    ...RPG_ELEMENTS.filter((couleur) => !coutCouleur[couleur]),
    ...RPG_ELEMENTS.filter((couleur) => coutCouleur[couleur]),
  ];
  for (const couleur of prioriteGenerique) {
    if (reste <= 0) break;
    const pris = Math.min(dispo[couleur], reste);
    dispo[couleur] -= pris;
    depense[couleur] += pris;
    reste -= pris;
  }
  return reste === 0 ? depense : null;
}

export function calculerDeficitMana(camp, carte, slots) {
  if (!camp || !carte || !Array.isArray(slots)) return null;
  const cout = Math.max(0, Number(carte.cost) || 0);
  if (cout <= 0 || rpgPeutPayer(camp, carte)) return null;
  const coutCouleur = cardColorCost(carte);
  const manqueParCouleur = {};
  let totalManqueCouleur = 0;
  let totalDispo = 0;
  for (const couleur of RPG_ELEMENTS) {
    const requis = Math.max(0, Number(coutCouleur[couleur]) || 0);
    const dispo = Math.max(0, Math.floor(Number(camp.mana?.[couleur]) || 0));
    totalDispo += dispo;
    const manque = Math.max(0, requis - dispo);
    manqueParCouleur[couleur] = manque;
    totalManqueCouleur += manque;
  }
  let manqueGenerique = Math.max(0, (cout - totalDispo) - totalManqueCouleur);
  const indicesDeficit = new Set();
  // 1. Sources de la couleur requise déjà dépensées ce tour
  for (const slot of slots) {
    if (slot.etat === 'depense' && slot.couleur && manqueParCouleur[slot.couleur] > 0) {
      indicesDeficit.add(slot.index);
      manqueParCouleur[slot.couleur] -= 1;
    }
  }
  // 2. Déficit générique sur d'autres sources dépensées ce tour
  for (const slot of slots) {
    if (manqueGenerique <= 0) break;
    if (slot.etat === 'depense' && !indicesDeficit.has(slot.index)) {
      indicesDeficit.add(slot.index);
      manqueGenerique -= 1;
    }
  }
  // 3. Sources non encore acquises (emplacements vides) pour les pips ou le coût restant
  let manqueNonAcquis = Object.values(manqueParCouleur).reduce((a, b) => a + b, 0) + manqueGenerique;
  for (const slot of slots) {
    if (manqueNonAcquis <= 0) break;
    if (slot.etat === 'vide' && !indicesDeficit.has(slot.index)) {
      indicesDeficit.add(slot.index);
      manqueNonAcquis -= 1;
    }
  }
  return indicesDeficit.size > 0 ? indicesDeficit : null;
}

function VolumesDuel({ sonActif, volumeSfx, volumeVoix, volumeMusique, changerVolumeSfx, changerVolumeVoix, changerVolumeMusique }) {
  return <>
    <label className="rpg-duel-nav__volume">
      <span className="rpg-duel-nav__volume-head">
        <span>Sons du jeu</span>
        <strong>{sonActif ? Math.round(volumeSfx * 100) : 0} %</strong>
      </span>
      <input
        type="range"
        className="rpg-duel-nav__slider rpg-duel-nav__slider--sfx"
        min="0"
        max="100"
        step="1"
        value={sonActif ? Math.round(volumeSfx * 100) : 0}
        aria-label="Volume des sons du jeu"
        onChange={(event) => changerVolumeSfx(Number(event.target.value) / 100)}
      />
    </label>
    <label className="rpg-duel-nav__volume">
      <span className="rpg-duel-nav__volume-head">
        <span>Voix des personnages</span>
        <strong>{sonActif ? Math.round(volumeVoix * 100) : 0} %</strong>
      </span>
      <input
        type="range"
        className="rpg-duel-nav__slider rpg-duel-nav__slider--voice"
        min="0" max="100" step="1"
        value={sonActif ? Math.round(volumeVoix * 100) : 0}
        aria-label="Volume des voix des personnages"
        onChange={(event) => changerVolumeVoix(Number(event.target.value) / 100)}
      />
    </label>
    <label className="rpg-duel-nav__volume">
      <span className="rpg-duel-nav__volume-head">
        <span>Musiques</span>
        <strong>{sonActif ? Math.round(volumeMusique * 100) : 0} %</strong>
      </span>
      <input
        type="range"
        className="rpg-duel-nav__slider rpg-duel-nav__slider--music"
        min="0"
        max="100"
        step="1"
        value={sonActif ? Math.round(volumeMusique * 100) : 0}
        aria-label="Volume des musiques"
        onChange={(event) => changerVolumeMusique(Number(event.target.value) / 100)}
      />
    </label>
  </>;
}


/** The same public colour choice is shared by classic and solo MOBA. */
function ChoixManaEssai({ camp, onChoisir }) {
  return (
    <div className="rpg-flux-choix" role="dialog" aria-modal="false" aria-labelledby="rpg-flux-choix-titre">
      <div className="rpg-flux-choix__panel">
        <h2 id="rpg-flux-choix-titre" className="rpg-flux-choix__titre">Choisis ton mana</h2>
        <div className="rpg-flux-choix__options">
          {camp.couleurs.map((couleur, index) => {
            const acquis = camp.manaMax?.[couleur] ?? 0;
            const enMain = (camp.main ?? []).filter((cid) => cardCostColors(cardById(cid)).includes(couleur)).length;
            return <button key={couleur} type="button" autoFocus={index === 0}
              className={`rpg-flux-choix__option rpg-flux-choix__option--${couleur}`}
              data-mana-acquis={acquis} data-mana-en-main={enMain} data-key-shortcut={String(index + 1)}
              title={`Choisir ${couleurLabel(couleur)} (raccourci : ${index + 1})`}
              onClick={() => onChoisir(couleur)}
              aria-label={`Choisir le mana ${couleurLabel(couleur)} (${acquis} déjà acquis, ${enMain} carte${enMain > 1 ? 's' : ''} en main)`}>
              <span aria-hidden="true"><ElementEmblem element={couleur} /></span>
              <small className="rpg-flux-choix__count" aria-hidden="true" title={`${acquis} source(s) acquise(s)`}>{acquis}</small>
            </button>;
          })}
        </div>
      </div>
    </div>
  );
}

export function FluxManaTrack({ camp, cote, carteApercu = null }) {
  const capacite = camp.manaMax ?? {};
  const maximum = Object.values(capacite).reduce((total, valeur) => total + valeur, 0);
  const disponible = Object.values(camp.mana).reduce((total, valeur) => total + valeur, 0);
  // La marée de mana : à la recharge du tour, la réserve remonte d'un coup et
  // les orbes se rallument en cascade de gauche à droite. Une dépense fait
  // baisser `disponible` (rien), la recharge le fait monter (marée). Le premier
  // rendu n'émeut rien : la réf. s'initialise à la valeur courante.
  const precedentDispoRef = useRef(disponible);
  const [maree, setMaree] = useState(false);
  const timerMareeRef = useRef(null);
  useEffect(() => {
    if (disponible > precedentDispoRef.current && !animationsReduites()) {
      setMaree(true);
      if (timerMareeRef.current) window.clearTimeout(timerMareeRef.current);
      timerMareeRef.current = window.setTimeout(() => setMaree(false), dureeAnimation(DUREE_MAREE_MANA));
    }
    precedentDispoRef.current = disponible;
  }, [disponible]);
  useEffect(() => () => {
    if (timerMareeRef.current) window.clearTimeout(timerMareeRef.current);
  }, []);
  const depenseApercu = cote === 'joueur' ? calculerApercuDepenseMana(camp, carteApercu) : null;
  const totalApercu = depenseApercu
    ? Object.values(depenseApercu).reduce((total, valeur) => total + valeur, 0)
    : 0;
  // Dix orbes fixes, dans l'ordre d'acquisition. Un mana dépensé s'assombrit
  // mais garde sa couleur ; il se rallume quand la réserve se recharge.
  const restants = { ...camp.mana };
  const slotsBase = Array.from({ length: RPG_MANA_ESSAI_MAX }, (_, index) => {
    const couleur = camp.manaSources?.[index] ?? null;
    const allumee = Boolean(couleur && restants[couleur] > 0);
    const apercuCout = Boolean(allumee && depenseApercu && restants[couleur] <= (depenseApercu[couleur] ?? 0));
    if (allumee) restants[couleur] -= 1;
    return { index, couleur, etat: !couleur ? 'vide' : allumee ? 'disponible' : 'depense', apercuCout };
  });
  const indicesDeficit = cote === 'joueur' && !depenseApercu
    ? calculerDeficitMana(camp, carteApercu, slotsBase)
    : null;
  const slots = slotsBase.map((slot) => ({
    ...slot,
    deficitCout: Boolean(indicesDeficit?.has(slot.index)),
  }));
  return (
    <div
      className={`rpg-terrains rpg-terrains--${cote} rpg-flux-track rpg-flux-track--${cote}${maree ? ' is-maree' : ''}`}
      data-tutorial-target={cote === 'joueur' ? 'mana-track' : undefined}
      data-mana-capacite={maximum}
      data-mana-disponible={disponible}
      data-mana-apercu-cout={totalApercu > 0 ? totalApercu : undefined}
      data-mana-deficit-cout={indicesDeficit ? indicesDeficit.size : undefined}
      role="status"
      aria-label={`${cote === 'joueur' ? 'Votre mana' : 'Mana du sorcier'} : ${disponible} disponible sur ${maximum} acquis, maximum ${RPG_MANA_ESSAI_MAX}. ${Object.entries(capacite).filter(([couleur, n]) => n > 0 || (camp.mana[couleur] ?? 0) > 0).map(([couleur, n]) => `${couleurLabel(couleur)} ${camp.mana[couleur] ?? 0} sur ${n}`).join(', ')}`}
    >
      <span className="rpg-flux-track__bar">
        <b className="rpg-flux-track__reserve" aria-hidden="true">{disponible}<span>/</span>{maximum}</b>
        <span className="rpg-flux-track__slots" aria-hidden="true">
          {slots.map(({ index, couleur, etat, apercuCout, deficitCout }) => (
            <i
              key={index}
              className={`rpg-flux-track__slot${couleur ? ` rpg-flux-track__slot--${couleur}` : ''} ${etat === 'vide' ? 'is-empty' : etat === 'disponible' ? 'is-lit' : 'is-spent'}${apercuCout ? ' is-cost-preview' : ''}${deficitCout ? ' is-deficit-preview' : ''}`}
              style={{ '--mana-slot': index }}
              data-mana-slot={index + 1}
              data-mana-etat={etat}
              data-mana-preview={apercuCout ? 'true' : undefined}
              data-mana-deficit={deficitCout ? 'true' : undefined}
              title={couleur ? `${couleurLabel(couleur)} — ${apercuCout ? 'sera dépensé pour cette carte' : deficitCout ? 'mana manquant pour cette carte' : etat === 'disponible' ? 'disponible' : 'dépensé'}` : `Mana ${index + 1} non acquis${deficitCout ? ' (requis pour cette carte)' : ''}`}
            >{couleur ? <ElementEmblem element={couleur} /> : '◇'}</i>
          ))}
        </span>
      </span>
    </div>
  );
}

/** Calque tactique interne du mode sans terrains. Au repos, il ne dessine
 * aucune case : les cartes forment deux groupes centrés, mêlée devant et
 * distance derrière. Les cases ne deviennent cliquables que pour désigner la
 * zone d'un sort ; la Faille ne demande qu'une ligne, puis la créature est
 * automatiquement rangée dans son groupe. */
export function CreatureSlots({
  duel = null,
  camp,
  cote,
  maximum = RPG_MANA_ESSAI_CHAMP_MAX,
  deuxLignes = false,
  choixEmplacement = false,
  choixLigneAutomatique = false,
  casesPoseLegales = null,
  ligneChoisissable = null,
  nomCartePose = null,
  onChoisirEmplacement = null,
  emplacementSurvole = null,
  // **La zone d'un sort.** Pendant la désignation, chaque case du champ est
  // une ancre possible : elle s'allume en bleu, en relief, et le clic y pose
  // l'ancre. `zoneSort.cases` dit quelles cases tombent dans la zone déjà
  // posée — elles passent en bleu plein (`is-dans-zone-sort`).
  zoneSort = null,
  onChoisirZone = null,
}) {
  // Chaque créature garde sa case : une case vidée par une mort reste vide
  // au milieu de la rangée, les autres ne glissent pas pour la combler.
  // `cote` vient de l'affichage : « ennemi » est le camp `sorcier`. La rangée
  // compte ses vrais occupants, y compris les créatures adverses avancées.
  const campDuDuel = cote === 'joueur' ? 'joueur' : 'sorcier';
  // Les cartes et le moteur lisent la position réelle. La grille virtuelle
  // historique peut remettre une ancienne créature sur sa ligne imprimée et
  // bloquer une case pourtant vide : ne pas la réinterpréter pendant le rendu.
  const cases = duel && lignesActives(duel) && !duel.moba
    ? ['front', 'fond'].flatMap((ligne) => rpgCasesPose(duel, campDuDuel, ligne)).map((c) => c.occupant)
    : rpgEmplacementsChamp(camp, maximum, campDuDuel);
  const occupees = cases.filter(Boolean).length;
  const colonnes = deuxLignes ? RPG_LIGNES_CASES : 0;
  const libelleLigne = (ligne) => (ligne === RPG_LIGNE_FOND ? 'de la ligne du fond' : 'de la ligne de front');
  return (
    <div
      className={`rpg-creature-slots rpg-creature-slots--${cote}${choixEmplacement ? ' is-choix-ouvert' : ''}`}
      data-creature-slots={maximum}
      data-creature-slots-occupes={occupees}
      data-lignes={deuxLignes ? 'true' : undefined}
      data-choix-emplacement={choixEmplacement ? 'true' : undefined}
      aria-label={`Champ de créatures ${cote === 'joueur' ? 'de votre camp' : 'du sorcier'} : ${occupees} en jeu`}
      aria-hidden="false"
    >
      {choixLigneAutomatique && onChoisirEmplacement && ['front', 'fond'].map((ligne) => {
        const index = cases.findIndex((occupant, caseIndex) => !occupant
          && (!Array.isArray(casesPoseLegales) || casesPoseLegales.includes(caseIndex))
          && ligneDeCase(caseIndex) === ligne);
        if (index < 0) return null;
        const gridRow = cote === 'ennemi'
          ? (ligne === 'front' ? 2 : 1)
          : (ligne === 'front' ? 1 : 2);
        return <button type="button" key={ligne} className="rpg-ligne-choix"
          style={{ gridColumn: '1 / -1', gridRow }} data-ligne={ligne} data-case-index={index}
          onClick={() => onChoisirEmplacement(index)}>
          {ligne === 'front' ? 'Choisir la ligne de mêlée' : 'Choisir la ligne À distance'}
        </button>;
      })}
      {cases.map((occupant, index) => {
        const ligne = ligneDeCase(index);
        // Sur deux lignes, le numéro affiché est la **colonne** : les touches
        // 1 à 4 désignent une colonne, la ligne étant celle de la carte.
        const colonne = colonnes ? (index % colonnes) + 1 : index + 1;
        const choisissable = choixEmplacement && !occupant && onChoisirEmplacement
          && (!Array.isArray(casesPoseLegales) || casesPoseLegales.includes(index))
          && (ligneChoisissable === null || ligneChoisissable === ligne);
        // La zone du sort primes sur tout le reste : tant qu'elle se désigne,
        // la case est une ancre, pas une cible de créature.
        const zoneCandidate = Boolean(zoneSort && onChoisirZone);
        if (!zoneCandidate) return null;
        const zoneAtteinte = Boolean(zoneSort?.cases?.includes(index));
        const classes = `rpg-creature-slot${occupant ? ' is-occupied' : ' is-empty'}`
          + `${ligne === RPG_LIGNE_FOND ? ' is-fond' : ' is-front'}`
          + `${emplacementSurvole === index ? ' is-survole' : ''}`
          + `${zoneCandidate ? ' rpg-creature-slot--zone-sort' : ''}`
          + `${zoneAtteinte ? ' is-dans-zone-sort' : ''}`;
        const style = colonnes ? { '--case-col': colonne } : undefined;
        if (zoneCandidate) {
          return (
            <button
              type="button"
              key={index}
              className={`${classes} rpg-creature-slot--zone-choix`}
              style={style}
              data-creature-slot={index + 1}
              data-creature-slot-col={colonne}
              data-case-index={index}
              data-ligne={ligne}
              data-zone-sort="ancre"
              data-zone-atteinte={zoneAtteinte ? 'true' : 'false'}
              onClick={() => onChoisirZone(index)}
              aria-label={`Viser la case ${colonne} ${libelleLigne(ligne)}`}
            >
              <span className="rpg-creature-slot__numero">{colonne}</span>
            </button>
          );
        }
        if (choisissable) {
          return (
            <button
              type="button"
              key={index}
              className={`${classes} rpg-creature-slot--choix`}
              style={style}
              data-creature-slot={index + 1}
              data-creature-slot-col={colonne}
              data-case-index={index}
              data-ligne={ligne}
              data-creature-slot-occupe="false"
              data-creature-slot-choix="true"
              onClick={() => onChoisirEmplacement(index)}
              aria-label={`Poser ${nomCartePose ?? 'la créature choisie'} sur la colonne ${colonne} ${libelleLigne(ligne)}`}
            >
              <span className="rpg-creature-slot__numero">{colonne}</span>
            </button>
          );
        }
        return (
          <span
            key={index}
            className={classes}
            style={style}
            data-creature-slot={index + 1}
            data-creature-slot-col={colonne}
            data-case-index={index}
            data-ligne={ligne}
            data-creature-slot-occupe={occupant ? 'true' : 'false'}
            aria-hidden="true"
          >
            <span className="rpg-creature-slot__numero">{colonne}</span>
          </span>
        );
      })}
    </div>
  );
}

function profileNameFallback(user) {
  const metadata = user?.user_metadata ?? {};
  const candidates = [
    metadata.display_name,
    user?.display_name,
    metadata.username,
    user?.username,
    metadata.full_name,
    metadata.gamertag,
    user?.id ? String(user.id).slice(0, 8) : null,
  ];
  return candidates.find((value) => typeof value === 'string' && value.trim())?.trim() || 'Vous';
}

function desktopAccountName(user) {
  const metadata = user?.user_metadata ?? {};
  const candidates = [metadata.gamertag, metadata.fullName, metadata.full_name, metadata.display_name, user?.email];
  return candidates.find((value) => typeof value === 'string' && value.trim())?.trim() || 'Joueur';
}

const CAPACITES_CATALOGUE = capacitesDuCatalogue(RPG_DUEL_CARDS);

// Face compacte de la collection de l'atelier. Le catalogue utilise désormais
// directement la face de HoverCardPreview, sans réduction de ses repères.
function CatalogueCardFace({ carte, exemplaires, verrouillee }) {
  return (
    <>
      <img className="rpg-art-ecrit" src={cardArtEcrite(carte, cardArt(carte))} alt={`Illustration de ${carte.name}`} loading="lazy" />
      <RpgCadreCarte carte={carte} />

      <ManaCost carte={carte} showElement={false} />
      <RpgElementCarte carte={carte} />
      {magieFamille(carte) && <SortSceau carte={carte} className="rpg-card-catalogue__sort" />}
      <IconesCarte carte={carte} className="rpg-card-icones--colonne rpg-card-icones--catalogue" />

      <RpgCardCopyBadge nombre={exemplaires} className="rpg-card-catalogue__copies" />
      {verrouillee && <span className="rpg-card-catalogue__lock" aria-hidden="true">🔒</span>}
      <span className="rpg-card-catalogue__zoom" aria-hidden="true">⤢</span>
    </>
  );
}

function CombatActionIcon({ type }) {
  const confirmation = type === 'confirm';
  return (
    <span className={`rpg-combat-action-icon rpg-combat-action-icon--${type}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        {confirmation ? <path d="m5 12 4.5 4.5L19.5 7" /> : (
          <>
            <path d="m4 4 7.5 7.5M2.5 2.5l5.5 1L7 9l-2.5-2.5M20 4l-7.5 7.5M21.5 2.5 16 3l1 5.5 2.5-2.5M7 13l-4 4 4 4 4-4M17 13l4 4-4 4-4-4" />
          </>
        )}
      </svg>
    </span>
  );
}

// Les six phases d'un tour (voir RPG_PHASES dans rpgDuel.js). `label` est le nom
// court ; `title` le nom complet, lu par les lecteurs d'écran et au survol.
const RPG_PHASE_STEPS = [
  { id: 'debut', label: 'Début', mot: 'Début du tour', title: 'Début de tour' },
  { id: 'principale', label: 'Principale', mot: 'Préparation', title: 'Phase principale' },
  { id: 'attaque', label: 'Attaque', mot: 'Attaque', title: 'Phase d’attaque' },
  { id: 'blocage', label: 'Blocage', mot: 'Défense', title: 'Phase de blocage' },
  { id: 'principale2', label: '2ᵉ principale', mot: 'Après l’attaque', title: 'Deuxième phase principale' },
  { id: 'fin', label: 'Fin', mot: 'Fin du tour', title: 'Fin de tour' },
];

function PhaseGlyph({ phase }) {
  const drawing = phase === 'debut' ? (
    <>
      <path d="M12 3v9m0 0-3-3m3 3 3-3" />
      <rect x="5" y="15" width="14" height="6" rx="1.5" />
    </>
  ) : phase === 'principale' ? (
    <>
      <rect x="6" y="3.5" width="12" height="15" rx="1.5" />
      <path d="M9 8h6M9 11h6M9 14h4M4 7v13a1 1 0 0 0 1 1h11" />
    </>
  ) : phase === 'principale2' ? (
    <>
      <rect x="8" y="3.5" width="12" height="15" rx="1.5" />
      <path d="M11 8h6M11 11h6M11 14h4M4 3.5v17.5a1 1 0 0 0 1 1h11M7 7v10" />
    </>
  ) : phase === 'attaque' ? (
    <>
      <path d="m5 19 13-13M14.5 4.5l5 5M4 16l4 4M8 14l2 2" />
      <path d="m4 5 4 4M5 4 4 8m0 0 4-1" />
    </>
  ) : phase === 'blocage' ? (
    <>
      <path d="m12 3 7 3v5c0 4-2.7 7.3-7 10-4.3-2.7-7-6-7-10V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ) : (
    <>
      <path d="M6 21V4m1 1h11l-3 3 3 3H7" />
      <path d="m9 15 2 2 4-4" />
    </>
  );
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {drawing}
    </svg>
  );
}

// `jouees` : les phases déjà passées que le tour ne rouvre pas — la phase
// d'attaque d'un camp est unique (voir `duel.attaqueJouee`).
function PhaseTrack({ current, jouees = [], steps = RPG_PHASE_STEPS, ariaLabel = 'Phases du duel', currentSuffix = 'phase actuelle' }) {
  return (
    <ol className="rpg-phase-track" aria-label={ariaLabel}>
      {steps.map((step) => {
        const active = current === step.id;
        const jouee = jouees.includes(step.id);
        const title = active ? `${step.title} · ${currentSuffix}` : jouee ? `${step.title} · jouée` : step.title;
        return (
          <li
            key={step.id}
            className={`rpg-phase-step${active ? ' is-active' : ''}${jouee ? ' is-jouee' : ''}`}
            data-phase={step.id}
            data-mot={step.mot}
            aria-current={active ? 'step' : undefined}
            title={title}
          >
            <span className="rpg-phase-step__icon"><PhaseGlyph phase={step.id} /></span>
            <span className="rpg-phase-step__label">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * La ligne de type imprimée sur la face d'une carte. Les créatures (héros
 * compris) n'en portent plus en duel — ni en main, ni posées, ni dans l'aperçu :
 * leur cadre, leurs statistiques et leur illustration disent déjà ce qu'elles
 * sont. La ligne reste pour les magies (Sort de réponse, Sorcellerie) et les
 * terrains, qui n'ont ni attaque ni défense pour se présenter, et au catalogue
 * comme dans les listes de deck, où l'on vient justement lire les fiches.
 */
function cardFaceTypeLine(carte) {
  return cardTypeLine(carte).replace(/^Créature(?: légendaire)?(?=\s|$)/u, 'Type');
}

/** La famille d'une carte en un mot : celle du catalogue et de ses filtres —
 * « Terrain », « Arme », « Magie », « Héros », « Créature ». La fiche ouverte
 * d'un clic la reprend en sur-titre, la grille s'en sert pour ses libellés. */
function carteFamille(carte) {
  if (carte?.kind === 'terrain') return 'Terrain';
  if (carte?.kind === 'site') return carte.structure ? 'Structure' : 'Site';
  if (carteEstArme(carte)) return 'Arme';
  if (carte?.kind === 'magie') return 'Magie';
  if (carte?.kind === 'hero') return 'Héros';
  return 'Créature';
}

/** La couleur d'une carte, telle que le catalogue l'écrit : le ou les glyphes
 * d'élément puis leur nom — « ⏳ Sable · Désert », « 🔥 Braise + Eau » pour une
 * hybride, et les deux manas d'un terrain qui les produit au choix. */
function cardColorLine(carte) {
  if (carte?.kind === 'terrain') {
    return terrainManaColors(carte).length > 1
      ? '🔥 Braise ou ⏳ Sable'
      : `${ELEMENT_GLYPHS[carte.element] ?? '◇'} ${cardColorLabel(carte)}`;
  }
  const colors = cardColors(carte);
  return `${deckColorGlyph({ element: carte?.element, elements: colors })} ${cardColorLabel(carte)}${colors.includes('sable') ? ' · Désert' : ''}`;
}

function cardFrameType(carte) {
  if (carte?.kind === 'terrain') return 'terrain';
  if (carte?.kind === 'site') return 'site';
  if (carteEstArme(carte)) return 'arme';
  if (carte?.kind === 'magie') return 'magie';
  return 'creature';
}

/** La rareté ne colore plus rien : elle ne sert qu'au badge de l'aperçu. */
function cardRarityStyle(carte) {
  const { color } = cardRarityInfo(carte);
  return { '--rarity-color': color };
}

/** La même couleur d'élément habille le duel, le catalogue et l'atelier. */
function cardFrameStyle(carte) {
  return { '--rpg-frame-color': cardFrameColor(carte) };
}

/** Fiches des cartes d'arme portées, à partir de leurs identifiants. */
function cartesDesIds(ids = []) {
  return ids.map((id) => cardById(id)).filter(Boolean);
}

/** L'état Furie porté par une face de créature posée, lu sur son hôte DOM :
 *  la table écrit `data-furie-*` sur la carte, comme elle écrit déjà ses
 *  armes (`data-armes`). Les aperçus ouverts par un geste générique — appui
 *  long, clic droit — n'ont pas l'entité sous la main : ils lisent donc la
 *  même étiquette, avec les statistiques du moment, pour montrer la peinture
 *  que la créature porte réellement. Hors Furie déclenchée : `null`. */
function etatFurieDepuisHote(hote) {
  if (hote?.dataset?.furieDeclenchee !== 'true') return null;
  const atk = Number(hote.dataset.furieAtk);
  const def = Number(hote.dataset.furieDef);
  return {
    atk: Number.isFinite(atk) ? atk : null,
    def: Number.isFinite(def) ? def : null,
  };
}

/** Instantané visuel public d'une créature posée, transmis aux gestes de consultation. */
function entiteApercuDepuisHote(hote) {
  try { return hote?.dataset?.apercuEntite ? JSON.parse(hote.dataset.apercuEntite) : null; }
  catch { return null; }
}

/** Les effets déjà dépensés d'une créature posée (Tenacité, Bouclier), lus
 *  sur la même étiquette DOM que sa Furie pour traverser survol, appui long
 *  et clic droit. Hors de la table, l'étiquette est absente : rien n'est grisé. */
function effetsEpuisesDepuisHote(hote) {
  return String(hote?.dataset?.effetsEpuises ?? '')
    .split(/\s+/)
    .filter((cle) => cle === 'tenacite' || cle === 'bouclier' || cle === 'activation');
}

/** Le mot du sur-titre de la fiche : l'écran qui l'a ouverte — la table du
 *  duel, le catalogue — ou le jeu lui-même pour les autres (deck, guide,
 *  récit), que le clic droit ouvre aussi. */
const SURFACE_FICHE = { partie: 'DUEL', catalogue: 'CATALOGUE' };

/** Un bonus signé : « +2 », ou « -2 » pour le malus du Sabre maudit. */
function signeBonus(valeur = 0) {
  return valeur >= 0 ? `+${valeur}` : `${valeur}`;
}

/** Bonus d'une arme, « +2/+0 » : celui de l'arme du prototype, ou l'effet
 *  « arme » d'une magie (le Sabre maudit). */
function bonusArmeTexte(arme) {
  const bonus = bonusArme(arme);
  if (!bonus) return '';
  return `${signeBonus(bonus.atk ?? 0)}/${signeBonus(bonus.def ?? 0)}`;
}

/** Bonus et mots-clés qu'une arme confère directement à son porteur.
 *  La ligne n'affiche jamais le nom de l'arme : elle rejoint le texte d'effet
 *  de la créature, en bleu, pour que son équipement se lise comme un effet. */
function effetsAccordesParArme(arme) {
  const bonus = bonusArme(arme);
  if (!bonus) return '';
  const donne = arme.donne ?? (arme.effet?.type === 'arme' ? arme.effet : {});
  const effets = [];
  if (donne.infiltration) effets.push('Infiltration (invisible aux attaques sauf Infiltration ou Clairvoyance ; frappe sans riposte sauf Clairvoyance)');
  if (donne.clairvoyance) effets.push('Clairvoyance (voit les infiltrés et protège des attaques directes volantes)');
  if (donne.volDeVie) effets.push('Vol de vie (son contrôleur gagne la moitié des dégâts infligés en points de vie, arrondie à l’entier supérieur)');
  if (donne.envol) effets.push('Envol');
  if (donne.bouclier) effets.push('Bouclier');
  if (donne.coupRapide) effets.push('Attaque ciblée');
  if (donne.esquive) effets.push('Esquive');
  if (donne.immunite) effets.push(`Immunité contre ${ELEMENT_LABELS[donne.immunite] ?? donne.immunite}`);
  if (donne.furie) effets.push(`Furie ${donne.furie}`);
  if (donne.bouclier) effets.push('Bouclier');
  return `Bonus d’équipement : ${bonusArmeTexte(arme)}${effets.length ? ` · ${effets.join(' · ')}` : ''}`;
}

function deckStats(deck) {
  return deck.cardIds.reduce((stats, id) => {
    const carte = cardById(id);
    if (!carte) return stats;
    if (carte.kind === 'terrain') stats.terrains += 1;
    else if (carte.kind === 'arme' || carteEstArme(carte)) stats.armes += 1;
    else if (carte.kind === 'magie') stats.magies += 1;
    else stats.creatures += 1;
    return stats;
  }, { terrains: 0, creatures: 0, magies: 0, armes: 0 });
}

function deckCardList(deck) {
  const counts = new Map();
  deck.cardIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1));
  return [...counts.entries()].map(([id, count]) => ({ carte: cardById(id), count })).filter((entry) => entry.carte);
}

/** Les trois familles de la fiche d'un deck : créatures, sorts, terrains.
 * Les héros comptent parmi les créatures — c'est déjà le découpage de
 * `deckStats`, donc la liste et les statistiques ne peuvent pas se contredire. */
function familleDeCarte(carte) {
  if (carte?.kind === 'terrain') return 'terrains';
  if (carteEstArme(carte)) return 'armes';
  if (carte?.kind === 'magie') return 'sorts';
  return 'creatures';
}

const RPG_DECK_FAMILLES = [
  { id: 'creatures', nom: 'Créatures', note: 'Les créatures et héros invoqués en jeu' },
  { id: 'sorts', nom: 'Sorts', note: 'Les magies, lancées depuis la main' },
  { id: 'armes', nom: 'Armes', note: 'Les armes, attachées à une créature alliée' },
  { id: 'terrains', nom: 'Terrains', note: 'Les sources de mana du deck' },
];

function targetMode(carte, lienActif = false) {
  // Un Lien peut exiger une cible que la fiche n'imprime pas : le Poids de la
  // Barbe Noire désigne en plus une créature adverse pour -3/-3. La table
  // s'allume alors sur la créature, pas sur la plaque du sorcier.
  if (lienActif && carte?.lien?.cible === 'creature' && carte?.lien?.debuff) return 'ennemi';
  // Une arrivée en jeu qui désigne sa cible : sa portée vient du moteur
  // (`arriveeCiblePortee`), la même règle que celle qui exige et valide la
  // désignation — l'exil du Susanoo choisit dans les deux camps, le duel du
  // Cavalier chez l'adversaire. La créature qui la porte est **déjà posée** :
  // c'est la table qui s'allume, pas la main (voir `finaliserPoseCreature`).
  const porteeArrivee = arriveeCiblePortee(carte);
  if (porteeArrivee) return porteeArrivee;
  // Une arme se joue sur une créature alliée : c'est elle qu'on désigne.
  if (carteEstArme(carte)) return 'allie';
  if (carte?.effet?.type === 'degats' && carte.effet.cible === 'creature') return 'ennemi';
  if (['debuff', 'empeche-blocage', 'blocage-force'].includes(carte?.effet?.type)) return 'ennemi';
  // Brise-lame ne désigne qu'une créature adverse : la table filtrera celles
  // qui portent réellement une arme (voir `canTarget`).
  if (carte?.effet?.type === 'destruction-arme') return 'ennemi';
  if (carte?.effet?.type === 'buff' && ['creature', 'creature-amie'].includes(carte.effet.cible)) return carte.effet.cible === 'creature' ? 'tous' : 'allie';
  if (carte?.effet?.type === 'destruction-cible') return 'tous';
  // Renvoi en main : le joueur choisit la créature qui repart dans une main.
  if (carte?.effet?.type === 'retour-main') return carte.effet.cible === 'toutes-autres' ? null : carte.effet.cible === 'creature-amie' ? 'allie' : 'ennemi';
  if (carte?.effet?.type === 'equiper-cimetiere') return 'allie';
  if (['bouclier', 'arme'].includes(carte?.effet?.type) && carte.effet.cible === 'creature-amie') return 'allie';
  // Le Défi du Jarl se joue en deux désignations : le champion allié d'abord
  // (l'étape adverse est dérivée dans `modeCible`, une fois le champion choisi).
  if (carte?.effet?.type === 'combat' && carte.effet?.sourceCible === 'creature-amie') return 'allie';
  return null;
}

/**
 * La portée de la désignation EN COURS, attentes du moteur comprises.
 *
 * `targetMode` lit la carte : une arme s'attache à un allié, un sort de dégâts
 * vise l'adversaire. Mais la carte n'est pas toujours ce qu'on est en train de
 * désigner : le **Grappin d'abordage**, une fois ACCROCHÉ, ouvre une attente de
 * prise en cale (`duel.arriveeEnAttente.abordage`) alors que le porteur est
 * déjà choisi. La carte source reste une arme — la relire comme un
 * attachement rallumait les alliés et redemandait « une créature alliée à
 * équiper » : le clic sur la créature adverse visée était refusé, la prise
 * impossible à résoudre. C'est l'attente qui donne la portée, pas la fiche.
 *
 * Le site de Bimini et le Défi du Jarl gardent la leur : leurs deux temps
 * (la case, puis la créature ; le champion, puis l'adversaire) restent décrits
 * ici, à côté de `targetMode`.
 */
export function porteeCibleEnCours({
  carte = null,
  attenteAbordage = false,
  attenteSiteBimini = false,
  cibleAllieeMagie = null,
  lienActif = false,
} = {}) {
  if (attenteSiteBimini) return 'allie';
  // Le Grappin accroché : la cale attend une proie ADVERSE. Seule une arme qui
  // MORD (`abordage` fixe ou dynamique) ouvre ce second temps ; les autres
  // gardent leur porteur allié même si une attente traîne encore.
  const armeQuiMord = carteEstArme(carte)
    && (Number.isFinite(carte?.abordage) || Boolean(carte?.abordageDynamique));
  if (attenteAbordage && armeQuiMord) return 'ennemi';
  if (carte?.effet?.type === 'combat' && carte?.effet?.sourceCible === 'creature-amie') {
    return cibleAllieeMagie ? 'ennemi' : 'allie';
  }
  return targetMode(carte, lienActif);
}

/** Les cartes de l'adversaire, de dos. Avec `etal`, elles sont posées dans sa
 * boutique : ni prix ni face, il est seul à les connaître. `boss` occupe la
 * dernière place, face visible. */
function FaceDownHand({ count, drawAnimations = [], etal = false, etalNiveau = null, boss = null }) {
  const visible = Math.min(count, 7);
  return (
    <div className={`rpg-hidden-hand${etal ? ' rpg-etal-adverse' : ''}`} style={etal ? { '--etal-places': Math.max(4, visible + (boss ? 1 : 0)) } : undefined}
      aria-label={`${etal ? 'Étal adverse' : 'Main adverse'} : ${count} carte${count > 1 ? 's' : ''}, faces cachées`}>
      {etal && <RpgEtalDecor niveau={etalNiveau} />}
      <div className="rpg-hidden-hand__cards" aria-hidden="true">
        {Array.from({ length: visible }, (_, index) => {
          const draw = drawAnimations.find((animation) => animation.handIndex === index)
            ?? (index === visible - 1 ? drawAnimations.find((animation) => animation.handIndex >= visible) : null);
          return (
            <span
              key={index}
              className={`rpg-hidden-hand__card${draw ? ' rpg-hand-card--drawing' : ''}`}
              style={{
                '--card-angle': `${(index - (visible - 1) / 2) * 4}deg`,
                '--card-rise': `${Math.abs(index - (visible - 1) / 2) * 3}px`,
                '--rpg-draw-delay': `${draw?.delay ?? 0}ms`,
              }}
              data-draw-token={draw?.token}
            />
          );
        })}
      </div>
      <span className="rpg-hidden-hand__count">{etal ? 'Étal adverse' : 'Main adverse'} · {count}</span>
      {boss}
    </div>
  );
}

function CardPile({ count, label, variant, cartes = [], topCard = null, drawing = false, drawToken = null, onHoverCard, onLeaveHoverCard, onClick }) {
  const cliquable = Boolean(onClick && count);
  return (
    <div
      className={`rpg-card-pile rpg-card-pile--${variant}${drawing ? ' is-drawing' : ''}${cliquable ? ' is-clickable' : ''}`}
      aria-label={`${label} : ${count} carte${count === 1 ? '' : 's'}`}
      data-draw-token={drawing ? drawToken : undefined}
      role={cliquable ? 'button' : undefined}
      tabIndex={cliquable ? 0 : undefined}
      onClick={cliquable ? onClick : undefined}
      onKeyDown={cliquable ? (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(event);
        }
      } : undefined}
    >
      {variant === 'graveyard' && <RpgBrumeCimetiere cartes={cartes} />}
      <RpgCardPileStack topCard={topCard} drawToken={drawToken} onHoverCard={onHoverCard} onLeaveHoverCard={onLeaveHoverCard} />
      <b>{count}</b>
      <small>{label}</small>
    </div>
  );
}

const CIMETIERE_TITRES = { VOTRE: 'Votre cimetière', 'votre camp': 'Votre cimetière', SORCIER: 'Cimetière adverse' };
const CIMETIERE_FILTRES = [
  ['toutes', 'Toutes', () => true],
  ['creature', 'Créatures', (carte) => ['creature', 'hero'].includes(carte.kind)],
  ['magie', 'Sorts', (carte) => carte.kind === 'magie' && !carteEstArme(carte)],
  ['arme', 'Armes', carteEstArme],
];

/** La crypte : la carte choisie se dresse devant le mausolée, les autres
 * attendent, ternies, dans la galerie. Mise en page dans `rpg-cimetiere.css`. */
export function CimetiereCarousel({ cartes, campLabel, onClose, onChoose = null }) {
  const cartesDisponibles = cartes.map((id, index) => ({ carte: cardById(id), index })).filter(({ carte }) => carte).reverse();
  const [filtre, setFiltre] = useState(onChoose ? 'arme' : 'toutes');
  const [selection, setSelection] = useState(null);
  const boutonFermerRef = useRef(null);
  useEffect(() => { boutonFermerRef.current?.focus({ preventScroll: true }); }, []);
  const vide = cartesDisponibles.length === 0;
  const accepte = CIMETIERE_FILTRES.find(([id]) => id === filtre)[2];
  const visibles = cartesDisponibles.filter(({ carte }) => accepte(carte));
  // Une carte retirée ou filtrée ne doit pas rester sélectionnée dans le détail.
  const selectionVisible = visibles.find(({ index }) => index === selection) ?? visibles[0];
  const choisie = selectionVisible?.carte;
  return (
    <div className="rpg-card-peek rpg-card-peek--catalogue rpg-graveyard-carousel" role="dialog" aria-modal="true" aria-label={`Cimetière de ${campLabel}`} onClick={onClose}>
      <div className="rpg-card-peek__backdrop" aria-hidden="true" />
      <section className={`rpg-graveyard-carousel__content${vide ? ' is-vide' : ''}`} onClick={(event) => event.stopPropagation()}>
        <header className="rpg-graveyard-carousel__heading">
          <h2>{CIMETIERE_TITRES[campLabel] ?? `Cimetière de ${campLabel}`}</h2>
          {!vide && <p>{onChoose ? 'Choisissez l’arme à équiper.' : 'Les dernières tombées d’abord'}</p>}
        </header>
        <button type="button" ref={boutonFermerRef} className="rpg-graveyard-carousel__close" onClick={onClose} aria-label="Fermer le cimetière"><span aria-hidden="true">×</span></button>
        {!vide && <div className="rpg-graveyard-carousel__filters" role="group" aria-label="Filtrer les cartes">
          {CIMETIERE_FILTRES.map(([id, label, garde]) => {
            const nombre = cartesDisponibles.filter(({ carte }) => garde(carte)).length;
            return <button type="button" key={id} data-filtre={id} data-vide={nombre === 0 ? 'true' : undefined} aria-pressed={filtre === id} onClick={() => { setFiltre(id); setSelection(null); }}>{label} <span>{nombre}</span></button>;
          })}
        </div>}
        {!vide && <div className="rpg-graveyard-carousel__cards" role="list" aria-label={`Cartes du cimetière de ${campLabel}`}>
          {visibles.map(({ carte, index }) => <div className="rpg-graveyard-carousel__item" role="listitem" data-card-id={carte.id} key={`${carte.id}-${index}`}>
            <button type="button" className="rpg-graveyard-carousel__card-button" aria-label={`Voir ${carte.name}`} aria-pressed={selectionVisible?.index === index} onClick={() => setSelection(index)}>
              <HoverCardPreview carte={carte} variante="graveyard" />
              <span className="rpg-graveyard-carousel__name">{carte.name}</span>
            </button>
          </div>)}
          {!visibles.length && <p className="rpg-graveyard-carousel__empty">Aucune carte dans cette catégorie.</p>}
        </div>}
        <aside className="rpg-graveyard-carousel__details" aria-live="polite">
          <span className="rpg-graveyard-carousel__crypte" aria-hidden="true"><i /></span>
          {choisie ? <>
            <div className="rpg-graveyard-carousel__stele" aria-hidden="true" key={selectionVisible.index}><HoverCardPreview carte={choisie} faceSeulement /></div>
            <div className="rpg-graveyard-carousel__fiche">
              <h2>{choisie.name}</h2>
              <p className="rpg-graveyard-carousel__type">{choisie.typeLine}</p>
              <div className="rpg-graveyard-carousel__rule">{choisie.text && choisie.text !== '—' ? <p><RpgCardRules carte={choisie} activationSeparee /></p> : !choisie.activation && <p>Aucun effet particulier.</p>}<RpgActivationDescription carte={choisie} /></div>
            </div>
            {onChoose && carteEstArme(choisie) && !equipementRetire(choisie.id) && <button type="button" className="rpg-btn rpg-graveyard-carousel__choose" onClick={() => onChoose(choisie.id)}>Choisir cette arme</button>}
          </> : <p className="rpg-graveyard-carousel__detail-empty">{vide ? 'Aucune carte n’est encore tombée.' : 'Sélectionnez une carte pour lire son effet.'}</p>}
        </aside>
      </section>
    </div>
  );
}

/** Face full art : couleur, coût, type et statistiques des créatures. */
const BLOCKER_DRAG_TYPE = 'application/x-bab-el-blocker';

/** L'aura de sonar : trois ondes concentriques partent du cœur de la face et
 *  s'élargissent au-delà du cadre en s'effaçant, sur un liseré qui reste
 *  allumé. `variante` ne change que la teinte — bleue pour la résonance,
 *  jaune pour les cartes qui impriment une aura (la forge des Samouraïs, les
 *  Ksour, le héros du sable), violette pour la Malédiction (La Barbe Noire),
 *  rouge pour Défenseur : même sonar et même cadence. Le calque est
 *  purement décoratif (`aria-hidden`) : l'effet est déjà annoncé par l'icône
 *  et par la description lue de la carte. Les ondes sont décalées d'un tiers
 *  de cycle pour qu'une nouvelle vague parte toujours avant que la précédente
 *  ne s'éteigne. */
const CLASSE_VARIANTE_ONDES = Object.freeze({
  aura: 'rpg-card__resonance--aura',
  malediction: 'rpg-card__resonance--malediction',
  garde: 'rpg-card__resonance--garde',
});

function AuraOndes({ variante = 'resonance', phase = 0 }) {
  const teinte = CLASSE_VARIANTE_ONDES[variante] ?? '';
  return (
    <span
      className={`rpg-card__resonance${teinte ? ` ${teinte}` : ''}`}
      style={{ '--rpg-resonance-phase': `${(-phase).toFixed(2)}s` }}
      aria-hidden="true"
    >
      {[1, 2, 3].map((onde) => (
        <i key={onde} className={`rpg-card__resonance-onde rpg-card__resonance-onde--${onde}`} />
      ))}
    </span>
  );
}

/** La vignette rouge de la Furie déclenchée : un voile écarlate qui serre
 *  les bords de la face et pulse doucement, comme un pouls de rage. Même
 *  calque sur la carte posée et dans sa preview — le changement de visuel
 *  se reconnaît des deux côtés. Purement décoratif (`aria-hidden`) : l'état
 *  est annoncé par l'icône Furie, la ligne « Furie déclenchée » de l'aperçu
 *  et les descriptions lues des cartes. */
function VignetteFurie() {
  return <span className="rpg-furie-vignette" aria-hidden="true" />;
}

/* ── Bouclier : l'égide qui veille, puis le choc du sort qu'elle bloque ────
   Tant qu'un bouclier est en place, la face est cerclée d'une égide glacée :
   un liseré lumineux, un reflet qui balaie l'illustration et un écu à peine
   dessiné en son cœur. Quand la parade bloque un sort (ou que le bouclier de
   lumière encaisse un coup), un second calque rejoue le choc — flash,
   anneaux, écu qui se tend puis se fissure, éclats qui s'arrachent — même si
   le bouclier vient de tomber à zéro : c'est
   précisément ce moment-là qu'il faut voir. Tout est décoratif
   (`aria-hidden`) : la valeur du bouclier vit dans son icône et dans la
   description lue de la carte. */
const DUREE_IMPACT_BOUCLIER = 850;
const ECLATS_BOUCLIER = Object.freeze([
  { dx: -52, dy: -42, r: -42, d: 30 },
  { dx: 48, dy: -56, r: 36, d: 70 },
  { dx: -62, dy: 18, r: 58, d: 105 },
  { dx: 60, dy: 28, r: -64, d: 45 },
  { dx: -30, dy: 58, r: 24, d: 125 },
  { dx: 34, dy: 62, r: -28, d: 90 },
]);

// Chaque fragment part d'un endroit différent de l'écu, puis s'écarte comme
// un morceau de verre. Coordonnées relatives à la carte, adaptées au mobile.
const FRAGMENTS_VERRE_BOUCLIER = Object.freeze([
  { x: 38, y: 29, dx: -85, dy: -85, r: -110, d: 0, forme: 0 },
  { x: 49, y: 27, dx: -20, dy: -105, r: 95, d: 18, forme: 1 },
  { x: 61, y: 31, dx: 88, dy: -80, r: 125, d: 38, forme: 2 },
  { x: 34, y: 41, dx: -110, dy: -25, r: 145, d: 23, forme: 2 },
  { x: 44, y: 39, dx: -52, dy: -48, r: -105, d: 5, forme: 1 },
  { x: 55, y: 41, dx: 65, dy: -45, r: 125, d: 16, forme: 0 },
  { x: 66, y: 44, dx: 115, dy: -10, r: -155, d: 33, forme: 1 },
  { x: 37, y: 53, dx: -105, dy: 48, r: -155, d: 35, forme: 0 },
  { x: 48, y: 51, dx: -38, dy: 60, r: 110, d: 12, forme: 2 },
  { x: 59, y: 53, dx: 70, dy: 60, r: -120, d: 28, forme: 1 },
  { x: 43, y: 64, dx: -60, dy: 102, r: 140, d: 42, forme: 2 },
  { x: 55, y: 64, dx: 45, dy: 105, r: -130, d: 25, forme: 0 },
]);

/** L'écu dessiné au cœur de l'égide — le même tracé veille et encaisse. */
const COULEURS_BOUCLIER = Object.freeze({
  braise: '#ef6b42', neige: '#a8e9ff', eau: '#428eea',
  sable: '#e5bc67', tenebres: '#a76ce7',
});

function EcuBouclier({ fissure = false, couleurs = [] }) {
  const idDegrade = useId().replace(/:/g, '');
  const premiere = COULEURS_BOUCLIER[couleurs[0]];
  const seconde = COULEURS_BOUCLIER[couleurs[1]] ?? premiere;
  return (
    <svg className="rpg-bouclier__ecu" viewBox="0 0 48 56" focusable="false" aria-hidden="true">
      {premiere && <defs><linearGradient id={idDegrade} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="50%" stopColor={premiere} /><stop offset="50%" stopColor={seconde} />
      </linearGradient></defs>}
      <path className="rpg-bouclier__ecu-corps" style={premiere ? { fill: `url(#${idDegrade})`, fillOpacity: .12, stroke: `url(#${idDegrade})` } : undefined} d="M24 3 42 9v16c0 12-7.5 21.5-18 28C13.5 46.5 6 37 6 25V9Z" />
      <path className="rpg-bouclier__ecu-ligne" style={premiere ? { stroke: `url(#${idDegrade})` } : undefined} d="M24 9l12 4v12c0 8.5-5 15.5-12 21-7-5.5-12-12.5-12-21V13Z" />
      <path className="rpg-bouclier__ecu-rune" d="M24 16v18M16 25h16" />
      {fissure && (
        <>
          <path className="rpg-bouclier__ecu-fissure" d="M25 7l-4 10 6 5-5 9 4 7-3 10" />
          <path className="rpg-bouclier__ecu-fissure" d="M21 17l-8 5M27 22l8 4M22 31l-7 7" />
        </>
      )}
    </svg>
  );
}

/** Le bouclier en place : il se forme en entrant, puis veille en pulsant. */
function EgideBouclier({ montant = 0, lumiere = false, couleurs = [] }) {
  return (
    <span
      className={`rpg-bouclier-egide${lumiere ? ' rpg-bouclier-egide--lumiere' : ''}${couleurs.length ? ' rpg-bouclier-egide--colore' : ''}`}
      style={couleurs.length ? { '--bouclier-couleur-a': COULEURS_BOUCLIER[couleurs[0]], '--bouclier-couleur-b': COULEURS_BOUCLIER[couleurs[1]] ?? COULEURS_BOUCLIER[couleurs[0]] } : undefined}
      data-bouclier={lumiere ? 'lumiere' : montant}
      aria-hidden="true"
    >
      <span className="rpg-bouclier-egide__reflet" />
      <EcuBouclier couleurs={couleurs} />
    </span>
  );
}

/** Le choc d'un bouclier qui vient de bloquer un sort : il survit à sa chute
 *  le temps de l'animation, porté par l'état éphémère de la page. */
function ImpactBouclier({ montant = 0, restant = 0, lumiere = false, couleurs = [] }) {
  const brise = lumiere || restant <= 0;
  return (
    <span
      className={`rpg-bouclier-impact${lumiere ? ' rpg-bouclier-impact--lumiere' : ''}${brise ? ' is-brise' : ''}`}
      data-bouclier-absorbe={montant || undefined}
      data-bouclier-restant={restant}
      data-bouclier-lumiere={lumiere ? 'true' : undefined}
      aria-hidden="true"
    >
      <span className="rpg-bouclier-impact__flash" />
      <span className="rpg-bouclier-impact__anneau rpg-bouclier-impact__anneau--a" />
      <span className="rpg-bouclier-impact__anneau rpg-bouclier-impact__anneau--b" />
      <EcuBouclier fissure={brise} couleurs={couleurs} />
      {brise && (
        <span className="rpg-bouclier-verre" data-bouclier-verre="brise">
          <svg className="rpg-bouclier-verre__fissures" viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
            <path d="M50 58 35 21M50 58 57 18M50 58 76 32M50 58 84 59M50 58 71 94M50 58 51 110M50 58 27 100M50 58 15 69M50 58 20 35 M35 21 27 15M76 32 83 23M71 94 81 103M27 100 20 111" />
          </svg>
          {FRAGMENTS_VERRE_BOUCLIER.map((fragment, index) => (
            <i
              key={index}
              className={`rpg-bouclier-verre__fragment rpg-bouclier-verre__fragment--${fragment.forme}`}
              style={{
                '--x': `${fragment.x}%`, '--y': `${fragment.y}%`,
                '--dx': `${fragment.dx * 3}%`, '--dy': `${fragment.dy * 3}%`,
                '--rotation': `${fragment.r}deg`, '--delai': `${fragment.d}ms`,
              }}
            />
          ))}
        </span>
      )}
      {ECLATS_BOUCLIER.map((eclat) => (
        <i
          key={`${eclat.dx}-${eclat.dy}`}
          className="rpg-bouclier-impact__eclat"
          style={{
            '--dx': `${eclat.dx}px`,
            '--dy': `${eclat.dy}px`,
            '--r': `${eclat.r}deg`,
            '--d': `${eclat.d}ms`,
          }}
        />
      ))}
    </span>
  );
}

/** L'empreinte stable d'une entité : même identifiant, même phase — jamais un
 *  tirage au rendu. Elle désynchronise les auras et les vols des voisines. */
function empreinteEntite(entite) {
  const cle = String(entite?.id ?? '');
  let empreinte = 0;
  for (let index = 0; index < cle.length; index += 1) {
    empreinte = (empreinte * 31 + cle.charCodeAt(index)) % 9973;
  }
  return empreinte;
}

/** Le décalage d'une aura de sonar, dans son cycle de 3,6 s : deux créatures
 *  auréolées ne battent jamais exactement à l'unisson. */
function phaseAura(entite) {
  return (empreinteEntite(entite) % 360) / 100;
}

/* ── Vol : la créature avec Envol lévite au-dessus de la table ───────────────
   La lévitation est une animation CSS (`rpg-envol-levite`, voir
   `rpg-battle.css`) sur les trois propriétés de transformation indépendantes
   de `transform` : `translate`, `rotate`, `scale`. Elle n'est PAS jouée par
   Web Animations : une animation d'API passe devant TOUTES les animations CSS
   du même élément — elle masquait l'arrivée en jeu (`fx-enter`), le bond
   d'attaque (`fx-lunge`) et le choc de blocage (`fx-block`), qui animent
   justement `translate` et `scale`. En CSS, ces cinématiques sont déclarées
   plus bas dans la feuille : elles remplacent la lévitation le temps de leur
   geste, puis celle-ci reprend — de son point de départ, qui est aussi sa
   position de repos, donc sans saut.

   Chaque créature reçoit sa propre durée (4,8 → 5,5 s, tirée de
   l'identifiant de l'entité) : deux voisines ne montent jamais à l'unisson,
   et elles se décalent d'elles-mêmes au fil du temps. */

/** La phase d'une créature avec Envol (0 → 1), tirée de son identifiant. */
const phaseVol = (entite) => (empreinteEntite(entite) % 1000) / 1000;

/** La durée de la lévitation d'une créature, en secondes : jamais la même
 *  d'une carte à l'autre, pour qu'aucune rangée ne batte à l'unisson. */
const dureeVol = (entite) => (4.8 + phaseVol(entite) * 0.7).toFixed(2);

/** La durée du souffle qui traverse la face, en secondes — la feuille la répète
 *  dans son `animation` : les deux valeurs vont ensemble. */
const SOUFFLE_ENVOL_DUREE = 5.4;

/* ── Soins : l'éclat d'un gain de vie ─────────────────────────────────────── */
// Motes de lumière fixes (position, départ, taille, dérive) : le même éclat à
// chaque soin, sans hasard au rendu. Trois sont de petites croix — le signe du
// soin —, les autres des perles de lumière.
const MOTES_SOIN = [
  { x: 14, d: 0, t: 7, dx: -5, croix: true },
  { x: 27, d: 170, t: 4, dx: 4 },
  { x: 40, d: 80, t: 5, dx: -3 },
  { x: 53, d: 250, t: 8, dx: 5, croix: true },
  { x: 66, d: 120, t: 4, dx: -4 },
  { x: 78, d: 310, t: 5, dx: 3 },
  { x: 89, d: 40, t: 7, dx: -2, croix: true },
];

/**
 * L'éclat d'un soin, posé par-dessus une plaque de sorcier ou une créature :
 * halo vert, voile de lumière qui remonte, motes qui s'élèvent et, sur une
 * créature, le « +N » regagné. Purement décoratif (`aria-hidden`) : la phrase
 * lue aux lecteurs d'écran vit dans la zone d'état de la table. L'appelant
 * passe `key={soin.token}` : chaque nouveau soin rejoue l'éclat depuis le début.
 */
/** Variante d'un soin : `a`/`b` alternent d'un soin à l'autre, pour que le
 *  battement du chiffre (une animation CSS) reparte même sur une cible déjà
 *  en train de briller — le même principe que la secousse de l'écran. */
const varianteSoin = (soin) => (soin.token % 2 ? 'a' : 'b');
/** Les classes d'une plaque de sorcier qui regagne des PV. */
const classeSoinPlaque = (soin) => (soin ? ` is-healing is-healing--${varianteSoin(soin)}` : '');

function EclatSoin({ montant = null, surCarte = false }) {
  return (
    <span className={`rpg-soin ${surCarte ? 'rpg-soin--carte' : 'rpg-soin--plaque'}`} aria-hidden="true">
      <span className="rpg-soin__halo" />
      <span className="rpg-soin__voile" />
      {MOTES_SOIN.map((mote) => (
        <span
          key={mote.x}
          className={`rpg-soin__mote${mote.croix ? ' rpg-soin__mote--croix' : ''}`}
          style={{ '--x': `${mote.x}%`, '--d': `${mote.d}ms`, '--t': `${mote.t}px`, '--dx': `${mote.dx}px` }}
        />
      ))}
      {montant != null && <span className="rpg-soin__montant">+{montant}</span>}
    </span>
  );
}

/**
 * Le tourbillon d'une créature emportée : eau bleue pour un renvoi en main,
 * trou noir pour un exil (`TrouNoirExil`).
 *
 * Une magie ou un effet renvoie une créature dans la main de son propriétaire :
 * la carte quitte la table, mais pas sans adieu. À sa place s'enroule une
 * spirale d'eau qui monte et se dissout, deux ondes s'élargissent autour d'elle
 * et quelques gouttes s'arrachent au courant. Le calque est décoratif, posé sur
 * l'emplacement qu'occupait la carte (mesuré avant l'action) et il en garde
 * l'inclinaison de combat. Il s'efface de lui-même à la dernière image ; la
 * minuterie du parent n'est qu'un filet.
 */
// La roue de feu dure juste assez pour que la conséquence attende : une carte
// brûlée à mort ne s'en va qu'après elle.
const DUREE_ROUE_FEU = 900;

// La foudre du marteau : l'impact, puis les arcs qui s'éteignent.
const DUREE_ECLAIR_MARTEAU = 950;

// La tempête de sable : la lame descend sur la carte, les grains retombent au sol.
const DUREE_TEMPETE_SABLE = 900;

// La tempête de zone : le mur de poussière traverse toute une moitié de table,
// du bord haut au bord bas — plus long qu'une lame de carte.
const DUREE_TEMPETE_SABLE_ZONE = 1100;

// La balance des Heures (Ténèbres) : le fléau s'incline, les grains traversent.
const DUREE_BALANCE_TENEBRES = 1100;

// Le fil de sable du Tribut : le trait se tend de la créature à la plaque qui
// paye, trois grains d'or remontent le fil vers la créature bénéficiaire.
const DUREE_TRIBUT_FIL = 550;

// La ligne de charge : avant le bond, un trait de sable se trace de l'attaquant
// à sa cible (220 ms de tracé), tient un instant puis s'efface.
const DUREE_LIGNE_CHARGE = 420;

// Le retournement du bouton « Fin du tour » au nouveau tour du joueur.
const DUREE_FLIP_TOUR = 480;

// La marée de mana : les orbes se rallument en cascade à la recharge du tour.
// Dix orbes × 40 ms de décalage, plus la durée d'une orbe.
const DUREE_MAREE_MANA = 800;

// Les grains qui s'arrachent à la lame de sable, chacun dans sa direction et
// avec son propre retard — même grammaire que les gouttes du tourbillon d'eau.
const GRAINS_TEMPETE = Object.freeze([
  { dx: -52, dy: 30, d: 120 },
  { dx: -30, dy: 58, d: 40 },
  { dx: 8, dy: 66, d: 200 },
  { dx: 38, dy: 50, d: 90 },
  { dx: 54, dy: 22, d: 260 },
  { dx: -12, dy: 44, d: 160 },
]);

// Les grains de la tempête de zone : semés d'un bord à l'autre du côté balayé,
// pas seulement sur les cartes. `x` est un pourcentage de la largeur du
// plateau, `d` le retard du grain, `dy` sa chute — figés une fois pour toutes,
// pour qu'aucun hasard moteur ne se glisse dans un effet purement visuel.
const GRAINS_TEMPETE_ZONE = Object.freeze([
  { x: 3, d: 40, dx: -14, dy: 260, t: 5 },
  { x: 8, d: 190, dx: 10, dy: 340, t: 4 },
  { x: 14, d: 90, dx: -8, dy: 300, t: 6 },
  { x: 19, d: 280, dx: 16, dy: 220, t: 3 },
  { x: 25, d: 20, dx: -18, dy: 380, t: 5 },
  { x: 31, d: 150, dx: 12, dy: 280, t: 4 },
  { x: 36, d: 330, dx: -10, dy: 240, t: 6 },
  { x: 42, d: 70, dx: 20, dy: 360, t: 3 },
  { x: 47, d: 220, dx: -16, dy: 300, t: 5 },
  { x: 53, d: 10, dx: 8, dy: 400, t: 4 },
  { x: 58, d: 260, dx: -12, dy: 250, t: 6 },
  { x: 63, d: 110, dx: 18, dy: 330, t: 3 },
  { x: 68, d: 350, dx: -20, dy: 290, t: 5 },
  { x: 74, d: 60, dx: 14, dy: 370, t: 4 },
  { x: 79, d: 240, dx: -8, dy: 230, t: 6 },
  { x: 84, d: 130, dx: 18, dy: 320, t: 3 },
  { x: 89, d: 310, dx: -14, dy: 280, t: 5 },
  { x: 94, d: 30, dx: 10, dy: 390, t: 4 },
  { x: 97, d: 200, dx: -6, dy: 260, t: 6 },
]);

// Les grains d'or qui traversent la balance, de la coupelle basse (le camp qui
// perd des PV) vers la haute. Le sens de `dx` est inversé par la feuille selon
// que c'est le joueur ou le sorcier qui reçoit la vie.
const GRAINS_BALANCE = Object.freeze([
  { dx: 78, dy: 6, d: 240 },
  { dx: 64, dy: -8, d: 340 },
  { dx: 84, dy: 14, d: 430 },
  { dx: 58, dy: 0, d: 520 },
  { dx: 72, dy: -14, d: 610 },
]);


/**
 * La tempête de sable d'un sort Sable (Tempête de sable, etc.).
 *
 * La Braise a sa roue de feu, l'Eau son tourbillon, la Neige son gel : le Sable
 * manquait de signature. Quand une bénédiction ou un sort de l'élément frappe
 * une créature, une lame de poussière **descend** sur sa carte, les bords
 * s'érodent et quelques grains retombent **au sol** — la ressource-sable qui
 * s'accumule, la métaphore fondatrice du jeu. Le calque reprend la place et
 * l'inclinaison de la créature touchée (mesurées avant l'action), ne capte
 * aucun geste et rend la table à sa dernière image ; la minuterie du parent
 * n'est qu'un filet.
 */
export function TempeteSable({ effet, onTermine = null }) {
  return (
    <div
      className="rpg-tempete-sable"
      data-rpg-sable-id={effet.entityId}
      data-rpg-sable-fx="sable"
      aria-hidden="true"
      style={{
        left: `${effet.left}px`,
        top: `${effet.top}px`,
        width: `${effet.width}px`,
        height: `${effet.height}px`,
        '--rpg-fx-rotation': `${effet.angle ?? 0}rad`,
      }}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget || event.pseudoElement) return;
        onTermine?.(effet.effectId);
      }}
    >
      <i className="rpg-tempete-sable__voile" />
      <i className="rpg-tempete-sable__lame" />
      <i className="rpg-tempete-sable__erosion" />
      {GRAINS_TEMPETE.map((grain) => (
        <i
          key={grain.d}
          className="rpg-tempete-sable__grain"
          style={{ '--dx': `${grain.dx}px`, '--dy': `${grain.dy}px`, '--d': `${grain.d}ms` }}
        />
      ))}
    </div>
  );
}

/**
 * La tempête de sable d'un **sort de zone** : tout un côté du plateau.
 *
 * Une Tempête de sable ne frappe pas une carte, elle couche le ciel sur un
 * camp : les créatures tombent ensemble, et la poussière ne s'arrête pas aux
 * cartes. Le calque couvre donc la moitié de table que le sort balaie — du
 * bord du plateau à la frontière du territoire (`--rpg-frontiere`) — et un mur
 * de poussière y descend **verticalement**, du haut vers le bas, précédé de son
 * front, avec des grains semés sur toute la largeur. Il ne capte aucun geste,
 * n'anime que translation et opacité, et rend la table à sa dernière image ;
 * la minuterie du parent n'est qu'un filet.
 */
export function TempeteSableZone({ effet, onTermine = null }) {
  const camp = effet.camp === 'joueur' ? 'joueur' : 'sorcier';
  return (
    <div
      className={`rpg-tempete-sable-zone rpg-tempete-sable-zone--${camp}`}
      data-rpg-sable-zone={camp}
      data-rpg-sable-zone-fx="sable"
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget || event.pseudoElement) return;
        onTermine?.(effet.effectId);
      }}
    >
      <i className="rpg-tempete-sable-zone__voile" />
      <i className="rpg-tempete-sable-zone__lame">
        <i className="rpg-tempete-sable-zone__front" />
      </i>
      {GRAINS_TEMPETE_ZONE.map((grain) => (
        <i
          key={grain.x}
          className="rpg-tempete-sable-zone__grain"
          style={{
            '--x': `${grain.x}%`,
            '--dx': `${grain.dx}px`,
            '--dy': `${grain.dy}px`,
            '--d': `${grain.d}ms`,
            '--taille': `${grain.t}px`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * La balance des Heures d'un transfert de vie Ténèbres (Tribut, sorts « pesée »).
 *
 * Le set Balance des Heures déplace la vie d'un camp à l'autre sans jamais
 * parler de dégâts. Au centre de la table, un fléau s'incline du côté qui perd
 * des PV, ses deux coupelles marquent le poids, et des grains d'or filent de la
 * coupelle basse vers la haute. Le calque est décoratif, centré sur le plateau
 * (il ne dépend d'aucune position de carte), et s'efface de lui-même.
 */
export function BalanceTenebres({ effet, onTermine = null }) {
  const gagneJoueur = effet.coteSource === 'joueur';
  const sens = gagneJoueur ? 'gagne-joueur' : 'gagne-sorcier';
  return (
    <div
      className={`rpg-balance-tenebres rpg-balance-tenebres--${sens}`}
      data-rpg-balance-fx="tenebres"
      data-rpg-balance-sens={sens}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget || event.pseudoElement) return;
        onTermine?.(effet.effectId);
      }}
    >
      <i className="rpg-balance-tenebres__halo" />
      <i className="rpg-balance-tenebres__glyphe rpg-balance-tenebres__glyphe--sorcier" />
      <i className="rpg-balance-tenebres__glyphe rpg-balance-tenebres__glyphe--joueur" />
      <div className="rpg-balance-tenebres__balance">
        <i className="rpg-balance-tenebres__pilier" />
        <div className="rpg-balance-tenebres__fleau">
          <span className="rpg-balance-tenebres__plateau rpg-balance-tenebres__plateau--sorcier">
            <i className="rpg-balance-tenebres__coupelle" />
          </span>
          <span className="rpg-balance-tenebres__plateau rpg-balance-tenebres__plateau--joueur">
            <i className="rpg-balance-tenebres__coupelle" />
          </span>
        </div>
      </div>
      {GRAINS_BALANCE.map((grain) => (
        <i
          key={grain.d}
          className="rpg-balance-tenebres__grain"
          style={{ '--dx': `${grain.dx}px`, '--dy': `${grain.dy}px`, '--d': `${grain.d}ms` }}
        />
      ))}
    </div>
  );
}

const GRAINS_TRIBUT_FIL = Object.freeze([0, 1, 2]);

// Douze particules de disparition, aux positions déterministes : leur forme
// et leur trajectoire suivent les éléments de la carte. `gx`/`gy` (%) les
// répartissent sur la carte, `dx`/`dy` (px) définissent leur éventail.
const GRAINS_DELITEMENT = Object.freeze([
  { gx: 12, gy: 34, dx: -24, dy: 96, d: 30 },
  { gx: 26, gy: 52, dx: -14, dy: 78, d: 60 },
  { gx: 40, gy: 28, dx: -6, dy: 104, d: 20 },
  { gx: 55, gy: 46, dx: 8, dy: 84, d: 75 },
  { gx: 70, gy: 32, dx: 16, dy: 98, d: 40 },
  { gx: 86, gy: 54, dx: 26, dy: 72, d: 95 },
  { gx: 18, gy: 70, dx: -18, dy: 64, d: 50 },
  { gx: 34, gy: 82, dx: -8, dy: 58, d: 110 },
  { gx: 48, gy: 66, dx: 4, dy: 74, d: 35 },
  { gx: 63, gy: 78, dx: 12, dy: 62, d: 85 },
  { gx: 78, gy: 68, dx: 20, dy: 68, d: 65 },
  { gx: 90, gy: 84, dx: 28, dy: 56, d: 125 },
]);

/**
 * Le fil de sable d'un Tribut au contact.
 *
 * Quand une créature qui porte le mot-clé touche le sorcier adverse, un fil
 * d'or relie son emplacement à la plaque qui paye, et trois grains remontent
 * le fil du payeur vers la créature — la vie voyage et arrive chez le
 * bénéficiaire. La géométrie est figée à la capture (coords relatives à la
 * table, longueur et angle) : le composant n'écrit jamais dans l'état du duel
 * et ne recalcule aucune mise en page. Sa disparition est pilotée par la
 * minuterie de la page, comme les autres effets ponctuels ; le mouvement
 * réduit ne le crée pas du tout côté React, et la feuille le fige en filet.
 */
export function TributFil({ effet }) {
  return (
    <div
      className={`rpg-tribut-fil rpg-tribut-fil--${effet.cote}`}
      data-rpg-tribut-fx=""
      data-rpg-tribut-cote={effet.cote}
      role="status"
      aria-label={`Tribut : ${effet.montant} point de vie transféré par ${effet.nom ?? 'la créature'}.`}
      style={{
        left: `${effet.x1}px`,
        top: `${effet.y1}px`,
        width: `${effet.longueur}px`,
        '--fil-longueur': `${effet.longueur}px`,
        transform: `rotate(${effet.angle}deg)`,
      }}
    >
      <span className="rpg-tribut-fil__trait" aria-hidden="true" />
      {GRAINS_TRIBUT_FIL.map((grain) => (
        <i
          key={grain}
          className="rpg-tribut-fil__grain"
          style={{ '--d': `${grain * 60}ms` }}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/**
 * La ligne de charge d'une attaque.
 *
 * Juste avant le bond, un trait de sable se trace de l'attaquant vers sa cible
 * (une créature uniquement, jamais un avatar) : on lit QUI frappe QUI avant
 * l'impact, pas pendant. Comme le fil du Tribut, le conteneur ne porte qu'une
 * géométrie figée une fois pour toutes (point de départ, longueur, angle
 * relatifs à la table) ; le tracé s'anime en `scaleX` et la pointe en
 * transform/opacité — aucune propriété de mise en page. Le calque est
 * décoratif : le journal et les autres retours annoncent déjà l'attaque.
 */
export function LigneCharge({ effet }) {
  // Ne jamais rendre de flèche vers un avatar, même pour un effet déjà en file.
  if (effet.cibleType !== 'creature') return null;
  return (
    <div
      className={`rpg-ligne-charge rpg-ligne-charge--${effet.cote} rpg-ligne-charge--${effet.cibleType}`}
      data-rpg-charge-fx=""
      data-rpg-charge-cote={effet.cote}
      data-rpg-charge-cible={effet.cibleType}
      aria-hidden="true"
      style={{
        left: `${effet.x1}px`,
        top: `${effet.y1}px`,
        width: `${effet.longueur}px`,
        '--charge-longueur': `${effet.longueur}px`,
        transform: `rotate(${effet.angle}deg)`,
      }}
    >
      <span className="rpg-ligne-charge__trait" />
      <i className="rpg-ligne-charge__pointe" />
    </div>
  );
}

/**
 * Cercle magique d'un sacrifice : une créature rendue au sable.
 *
 * Chaque victime d’une invocation porte un cercle de runes dorées :
 * halo qui pulse, anneaux qui tournent en sens contraires, glyphes qui
 * apparaissent et étincelles qui montent. Le calque reprend la place et
 * l'inclinaison de la créature sacrifiée, ne capte aucun geste et ne
 * recalcule aucune mise en page. Il vit le temps de la déchirure
 * (piloté par le timer de `sacrificeFx`) puis s'efface avant que la
 * nouvelle créature ne soit posée.
 */
export function CercleMagique({ effet, onTermine = null }) {
  return (
    <div
      className="rpg-cercle-magique"
      data-rpg-sacrifice-id={effet.entityId}
      aria-hidden="true"
      style={{
        left: effet.relativementAuSlot ? 0 : `${effet.left}px`,
        top: effet.relativementAuSlot ? 0 : `${effet.top}px`,
        width: effet.relativementAuSlot ? '100%' : `${effet.width}px`,
        height: effet.relativementAuSlot ? '100%' : `${effet.height}px`,
        '--rpg-fx-rotation': `${effet.angle ?? 0}rad`,
        '--rpg-sacrifice-duree': `${SACRIFICE_ANIMATION.cercle}ms`,
      }}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget || event.pseudoElement) return;
        onTermine?.(effet.effectId);
      }}
    >
      <span className="rpg-cercle-magique__soleil" />
      <svg className="rpg-invocation-sceau" viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <g className="rpg-invocation-sceau__orbite rpg-invocation-sceau__orbite--externe">
          <circle cx="100" cy="100" r="94" />
          <circle cx="100" cy="100" r="85" />
          {Array.from({ length: 24 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 15} 100 100)`}>
              <path d={i % 3 === 0 ? 'M100 6 L100 15 M96 10 L100 6 L104 10 L100 14 Z' : 'M100 8 L100 13'} />
            </g>
          ))}
        </g>
        <g className="rpg-invocation-sceau__orbite rpg-invocation-sceau__orbite--interne">
          <circle cx="100" cy="100" r="71" />
          <polygon points="100,29 161.5,135.5 38.5,135.5" />
          <polygon points="100,171 38.5,64.5 161.5,64.5" />
          <polygon points="100,51 142.4,75.5 142.4,124.5 100,149 57.6,124.5 57.6,75.5" />
        </g>
        <g className="rpg-invocation-sceau__coeur">
          <circle cx="100" cy="100" r="27" />
          <polygon points="100,78 122,100 100,122 78,100" />
          <path d="M100 88 V112 M88 100 H112" />
        </g>
      </svg>
    </div>
  );
}

/**
 * La roue de feu d'une créature brûlée par la Braise.
 *
 * Une magie, une sorcellerie ou l'effet d'une créature de Braise vient de
 * mordre : autour de la carte s'allument deux cercles de flammes qui tournent
 * en sens contraires, et quelques braises montent. Comme le tourbillon d'eau,
 * le calque se pose sur l'emplacement mesuré avant l'action — mais la roue
 * joue **avant** la conséquence : une créature qui meurt de ce coup ne s'en va
 * qu'une fois la roue refermée, et sa carte reste visible dans le feu jusque-là.
 * Rien n'est intercepté, rien ne bouge dans la mise en page.
 */
/**
 * Les langues de la roue : leur place autour de la face (unités de la carte,
 * x de 0 à 100 de gauche à droite, y de 0 en haut à 100 en bas), leur taille
 * et leur retard de battement. Le feu monte : les langues du bas sont les plus
 * hautes, celles des flancs lèchent les bords, celles du haut dépassent le
 * cadre. Les retards sont premiers entre eux, pour que deux langues voisines
 * ne battent jamais ensemble.
 */
const LANGUES_ROUE_FEU = Object.freeze([
  // Le bas : le foyer, les flammes les plus hautes.
  { x: 8, y: 101, s: 1.05, d: 40, r: -7 },
  { x: 22, y: 102, s: 1.32, d: 0, r: 4 },
  { x: 37, y: 101, s: 1.15, d: 110, r: -3 },
  { x: 50, y: 103, s: 1.5, d: 60, r: 2 },
  { x: 63, y: 101, s: 1.18, d: 20, r: 6 },
  { x: 77, y: 102, s: 1.36, d: 150, r: -5 },
  { x: 91, y: 101, s: 1.02, d: 90, r: 3 },
  // Les flancs : elles montent le long du cadre, penchées vers l'intérieur.
  { x: 1, y: 88, s: 0.92, d: 70, r: 12 },
  { x: 0, y: 68, s: 1.02, d: 170, r: 9 },
  { x: 1, y: 48, s: 0.84, d: 30, r: 14 },
  { x: 99, y: 88, s: 0.92, d: 120, r: -12 },
  { x: 100, y: 68, s: 1.02, d: 10, r: -9 },
  { x: 99, y: 48, s: 0.84, d: 160, r: -14 },
  // Le haut : de petites langues qui lèchent le cadre.
  { x: 14, y: 3, s: 0.68, d: 50, r: -8 },
  { x: 34, y: 1, s: 0.78, d: 130, r: 5 },
  { x: 50, y: 0, s: 0.88, d: 20, r: -2 },
  { x: 66, y: 1, s: 0.76, d: 100, r: 7 },
  { x: 86, y: 3, s: 0.66, d: 170, r: -6 },
]);

/**
 * Le tracé d'une langue : une base large, une taille qui s'amincit, une pointe
 * qui se recourbe et une encoche sur le flanc — deux langues qui se touchent,
 * comme une flamme qui se dédouble. C'est ce tracé qui donne au feu son dessin
 * net : le dégradé conique de l'ancienne roue ne montrait aucune flamme.
 */
const CHEMIN_LANGUE = 'M0 0C-4.6-1.4-7.2-5.4-6.6-9.8C-6.1-13.4-3.4-15.2-2.6-19.2C-1.4-17-0.2-16.4.6-14.4C2.4-17.4 3.2-20.4 2.4-23.4C5.6-19.4 7-14.2 6-9C5.2-4 3-.8 0 0Z';

/** Les trois couches d'une langue : la braise rouge qui éclaire, la flamme
 *  orange qui se voit, le cœur blanc qui brûle. Chacune bat à sa cadence. */
const COUCHES_FLAMME = Object.freeze([
  { nom: 'externe', dur: 620, retard: 0 },
  { nom: 'moyenne', dur: 480, retard: 45 },
  { nom: 'coeur', dur: 360, retard: 95 },
]);

const BRAISES_ROUE_FEU = Object.freeze([
  { dx: -44, dy: -70, d: 0, t: 1 },
  { dx: 26, dy: -96, d: 60, t: 0.7 },
  { dx: -12, dy: -118, d: 140, t: 1.15 },
  { dx: 47, dy: -140, d: 210, t: 0.85 },
  { dx: 3, dy: -164, d: 280, t: 1.25 },
  { dx: -34, dy: -146, d: 330, t: 0.6 },
  { dx: 62, dy: -104, d: 90, t: 0.75 },
  { dx: -60, dy: -104, d: 190, t: 0.9 },
  { dx: 16, dy: -186, d: 360, t: 0.65 },
]);

/**
 * La translation animée d’une carte, telle que son style calculé la donne :
 * `translate: 0 24px` quand elle entre en jeu (`fx-enter`), `0 -14px` quand
 * elle lévite (Envol). La boîte rendue par `getBoundingClientRect` l’inclut ;
 * l’adresse de la carte, elle, ne bouge pas — c’est cette adresse que la
 * chaîne doit viser.
 */
function translationsDeCarte(valeur) {
  if (!valeur || valeur === 'none') return { x: 0, y: 0 };
  const parts = String(valeur).trim().split(/\s+/);
  const enPixels = (texte) => {
    const nombre = Number.parseFloat(texte);
    return Number.isFinite(nombre) && !String(texte).includes('%') ? nombre : 0;
  };
  return { x: enPixels(parts[0]), y: parts.length > 1 ? enPixels(parts[1]) : 0 };
}

/**
 * Le vecteur de l’Abordage : du centre de la carte prise au centre de son
 * **capteur**, en coordonnées de table. Il se lit sur la table RÉELLE, pas
 * dans l’instantané d’avant l’action : le sorcier pose sa créature et prend
 * sa prise dans le même geste, si bien qu’au moment du calcul elle n’a pas
 * encore d’élément — la chaîne partait alors du centre de sa rangée, en
 * plein milieu de la table. `null` tant que le capteur n’est pas rendu (on
 * remesure à l’image suivante).
 */
export function vecteurVersCapteur({ table, capteurId, effet }) {
  if (!table || !capteurId || !effet) return null;
  const capteur = elementCapteurPourAnimation({
    table, capteurId, coteCapteur: effet.coteCapteur,
    capteurVivant: Number.isInteger(effet.emplacementCapteur) ? { emplacement: effet.emplacementCapteur } : null,
  });
  if (!capteur) return null;
  const tableRect = table.getBoundingClientRect();
  const rect = capteur.getBoundingClientRect();
  if (!(rect.width > 0 && rect.height > 0)) return null;
  const translation = translationsDeCarte(window.getComputedStyle?.(capteur)?.translate);
  const centreX = rect.left + rect.width / 2 - tableRect.left - translation.x;
  const centreY = rect.top + rect.height / 2 - tableRect.top - translation.y;
  return {
    dx: centreX - (effet.left + effet.width / 2),
    dy: centreY - (effet.top + effet.height / 2),
  };
}

/**
 * Élément de destination d'un fantôme de carte. Chaque repli vaut un nœud ou
 * `null`, jamais le booléen produit par une condition `&&` : une destruction
 * sans capteur doit pouvoir sauter la mesure sans interrompre le combat.
 */
export function elementCapteurPourAnimation({
  table, capteurId = null, capteurVivant = null, coteCapteur = 'sorcier',
}) {
  if (!capteurId) return null;
  const element = [...(table?.querySelectorAll('[data-entity-id]') ?? [])]
    .find((carte) => carte.dataset.entityId === String(capteurId)) ?? null;
  if (element) return element;

  // Sur mobile, un exemplaire peut être masqué dans une pile repliée :
  // viser la face qui le représente, sans confondre deux piles homonymes.
  const pile = [...(table?.querySelectorAll('[data-entites-pile]') ?? [])]
    .find((noeud) => (noeud.dataset.entitesPile ?? '').split(' ').includes(String(capteurId)));
  const face = pile?.querySelector('[data-entity-id]');
  if (face) return face;

  // Une invocation peut capturer avant son rendu. En mode essai, sa case
  // exacte est déjà là ; « sorcier » est nommé « ennemi » dans le DOM.
  const emplacement = capteurVivant?.emplacement;
  if (Number.isInteger(emplacement)) {
    const classe = coteCapteur === 'joueur' ? 'joueur' : 'ennemi';
    return table?.querySelector(
      `.rpg-creature-slots--${classe} [data-creature-slot="${emplacement + 1}"]`,
    ) ?? null;
  }
  // Le centre de la rangée n'est pas une adresse de carte.
  return null;
}

/**
 * Le fantôme d’une carte qui quitte la table : sa dernière image s’efface sur
 * place — ou, **prise en cale** (Abordage), rejoint son capteur au bout de la
 * chaîne. `left`/`top` viennent de l’instantané : c’est la place qu’elle
 * occupait avant de disparaître. Le vecteur de la prise, lui, se **mesure
 * après le rendu** : le capteur que le sorcier vient de poser n’existait pas
 * encore quand l’action s’est résolue. La carte attend une position précise
 * et suit ensuite le capteur ; une position antérieure n’est utilisée que
 * si le capteur a lui aussi quitté le champ.
 */
export function FantomeCarteDetruite({ effet, tableRef, onTermine = null, effetNefaste = null }) {
  const carteDetruite = cardById(effet.cardId);
  const faceTable = effet.faceTable ?? { src: cardArt(effet.cardId), paysage: false, prolonge: false };
  // Le MOBA ancre le même fantôme à une case responsive plutôt qu'à des
  // coordonnées mesurées sur la table classique.
  const geometrie = effet.pleinEmplacement
    ? { left: 0, top: 0, width: '100%', height: '100%' }
    : { left: `${effet.left}px`, top: `${effet.top}px`, width: `${effet.width}px`, height: `${effet.height}px` };
  const [vecteur, setVecteur] = useState(effet.abordage ?? null);
  // Une prise reste sur place tant que la destination précise est inconnue.
  // L’animation démarre seulement une fois le capteur ou sa case mesuré.
  const prise = Boolean(effet.capteurId);
  useLayoutEffect(() => {
    if (!effet.capteurId) return undefined;
    const raf = window.requestAnimationFrame ?? ((rappel) => window.setTimeout(rappel, 16));
    const annuler = window.cancelAnimationFrame ?? window.clearTimeout;
    let handle = null;
    const debut = Date.now();
    const finSuivi = debut + 2800;
    let destinationTrouvee = Boolean(effet.abordage);
    const mesurer = () => {
      const mesure = vecteurVersCapteur({
        table: tableRef?.current,
        capteurId: effet.capteurId,
        effet,
      });
      if (mesure) {
        destinationTrouvee = true;
        setVecteur((actuel) => (actuel
          && Math.abs(actuel.dx - mesure.dx) < 0.5
          && Math.abs(actuel.dy - mesure.dy) < 0.5
          ? actuel : mesure));
      }
      // Un rendu peut être différé et la rangée se réorganiser pendant la
      // prise : continuer à suivre la carte, pas seulement la première image.
      if (Date.now() < finSuivi && (destinationTrouvee || Date.now() < debut + 1400)) handle = raf(mesurer);
    };
    mesurer();
    return () => {
      if (handle !== null) annuler?.call(window, handle);
    };
  }, [effet, tableRef]);
  return (
    <Fragment>
      {prise && vecteur && (
        <ChaineAbordage effet={{ ...effet, abordage: vecteur }} />
      )}
      {/* Les particules suivent les éléments de la créature. La prise en cale
          n'est pas une mort : elle conserve uniquement sa chaîne. Le calque
          frère partage la géométrie et le cycle de vie du fantôme. */}
      {!prise && !effet.mortElement && !effet.bruleeParBraise && (
        <span
          className="rpg-carte-delitee"
          aria-hidden="true"
          style={geometrie}
        >
          {GRAINS_DELITEMENT.map((grain, index) => (
            <i
              key={index}
              className="rpg-carte-delitee__grain"
              data-element={rpgElementParticule(carteDetruite, index)}
              style={{
                '--gx': `${grain.gx}%`,
                '--gy': `${grain.gy}%`,
                '--dx': `${grain.dx}px`,
                '--dy': `${grain.dy}px`,
                '--d': `${grain.d}ms`,
              }}
            />
          ))}
        </span>
      )}
      {/* Conserver les flammes d'une source Braise, mais laisser les autres
          éléments de la victime se voir au travers, hybrides comprises. */}
      {!prise && !effet.mortElement && effet.bruleeParBraise && cardColors(carteDetruite).some((element) => element !== 'braise') && (
        <span className="rpg-adieu-complement" aria-hidden="true" style={geometrie}>
          {GRAINS_DELITEMENT.map((grain, index) => (
            <i key={index} className="rpg-carte-delitee__grain" data-element={rpgElementParticule(carteDetruite, index)}
              style={{ '--gx': `${grain.gx}%`, '--gy': `${grain.gy}%`, '--dx': `${grain.dx}px`, '--dy': `${grain.dy}px`, '--d': `${grain.d}ms` }} />
          ))}
        </span>
      )}
      <div
        className={`rpg-card-destruction-fx${effet.ecu ? ' is-ecu' : ''}${prise ? ' is-abordage' : ''}${prise && !vecteur ? ' is-abordage-attente' : ''} ${cardFrameClass(carteDetruite)} ${cardMotifClass(carteDetruite)}${effet.bruleeParBraise ? ' is-burning' : ''}${effet.impactCombat ? ' is-impact-combat' : ''}${effet.mortElement ? ' is-mort-elementaire' : ''}`}
        data-rpg-destroyed-id={effet.entityId}
        data-destruction-source={effet.bruleeParBraise ? 'braise' : undefined}
        aria-hidden="true"
        // L’adieu se retire de lui-même dès la dernière image de son
        // animation, sans dépendre d’une minuterie. On ignore les animations
        // des enfants (l’illustration qui brûle) et des pseudo-éléments, qui
        // se terminent avant la carte.
        onAnimationEnd={(event) => {
          if (event.target !== event.currentTarget || event.pseudoElement) return;
          onTermine?.(effet.effectId);
        }}
        style={{
          ...cardFrameStyle(carteDetruite),
          ...geometrie,
          '--rpg-fx-rotation': `${effet.angle ?? 0}rad`,
          '--rpg-abordage-x': `${vecteur?.dx ?? 0}px`,
          '--rpg-abordage-y': `${vecteur?.dy ?? 0}px`,
        }}
      >
        {faceTable.paysage && <img className="rpg-card-destruction-fx__fond" src={faceTable.src} alt="" />}
        <img className={`rpg-card-destruction-fx__art${faceTable.paysage ? ' is-paysage' : ''}${faceTable.prolonge ? ' is-prolonge' : ''}`} src={faceTable.src} alt="" />
        <RpgEffetNefaste token={effetNefaste} />
        <b>{effet.name}</b>
        {prise && vecteur && <LiensAbordageCarte effet={effet} />}
      </div>
    </Fragment>
  );
}

/**
 * Une **torsade** d’acier : deux brins qui s’enroulent l’un autour de l’autre,
 * comme une corde. Les deux brins suivent la MÊME onde, en opposition de
 * phase : l’un bombe au-dessus de l’axe pendant que l’autre bombe en dessous,
 * et ils se croisent sur l’axe à chaque demi-longueur d’onde.
 *
 * Le dessus/dessous ne se devine pas : il se **peint**. Chaque demi-onde est
 * un segment continu de l’onde — prolongé d’un peu plus que le croisement,
 * pour que le brin qui passe devant recouvre réellement l’autre. Les segments
 * sont versés dans deux calques (`{ arriere, avant }`) qui alternent : au
 * premier croisement c’est le brin montant qui passe devant, au suivant c’est
 * le brin plongeant. La torsade tourne, elle ne reste pas plate.
 *
 * Coordonnées locales : l’axe de la chaîne est la ligne y = 28 ; `sag(x)` est
 * le **mou** — la chaîne pend sous son poids tant qu’elle n’est pas tendue.
 */
function brinsDeTorsade({ longueur, flottement, signeMou }) {
  // Trois à quatre enroulements selon la portée : lisible de loin, serré de
  // près. L’amplitude reste modeste — une chaîne, pas un ressort.
  const longueurOnde = Math.max(17, Math.min(30, longueur / 13));
  const amplitude = Math.max(4, Math.min(6.2, longueurOnde * 0.26));
  const demi = longueurOnde / 2;
  const debord = demi * 0.16;
  const sag = (x) => Math.sin(Math.PI * Math.min(1, Math.max(0, x / longueur))) * flottement * signeMou;
  // L’onde continue du brin : `phase` = 0 (monte d’abord) ou π (plonge).
  const onde = (x, phase) => Math.sin((2 * Math.PI * x) / longueurOnde + phase) * amplitude;
  const nombreDemiOndes = Math.max(4, Math.ceil(longueur / demi));
  const arriere = [];
  const avant = [];
  for (let index = 0; index < nombreDemiOndes; index += 1) {
    const x0 = index * demi;
    const x1 = x0 + demi;
    const a = Math.max(0, x0 - debord);
    const b = Math.min(longueur, x1 + debord);
    const mou = sag((x0 + x1) / 2);
    // Le tracé d’un brin sur ce demi-segment : l’onde échantillonnée fin, le
    // prolongement suit la même courbe — rien ne casse au croisement.
    const trace = (phase) => {
      const points = 10;
      let d = '';
      for (let i = 0; i <= points; i += 1) {
        const x = a + (b - a) * (i / points);
        const y = 28 + sag(x) + onde(x, phase);
        d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)} `;
      }
      return d.trim();
    };
    // Au croisement, l’un des deux brins passe devant : celui qui MONTE aux
    // croisements pairs, celui qui PLONGE aux impairs.
    const devantMonte = index % 2 === 0;
    arriere.push({ d: trace(devantMonte ? Math.PI : 0), mou });
    avant.push({ d: trace(devantMonte ? 0 : Math.PI), mou });
  }
  return { arriere, avant };
}

/**
 * Les liens qui entravent la carte prise : deux chaînes rivetées en croix sur
 * les deux diagonales. Elles restent invisibles pendant le vol du grappin, se
 * verrouillent sur la carte au contact (28 %–40 % de la course de 1400 ms,
 * calées sur `rpg-abordage-grappin`) puis l’accompagnent jusqu’au capteur. Le
 * SVG vit DANS la carte : il rétrécit et s’efface avec elle, sans calcul de
 * position. Chaque maillon est une ellipse d’acier peinte deux fois (creux
 * sombre, fil de lumière), comme la torsade de la chaîne de traction.
 */
export function LiensAbordageCarte({ effet }) {
  const gradientId = `rpg-abordage-eclair-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const width = Number(effet.width) || 1;
  const height = Number(effet.height) || 1;
  const diagonales = [
    { x1: 0, y1: 0, x2: width, y2: height, sens: 'descendante' },
    { x1: width, y1: 0, x2: 0, y2: height, sens: 'montante' },
  ];
  let totalMaillons = 0;
  const chapelets = diagonales.map((d, di) => {
    const longueur = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    const angle = (Math.atan2(d.y2 - d.y1, d.x2 - d.x1) * 180) / Math.PI;
    // Un maillon tous les ~22 px, au moins quatre par diagonale.
    const nb = Math.max(4, Math.round(longueur / 22));
    totalMaillons += nb;
    const maillons = [];
    for (let k = 1; k <= nb; k += 1) {
      const t = k / (nb + 1);
      const cx = d.x1 + (d.x2 - d.x1) * t;
      const cy = d.y1 + (d.y2 - d.y1) * t;
      const central = Math.abs(t - 0.5) < 0.55 / nb;
      maillons.push(
        <g
          key={k}
          className="rpg-abordage-liens__chapelet"
          transform={`translate(${cx.toFixed(2)} ${cy.toFixed(2)}) rotate(${angle.toFixed(2)})`}
          data-central={central ? 'true' : undefined}
        >
          <ellipse
            className="rpg-abordage-liens__anneau rpg-abordage-liens__anneau--creux"
            rx={central ? 7.6 : 6.3}
            ry={central ? 5 : 4}
          />
          <ellipse
            className="rpg-abordage-liens__anneau rpg-abordage-liens__anneau--fil"
            rx={central ? 7.6 : 6.3}
            ry={central ? 5 : 4}
          />
        </g>,
      );
    }
    return (
      <g key={di} className="rpg-abordage-liens__diagonale" data-diagonale={d.sens}>
        {maillons}
      </g>
    );
  });
  return (
    <svg
      className="rpg-abordage-liens"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      data-rpg-abordage-liens={totalMaillons}
    >
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff4d6" stopOpacity=".95" />
          <stop offset="55%" stopColor="#ffb84d" stopOpacity=".45" />
          <stop offset="100%" stopColor="#ff8a3d" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle
        className="rpg-abordage-liens__eclair"
        cx={width / 2}
        cy={height / 2}
        r={Math.min(width, height) * 0.3}
        fill={`url(#${gradientId})`}
      />
      <g className="rpg-abordage-liens__chaines">{chapelets}</g>
    </svg>
  );
}

/**
 * La chaîne de l’Abordage : une **chaîne tressée** de deux brins d’acier
 * enroulés, lancée depuis le capteur, un **grappin** à trois dents à son
 * extrémité. Elle part **détendue** — la torsade pend sur une courbe molle,
 * sous son poids — puis **revient tendue** : quand la prise est ramenée en
 * cale, chaque lobe remonte sur la ligne droite de la traction
 * (`--anneau-retour`).
 *
 * Chaque lobe est peint deux fois : le creux du brin (trait sombre, large)
 * puis le fil de lumière qui court au cœur de l’acier (trait clair, fin). Les
 * lobes alternent entre deux calques (`__arriere` / `__avant`) : c’est l’ordre
 * de peinture, et lui seul, qui donne le tressage.
 *
 * Le dévoilement (lancer puis retrait) reste porté par le `clip-path` du SVG ;
 * le grappin voyage le long de la chaîne, accroche, puis repart avec la prise.
 * Coordonnées locales : le capteur est à x = 0, la prise à x = longueur, la
 * ligne de traction à y = 28.
 */
export function ChaineAbordage({ effet }) {
  const dx = effet.abordage?.dx ?? 0;
  const dy = effet.abordage?.dy ?? 0;
  const longueur = Math.max(24, Math.hypot(dx, dy));
  const flottement = Math.min(24, longueur * 0.18);
  // Le mou pend **vers le bas** de l’écran : le signe dépend de l’orientation
  // de la chaîne (son axe local y pointe parfois vers le haut du monde).
  const signeMou = -dx >= 0 ? 1 : -1;
  const torsade = brinsDeTorsade({ longueur, flottement, signeMou });
  const lobeSvg = (lobe, index, calque) => (
    <g key={`${calque}-${index}`}>
      <path
        className={`rpg-abordage-chaine__brin rpg-abordage-chaine__brin--${calque}`}
        d={lobe.d}
        style={{ '--anneau-retour': `${-lobe.mou}px` }}
      />
      <path
        className={`rpg-abordage-chaine__fil rpg-abordage-chaine__fil--${calque}`}
        d={lobe.d}
        style={{ '--anneau-retour': `${-lobe.mou}px` }}
      />
    </g>
  );
  return (
    <svg
      className="rpg-abordage-chaine"
      aria-hidden="true"
      data-rpg-abordage-chaine="tressee"
      data-rpg-abordage-lobes={torsade.arriere.length + torsade.avant.length}
      style={{
        left: effet.left + effet.width / 2 + dx,
        top: effet.top + effet.height / 2 + dy,
        width: longueur,
        transform: `rotate(${Math.atan2(-dy, -dx)}rad)`,
        '--chaine-lon': `${longueur}px`,
        '--chaine-mou': `${flottement * signeMou}px`,
      }}
    >
      {/* 1. L’ombre portée de la torsade, sous l’acier. */}
      <g className="rpg-abordage-chaine__ombre">
        {[...torsade.arriere, ...torsade.avant].map((lobe, index) => (
          <path key={index} d={lobe.d} style={{ '--anneau-retour': `${-lobe.mou}px` }} />
        ))}
      </g>
      {/* 2. Les lobes ARRIÈRE : le brin qui plonge passe sous l’autre. */}
      <g className="rpg-abordage-chaine__brins rpg-abordage-chaine__brins--arriere">
        {torsade.arriere.map((lobe, index) => lobeSvg(lobe, index, 'arriere'))}
      </g>
      {/* 3. Les lobes AVANT : le brin qui monte couvre le croisement. */}
      <g className="rpg-abordage-chaine__brins rpg-abordage-chaine__brins--avant">
        {torsade.avant.map((lobe, index) => lobeSvg(lobe, index, 'avant'))}
      </g>
      {/* 4. La manille du capteur, puis le grappin de la prise. */}
      <ellipse
        className="rpg-abordage-chaine__manille"
        cx="1.2"
        cy="28"
        rx="3.6"
        ry="5.2"
      />
      <g className="rpg-abordage-chaine__grappin">
        {/* La tige, puis les trois dents recourbées vers l’arrière. */}
        <path className="rpg-abordage-chaine__grappin-ombre" d="M-13 28 H7 M7 28 L13 28" />
        <path className="rpg-abordage-chaine__grappin-ombre" d="M6 28 C2 20 -4 15 -11 15 M6 28 C2 36 -4 41 -11 41" />
        <path className="rpg-abordage-chaine__grappin-acier" d="M-13 28 H9 M9 28 L15 28" />
        <path className="rpg-abordage-chaine__grappin-acier" d="M8 28 C4 20 -2 15 -9 15 M8 28 C4 36 -2 41 -9 41" />
        <path className="rpg-abordage-chaine__grappin-acier" d="M-9 15 l-4 -1 M-9 41 l-4 1" />
      </g>
    </svg>
  );
}

export function RoueDeFeu({ effet, onTermine = null }) {
  // Un identifiant par roue : deux créatures brûlées dans le même geste ne
  // partagent pas le tracé de leurs langues.
  const idLangue = `rpg-langue-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <div
      className="rpg-roue-feu"
      data-rpg-burn-id={effet.entityId}
      data-rpg-burn-fx="braise"
      aria-hidden="true"
      style={{
        left: `${effet.left}px`,
        top: `${effet.top}px`,
        width: `${effet.width}px`,
        height: `${effet.height}px`,
        '--rpg-fx-rotation': `${effet.angle ?? 0}rad`,
      }}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget || event.pseudoElement) return;
        onTermine?.(effet.effectId);
      }}
    >
      <i className="rpg-roue-feu__lueur" />
      {/* Les flammes, dessinées : chaque langue est un tracé vectoriel en trois
          couches (braise, flamme, cœur), posée autour de la face. */}
      <svg
        className="rpg-roue-feu__flammes"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <path id={idLangue} d={CHEMIN_LANGUE} />
        </defs>
        {LANGUES_ROUE_FEU.map((langue, index) => (
          <g
            key={index}
            transform={`translate(${langue.x} ${langue.y}) scale(${langue.s}) rotate(${langue.r ?? 0})`}
          >
            {COUCHES_FLAMME.map((couche) => (
              <g
                key={couche.nom}
                className={`rpg-roue-feu__flamme rpg-roue-feu__flamme--${couche.nom}`}
                style={{ '--d': `${langue.d + couche.retard}ms`, '--dur': `${couche.dur}ms` }}
              >
                <use href={`#${idLangue}`} />
              </g>
            ))}
          </g>
        ))}
      </svg>
      {BRAISES_ROUE_FEU.map((braise) => (
        <i
          key={braise.d}
          className="rpg-roue-feu__braise"
          style={{
            '--dx': `${braise.dx}px`,
            '--dy': `${braise.dy}px`,
            '--d': `${braise.d}ms`,
            '--taille': braise.t,
          }}
        />
      ))}
    </div>
  );
}

export function RpgMassFreezeFx({ effet }) {
  if (!effet) return null;
  const { type, camp, token, touteLaTable } = effet;
  const label = effet.carteId === 'valkyrie-des-glaces' ? 'Valkyrie des glaces — vent froid'
    : type === 'brume' ? 'Brume du fjord — souffle léger'
    : type === 'blizzard' ? 'Hurlement du blizzard — souffle froid'
    : type === 'geant' ? 'Géant des banquises — souffle polaire'
    : 'Verglas — souffle givrant';
  const intensity = type === 'brume' ? 'light' : 'heavy';
  // camp = lanceur ; le souffle descend sur les créatures de l'adversaire —
  // sauf quand l'effet inclut les alliés (Valkyrie des glaces) : la brume
  // couvre alors la table entière, son propre camp compris.
  const target = camp === 'joueur' ? 'ennemi' : 'joueur';
  const count = intensity === 'light' ? 5 : 8;
  return (
    <div
      key={`cold-breath-${token}`}
      className={`rpg-cold-breath ${touteLaTable ? 'rpg-mass-freeze--table' : `rpg-cold-breath--${target}`} rpg-cold-breath--${intensity} rpg-cold-breath--${type} rpg-mass-freeze rpg-mass-freeze--${type} rpg-mass-freeze--${camp}`}
      data-rpg-cold-breath={type}
      data-rpg-mass-freeze={type}
      data-rpg-mass-freeze-camp={camp}
      data-rpg-mass-freeze-table={touteLaTable ? 'deux-camps' : undefined}
      role="status"
      aria-label={touteLaTable ? `${label} — sur toute la table` : label}
    >
      <span className="rpg-cold-breath__flow rpg-mass-freeze__veil" aria-hidden="true" />
      <span className="rpg-cold-breath__particles rpg-mass-freeze__snow" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <i key={i} className="rpg-cold-breath__particle rpg-mass-freeze__flake" style={{ '--i': i }} />
        ))}
      </span>
    </div>
  );
}

// L'infobulle vit dans la coque du jeu : un portail vers body serait hors de
// la couche native de plein écran lorsque celle-ci est limitée au Sablier.
function InfobulleEffetActive({ id, carte, texte, titre = 'Effet activé', boutonRef, hote, onEntrer, onSortir }) {
  const infobulleRef = useRef(null);
  useLayoutEffect(() => {
    const bulle = infobulleRef.current;
    const win = hote.ownerDocument.defaultView;
    if (!bulle || !win) return undefined;
    let frame;
    const placer = () => {
      const bouton = boutonRef.current;
      if (!bouton) return;
      const r = bouton.getBoundingClientRect();
      const marge = 8;
      const largeur = Math.max(0, Math.min(300, win.innerWidth - 2 * marge));
      const dessous = Math.max(0, win.innerHeight - r.bottom - 2 * marge);
      const dessus = Math.max(0, r.top - 2 * marge);
      bulle.style.width = `${largeur}px`;
      // On privilégie le côté avec le plus de place pour que le texte reste
      // lisible même en paysage ; les textes longs peuvent défiler.
      const sousBouton = dessous >= dessus;
      bulle.style.maxHeight = `${sousBouton ? dessous : dessus}px`;
      const hauteur = bulle.getBoundingClientRect().height;
      bulle.style.left = `${Math.max(marge, Math.min(r.left + r.width / 2 - largeur / 2, win.innerWidth - largeur - marge))}px`;
      bulle.style.top = `${sousBouton ? r.bottom + marge : r.top - marge - hauteur}px`;
      bulle.style.visibility = win.getComputedStyle(bouton).visibility === 'hidden' ? 'hidden' : 'visible';
      frame = win.requestAnimationFrame(placer);
    };
    placer();
    return () => win.cancelAnimationFrame(frame);
  }, [boutonRef, hote]);
  return createPortal(
    <div ref={infobulleRef} id={id} role="tooltip" className="rpg-card__effet-infobulle"
      onMouseEnter={onEntrer} onMouseLeave={onSortir}>
      {titre && <strong>{titre}</strong>}<span>{texte ?? texteActivation(carte)}</span>
    </div>, hote,
  );
}

// Durée de la sortie animée du menu d'actions. La même valeur rythme
// l'animation `rpgEffetMenuSortie` de `rpg-battle.css` : les deux doivent
// rester alignées, sinon le menu disparaît avant la fin de son repli.
export const DUREE_FERMETURE_MENU_ACTIONS = 150;

// Hors de la carte et de ses rangées rognées : les deux boutons restent de
// vraies commandes indépendantes, même sur une carte équipée ou animée.
function MenuActionsCreature({ cardRef, carte, entiteId, sortie = false, onAttaquer, onActiver, actionsArme = [], onFermer, onEnvoyerCimetiere, amelioration = null, evolution = null, onDefendre, defensePossible, peutAttaquer = true }) {
  const infobulleId = useId();
  const infobulleCimetiereId = useId();
  const boutonEffetRef = useRef(null);
  const boutonCimetiereRef = useRef(null);
  const [infoCimetiere, setInfoCimetiere] = useState(false);
  const fermetureInfobulleRef = useRef(null);
  const [survolInfobulle, setSurvolInfobulle] = useState(false);
  const [focusInfobulle, setFocusInfobulle] = useState(false);
  const afficherInfobulle = () => {
    clearTimeout(fermetureInfobulleRef.current);
    setSurvolInfobulle(true);
  };
  const fermerInfobulle = () => {
    clearTimeout(fermetureInfobulleRef.current);
    // Laisser le temps de passer du bouton à la fenêtre, notamment pour
    // faire défiler son texte sur un petit écran.
    fermetureInfobulleRef.current = setTimeout(() => setSurvolInfobulle(false), 180);
  };
  useEffect(() => () => clearTimeout(fermetureInfobulleRef.current), []);
  const infobulleVisible = survolInfobulle || focusInfobulle;
  const menuRef = useRef(null);
  const [hote, setHote] = useState(null);

  useLayoutEffect(() => {
    const carte = cardRef.current;
    setHote(carte?.closest('.card-table') ?? carte?.closest('.rpg-battle') ?? carte?.ownerDocument.body ?? null);
  }, [cardRef]);

  useLayoutEffect(() => {
    if (!hote || !menuRef.current) return undefined;
    const menu = menuRef.current;
    const win = hote.ownerDocument.defaultView;
    let frame;
    const placer = () => {
      const carte = cardRef.current;
      if (!carte) return;
      const r = carte.getBoundingClientRect();
      const base = hote === hote.ownerDocument.body
        ? { left: 0, top: 0, right: win.innerWidth, bottom: win.innerHeight }
        : hote.getBoundingClientRect();
      const largeur = menu.offsetWidth;
      const hauteur = menu.offsetHeight;
      const marge = 4;
      // En paysage tactile (`rpg-duel-paysage.css`), le menu reste sous sa
      // carte : au-dessus, il cacherait les créatures adverses. Il ne
      // mord pas non plus sur la colonne de « Fin du tour ».
      const sousCarte = win.getComputedStyle(menu).getPropertyValue('--menu-sous-carte').trim() === '1';
      const bordDroit = (sousCarte && hote.querySelector('.rpg-turn-rail')?.getBoundingClientRect().left) || base.right;
      // Téléphone debout, la Structure tient dans le bandeau du bas : son bouton
      // s'ouvre à côté d'elle, sans couvrir les cartes du shop.
      const aCote = win.getComputedStyle(menu).getPropertyValue('--menu-a-cote').trim() === '1';
      const x = Math.max(base.left + marge, Math.min(aCote ? r.right + 3 : r.left + r.width / 2 - largeur / 2, bordDroit - largeur - marge));
      const auDessus = r.top - hauteur - 10;
      const y = Math.max(base.top + marge, Math.min(aCote ? r.top + (r.height - hauteur) / 2 : sousCarte ? r.bottom + 3 : auDessus >= base.top + marge ? auDessus : r.bottom + 10, base.bottom - hauteur - marge));
      menu.style.left = `${x - base.left}px`;
      menu.style.top = `${y - base.top}px`;
      menu.style.visibility = carte.closest('[inert]') || r.bottom <= base.top || r.top >= base.bottom || r.right <= base.left || r.left >= base.right ? 'hidden' : 'visible';
      frame = win.requestAnimationFrame(placer);
    };
    placer();
    if (menu.style.visibility === 'visible') menu.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
    return () => win.cancelAnimationFrame(frame);
  }, [cardRef, hote]);

  if (!hote) return null;
  return createPortal(
    <div ref={menuRef} data-tutorial-menu-owner={entiteId} className="rpg-card__effet-menu" role="group" aria-label={carte?.structure ? 'Actions de la structure' : carte?.kind === 'site' ? 'Actions du site' : 'Actions de la créature'}
      data-sortie={sortie ? '' : undefined} aria-hidden={sortie || undefined}
      style={sortie ? { pointerEvents: 'none' } : undefined}
      // Pendant le repli, les commandes ne répondent plus : ni au doigt
      // (`pointer-events`), ni au clavier, ni à un clic programmé qui
      // viserait un bouton déjà consumé.
      onClickCapture={(event) => { if (sortie) { event.stopPropagation(); event.preventDefault(); } }}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && onFermer) {
          event.stopPropagation();
          onFermer();
          cardRef.current?.focus({ preventScroll: true });
        }
      }}>
      {peutAttaquer && <button type="button" className="rpg-card__effet-btn rpg-card__effet-btn--atk"
        aria-label="Attaquer"
        onClick={(event) => { event.stopPropagation(); onAttaquer?.(); }}>⚔</button>}
      {onActiver && <button ref={boutonEffetRef} type="button" className="rpg-card__effet-btn rpg-card__effet-btn--effet"
        aria-label="Activer l’effet" aria-describedby={infobulleVisible ? infobulleId : undefined}
        onMouseEnter={afficherInfobulle} onMouseLeave={fermerInfobulle}
        onFocus={() => setFocusInfobulle(true)} onBlur={() => setFocusInfobulle(false)}
        onClick={(event) => { event.stopPropagation(); onActiver(); }}>
        <span className="rpg-activation-bolt" aria-hidden="true"><RpgEclairActivation /></span>
      </button>}
      {actionsArme.map(action => <button type="button" key={action.id} className="rpg-card__effet-btn rpg-card__effet-btn--arme"
        aria-label={action.label} title={action.description ?? action.label} disabled={action.disabled}
        onClick={event => { event.stopPropagation(); action.onActiver(); }}><RpgEffetArmeIcon /></button>)}
      {amelioration && <RpgBoutonAmeliorer amelioration={amelioration} />}
      {evolution && <RpgBoutonEvoluer evolution={evolution} />}
      {onDefendre && <button type="button" className="rpg-card__effet-btn rpg-card__effet-btn--defense" aria-label="Défendre" disabled={!defensePossible} title="Renonce à attaquer : +0/+2 jusqu’à la fin du tour adverse. Indisponible au tour d’arrivée." onClick={(event) => { event.stopPropagation(); onDefendre(); }}><svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="currentColor" d="M12 2 3 5v6c0 5.4 3.8 9.4 9 11 5.2-1.6 9-5.6 9-11V5zm0 3 6 2v4c0 3.8-2.3 6.6-6 8-3.7-1.4-6-4.2-6-8V7z"/></svg></button>}
      {onEnvoyerCimetiere && <button ref={boutonCimetiereRef} type="button" className="rpg-card__effet-btn rpg-card__effet-btn--cimetiere" aria-label={carte?.structure ? 'Envoyer la structure au cimetière' : 'Envoyer le site au cimetière'} aria-describedby={infoCimetiere ? infobulleCimetiereId : undefined} onMouseEnter={() => setInfoCimetiere(true)} onMouseLeave={() => setInfoCimetiere(false)} onFocus={() => setInfoCimetiere(true)} onBlur={() => setInfoCimetiere(false)} onClick={(event) => { event.stopPropagation(); onEnvoyerCimetiere(); }}>☠</button>}
      {infoCimetiere && onEnvoyerCimetiere && <InfobulleEffetActive id={infobulleCimetiereId} texte={`Envoyer ${carte?.structure ? 'la structure' : 'le site'} au cimetière : gagnez ${RPG_OR_SACRIFICE_SITE} pièces d’or.`} titre={null} boutonRef={boutonCimetiereRef} hote={hote.closest('.rpg-battle') ?? hote.ownerDocument.body} />}
      {infobulleVisible && onActiver && carte && <InfobulleEffetActive id={infobulleId} carte={carte} boutonRef={boutonEffetRef}
        hote={hote.closest('.rpg-battle') ?? hote.ownerDocument.body} onEntrer={afficherInfobulle} onSortir={fermerInfobulle} />}
    </div>, hote,
  );
}

export function TableCard({
  entite,
  cote,
  // La carte de table porte-t-elle un Lien ACTIF (son ancre mythique est en
  // jeu) ? Le parent le calcule — c'est lui qui voit les deux camps —, et la
  // carte s'allume d'une lueur dorée pour dire qu'elle est renforcée.
  lienActif = false,
  active,
  selected,
  blocking,
  canTarget,
  sacrificeTarget = false,
  ascensionSelection = null,
  reserveAscension = false,
  sacrificeEnAnimation = false,
  entreeDifferee = false,
  atterrie = false,
  spellTarget = false,
  sortBloqueParBouclier = false,
  coupRapideCible = false,
  // Survol façon Fire Emblem : la carte est une proie LÉGALE de la créature
  // survolée — un simple anneau doré, la règle ne bouge pas et rien n'est
  // cliquable tant que l'attaque n'est pas déclarée.
  porteeVisible = false,
  declaredAttacker = false,
  onClick,
  onInspectWeapon,
  canDragBlocker = false,
  canReceiveBlocker = false,
  draggedBlocker = false,
  selectedBlocker = false,
  onStartBlockerDrag,
  onEndBlockerDrag,
  onAssignBlocker,
  actionFx = null,
  effetNefaste = null,
  // `{ montant, token }` le temps de l'éclat d'un soin (`EclatSoin`), sinon null.
  soin = null,
  // `{ token }` le temps d'afficher « MISS » au-dessus de l'attaquant qui rate.
  miss: attaqueRatee = null,
  // `{ fois, token }` le temps du « ×4 » enflammé au-dessus de Kagutsuchi qui critique.
  critiqueFx = null,
  // Engagement de Tiziri : pastille « +1 💧 » allumée quand la créature peut se
  // tourner pour produire son mana ce tour, sinon rendue mais éteinte.
  engagementManaDispo = false,
  onEngagerMana = null,
  // `{ montant, restant, lumiere, token }` le temps du choc d'un bouclier qui
  // vient de bloquer un sort (`ImpactBouclier`), sinon null.
  bouclierFx = null,
  armeFx = null,
  armeDepartFx = null,
  envolTransitionFx = null,
  ticsAfflictionsFx = null,
  signauxTexte = null,
  defenseVisuelleFx = null,
  retourTenaciteFx = null,
  statutDefenseur = null,
  // Issue annoncée de l'attaque en préparation (`rpgApercuAttaque.js`).
  issueAttaque = null,
  // La carte telle qu'elle sortira du combat visé (`rpgApercuAttaque.js`).
  apresCombat = null,
  // La créature peut être tirée vers sa cible (`rpgGlisserAttaque.js`).
  glisseAttaque = false,
  attractionDefenseur = null,
  playerTurn = false,
  // `true` : la carte a une action **légale** ce tour-ci (frapper une cible,
  // toucher le sorcier). `null` : pas de calcul fourni, on retombe
  // sur l'ancienne lecture (« peut attaquer » dans l'absolu).
  pretAAgir = null,
  activationDispo = false,
  actionsArme = [],
  onActiver = null,
  onAttaquerMenu = null,
  onEnvoyerCimetiere = null,
  // Structure évolutive : { niveau, prix, refus, onAmeliorer }, prix nul au maximum.
  amelioration = null,
  // Évolution payante d'une créature : { niveau, prix, refus, onEvoluer }.
  evolution = null,
  onDefendre = null,
  defensePossible = true,
  effetMenuOuvert = false,
  onFermerMenuEffet = null,
  tutorialTarget,
  onHoverCard,
  onLeaveHoverCard,
  iconesEffets = true,
  caseEssai = null,
  // Colonne visuelle recentrée dans sa rangée ; la coordonnée tactique cachée
  // (`caseEssai`) continue de piloter les règles de portée.
  caseVisuelle = null,
  // Optional presentation hooks for the separate local MOBA board. They do
  // not change the classic table's default markup or interaction.
  moba = null,
}) {
  const miss = signalMissCarte(attaqueRatee, defenseVisuelleFx);
  const carteEvoluee = rpgCarteEvolution(cardById(entite.carteId), entite);
  const carte = moba ? rpgMobaCartePourApercu(carteEvoluee) : carteEvoluee;
  const estSite = carte?.kind === 'site';
  const siteEveille = rpgSiteEveille(entite);
  const siteCube = estSite;
  // Un Défenseur porte le signal orange de priorité.
  // Les propriétés d'entité tiennent compte des capacités acquises ou perdues.
  const auraGarde = !estSite && estDefenseur(entite);
  const hybride = cardColors(carte).length > 1;
  const nom = entite.name;
  const armeCarte = entite.arme ? cardById(entite.arme.carteId) : cardById(entite.armes?.[0]);
  const armes = armesPortees(entite);
  const cartesArmes = cartesDesIds(armes);
  const effetsArmesEquipees = cartesArmes.map(effetsAccordesParArme).filter(Boolean);
  const effetsEpuises = effetsEpuisesPourEntite(carte, entite);
  const protectionActive = Boolean(entite.protection);
  const protectionLabel = protectionActive
    ? [entite.protection.contre].flat(Infinity).filter(Boolean)
      .map((couleur) => ELEMENT_LABELS[couleur] ?? couleur).join(' et ')
    : null;
  // Gel, poison, bouclier… : ceux d'après le combat visé, sinon ceux du moteur.
  const entiteVisible = apresCombat?.entite ?? entite;
  const gelee = !estSite && (entiteVisible.gelToursRestants ?? 0) > 0;
  const etatAction = !moba && !estSite && !reserveAscension && !ascensionSelection && cote === 'joueur'
    ? etatActionCreature(entite, { peutAttaquer: rpgPeutAttaquer(entite), actionLegale: pretAAgir === true, monTour: playerTurn }) : null;
  const armure = armureArme(entite);
  const atkVisible = apresCombat?.atk ?? entite.atk;
  const pvVisibles = apresCombat?.pv ?? entite.pv;
  const blessee = !estSite && pvVisibles < plafondSoinCreature(entite, entite.pvMax ?? carte?.def ?? entite.pv);
  // La prisonnière de la cale (Abordage) : sa fiche, pour la mini-face qui
  // se glisse sous le coin du capteur — on voit QUI est détenu, pas
  // seulement un losange de chaîne.
  const prisonniereCarte = entite.enCale ? cardById(entite.enCale.carteId) : null;
  // La valeur imprimée reste le point neutre : chaque statistique peut ainsi
  // signaler séparément un bonus (bleu clair) ou un malus (rouge). Pour la
  // défense, on compare la valeur réellement montrée — les PV restants.
  const classeAttaque = classeVariationStatCreature(atkVisible, carte?.atk);
  const classeDefense = classeVariationStatCreature(pvVisibles, carte?.def);
  const libelleAttaque = libelleVariationStatCreature(classeAttaque);
  const libelleDefense = libelleVariationStatCreature(classeDefense);
  const variationsStats = [
    libelleAttaque && `attaque ${libelleAttaque}`,
    libelleDefense && `défense ${libelleDefense}`,
  ].filter(Boolean).join(', ');
  const annonceVariationsStats = variationsStats
    ? `, ${variationsStats}`
    : actionFx?.statsUp ? ', attaque ou défense augmentée' : '';
  const activation = carte?.activation;
  const activationRechargeToursRestants = rpgActivationRechargeRestante(entite);
  const activationEpuisee = Boolean(activation && activationRechargeToursRestants > 0);
  const activationEnAttente = Boolean(activation && !rpgEstEffetReponse(carte) && rpgActivationAttendProchainTour(entite));
  const activationDescriptionRecharge = activationEpuisee
    ? `${rpgEstEffetReponse(carte) ? 'Effet-réponse' : 'Effet activé'} en recharge : ${rpgTexteRechargeActivation(activationRechargeToursRestants)}`
    : null;
  const activationArme = armeCarte?.activation;
  const activationArmeRechargeToursRestants = rpgActivationArmeRechargeRestante(entite);
  const activationArmeEpuisee = Boolean(activationArme && activationArmeRechargeToursRestants > 0);
  const activationArmeDescriptionRecharge = activationArmeEpuisee
    ? `Effet de l’arme en recharge : ${rpgTexteRechargeActivation(activationArmeRechargeToursRestants)}`
    : null;
  const afficherBadgeActivationArme = Boolean(activationArme && (activationArme.niveauMinimum ?? 1) <= (armeCarte.niveauEvolution ?? 1));
  const afficherBadgeActivationCreature = Boolean(activation && (activation.niveauMinimum ?? 1) <= (carte.niveauEvolution ?? 1));
  const afficherBadgeCreature = afficherBadgeActivationCreature || Boolean(rpgEffetPassifMontre(carte, entite));
  // Les commandes sortent de la carte et de ses conteneurs rognés.
  const boutonEffetVisible = Boolean(!entite.attaquee && !entite.defensePreparee && !ascensionSelection && cote === 'joueur' && effetMenuOuvert
    && ((activation && onActiver && activationDispo) || actionsArme.length > 0 || onEnvoyerCimetiere || amelioration?.onAmeliorer || evolution?.onEvoluer || onDefendre));
  // Fermeture animée : quand les commandes se referment — une action choisie,
  // Échap, un clic ailleurs — le menu reste affiché le temps de son repli.
  // L'horloge vit ici et non dans `MenuActionsCreature` : le menu n'est monté
  // que le temps d'être vu, sinon chaque carte du plateau paierait ses crochets
  // et son portail à chaque rendu.
  const [menuEnSortie, setMenuEnSortie] = useState(false);
  const menuEtaitOuvertRef = useRef(boutonEffetVisible);
  useEffect(() => {
    const etaitOuvert = menuEtaitOuvertRef.current;
    menuEtaitOuvertRef.current = boutonEffetVisible;
    if (boutonEffetVisible) {
      setMenuEnSortie(false);
      return undefined;
    }
    if (!etaitOuvert) return undefined;
    setMenuEnSortie(true);
    const delai = window.setTimeout(() => setMenuEnSortie(false), DUREE_FERMETURE_MENU_ACTIONS);
    return () => window.clearTimeout(delai);
  }, [boutonEffetVisible]);
  const menuSortie = !boutonEffetVisible && menuEnSortie;
  const malInvocation = !estSite && rpgSouffreMalInvocation(entite);
  const [blockDropHover, setBlockDropHover] = useState(false);
  const [entreeEnCours, setEntreeEnCours] = useState(!entreeDifferee);
  const [lumiereEntree, setLumiereEntree] = useState(!entreeDifferee);
  const cardRef = useRef(null);

  useEffect(() => {
    // La carte adverse est déjà posée par le moteur, mais reste cachée pendant
    // le rituel. Son entrée doit commencer lorsqu'elle devient visible.
    if (entreeDifferee) {
      setEntreeEnCours(false);
      return undefined;
    }
    setEntreeEnCours(true);
    const timer = window.setTimeout(() => setEntreeEnCours(false), 620);
    return () => window.clearTimeout(timer);
  }, [entreeDifferee]);

  useEffect(() => {
    if (entreeDifferee) { setLumiereEntree(false); return undefined; }
    setLumiereEntree(true);
    const timer = window.setTimeout(() => setLumiereEntree(false), dureeAnimation(620));
    return () => window.clearTimeout(timer);
  }, [entreeDifferee]);

  const commencerGlisserBloqueur = (event) => {
    if (!canDragBlocker) {
      event.preventDefault();
      return;
    }
    event.dataTransfer?.setData(BLOCKER_DRAG_TYPE, entite.id);
    event.dataTransfer?.setData('text/plain', entite.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    onStartBlockerDrag?.(entite.id);
  };

  const survolerCibleBlocage = (event) => {
    if (!canReceiveBlocker) return;
    const types = Array.from(event.dataTransfer?.types ?? []);
    if (!types.includes(BLOCKER_DRAG_TYPE)) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    setBlockDropHover(true);
  };

  const quitterCibleBlocage = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setBlockDropHover(false);
  };

  const deposerBloqueur = (event) => {
    const bloqueurId = event.dataTransfer?.getData(BLOCKER_DRAG_TYPE);
    if (!canReceiveBlocker || !bloqueurId) return;
    event.preventDefault();
    event.stopPropagation();
    setBlockDropHover(false);
    onAssignBlocker?.(entite.id, bloqueurId);
  };

  // L’empreinte large réserve plusieurs cases, mais conserve la face normale.
  const artTable = cardArtSurTable(entite, 1).src;

  // Précharger les peintures des niveaux suivants dès que la créature arrive
  // sur le plateau. L’illustration est ainsi décodée avant le rituel.
  useEffect(() => {
    if (!carte?.evolution?.niveaux?.length || typeof Image === 'undefined') return undefined;
    const images = [];
    for (let niveau = 2; niveau <= carte.evolution.niveaux.length; niveau += 1) {
      const src = cardArtEntite({ carteId: entite.carteId, niveauEvolution: niveau, furieDeclenchee: false });
      if (!src) continue;
      const image = new Image();
      image.decoding = 'async';
      image.src = src;
      if (typeof image.decode === 'function') image.decode().catch(() => {});
      images.push(image);
    }
    return () => { images.length = 0; };
  }, [carte?.id, carte?.evolution?.niveaux?.length, entite.carteId]);
  const carteRendue = (
    <button
      ref={cardRef}
      type="button"
      data-prisonniere={entite.enCale?.carteId}
      className={[
        `rpg-card rpg-card--img rpg-card--elem-${carte?.element ?? 'sable'} rpg-card--type-${cardFrameType(carte)}`,
        cote === 'ennemi' ? 'rpg-card--ennemi' : 'rpg-card--equipe',
        entite.furieDeclenchee ? '' : cardFrameClass(carte),
        cardMotifClass(carte),
        // Défenseur imprimé ou reçu en cours de partie : repère de priorité.
        classeBouclier(carte, entite),
        carte?.kind === 'hero' ? 'rpg-card--legendaire' : '',
        !estSite && cardRarityInfo(carte).key === 'mythique' ? 'is-mythique-creature' : '',
        siteCube ? 'rpg-card--site' : '',
        lienActif ? 'is-lien-actif' : '',
        entite.envol ? 'is-envol' : '',
        entite.infiltration ? 'has-infiltration' : '',
        (entiteVisible.bouclier ?? 0) > 0 || entiteVisible.bouclierLumiere ? 'has-bouclier' : '',
        entiteVisible.bouclierLumiere ? 'has-bouclier-lumiere' : '',
        armes.length > 0 ? 'has-arme' : '',
        carte?.resonance ? 'has-resonance' : '',
        carte?.aura ? 'has-aura' : '',
        carte?.malediction ? 'has-malediction' : '',
        auraGarde ? 'has-garde' : '',
        gelee ? 'is-frozen' : '',
        active ? 'is-active' : '',
        selected ? 'is-selected' : '',
        selectedBlocker ? 'is-blocker-selected' : '',
        blocking ? 'is-blocking' : '',
        (entite.attaquee || entite.aActiveEffetCeTour || entite.defensePreparee) ? 'is-attacked is-action-effectuee' : '',
        declaredAttacker && !entite.attaquee && !entite.aActiveEffetCeTour ? 'is-declared-attacker' : '',
        !entite.defensePreparee && (pretAAgir ?? rpgPeutAttaquer(entite)) ? 'is-pret' : '',
        malInvocation ? 'is-summoning-sick' : '',
        blessee ? 'is-wounded' : '',
        entite.furieDeclenchee ? 'is-furie' : '',
        activationEpuisee ? 'is-activation-epuisee' : '',
        canTarget ? 'is-ciblable' : '',
        sacrificeTarget ? 'is-sacrifice-target' : '',
        reserveAscension ? 'rpg-ascension-reserve-card' : '',
        ascensionSelection?.eligible ? 'is-ascension-candidate' : '',
        ascensionSelection?.numero ? 'is-ascension-chosen' : '',
        sacrificeEnAnimation ? 'is-sacrifice-animating' : '',
        spellTarget ? 'is-spell-target' : '',
        coupRapideCible ? 'is-coup-rapide-cible' : '',
        porteeVisible ? 'is-a-portee' : '',
        canDragBlocker ? 'is-blocker-draggable' : '',
        blocking ? 'is-blocker-assigned' : '',
        draggedBlocker ? 'is-blocker-dragging' : '',
        canReceiveBlocker ? 'is-blocker-target' : '',
        blockDropHover ? 'is-blocker-target-hover' : '',
        entreeEnCours ? 'fx-enter' : '',
        entreeEnCours && atterrie ? 'est-atterrie' : '',
        actionFx?.type === 'attack' ? 'fx-lunge' : '',
        actionFx?.type === 'hit' ? 'fx-hit' : '',
        actionFx?.type === 'combat-impact' ? 'fx-combat-impact' : '',
        actionFx?.type === 'foudre' ? 'fx-foudre' : '',
        actionFx?.type === 'glow' ? 'fx-glow' : '',
        actionFx?.type === 'block' ? 'fx-block' : '',
        actionFx?.type === 'unblock' ? 'fx-unblock' : '',
        actionFx?.type === 'dodge' ? 'fx-dodge' : '',
        actionFx?.type === 'evolution' ? 'fx-evolution' : '',
        // L'éclat du soin vit dans ses propres calques (`EclatSoin`) : la carte
        // elle-même n'est pas animée, ses cinématiques `fx-*` restent libres.
        soin ? `is-healing is-healing--${varianteSoin(soin)}` : '',
        miss ? 'is-miss' : '',
        moba?.className ?? '',
      ].filter(Boolean).join(' ')}
      /* L'inclinaison latérale de combat reste distincte du léger relief 3D
         du plateau ; l'éventail, lui, n'appartient qu'à la main. */
      style={{
        // Quand la créature est en furie, l'illustration occupe tout l'espace :
        // aucun cadre ni bordure ne vient rogner la peinture pleine page.
        ...(entite.furieDeclenchee ? {} : cardFrameStyle(carte)),
        ...(caseEssai ? {
          '--case-essai': caseEssai,
          '--case-col': caseVisuelle ?? ((caseEssai - 1) % RPG_LIGNES_CASES) + 1,
          '--largeur-cases': largeurEntite(entite),
          '--largeur-visuelle': 6 * largeurEntite(entite),
        } : {}),
        ...rpgLumiereElementaire(carte),
        // Le bond d'attaque vise sa cible : la page a relevé le vecteur
        // attaquant → cible juste avant la résolution (`vecteursBondRef`).
        // Sans vecteur (PvP, déclaration adverse), la feuille garde le bond
        // droit devant.
        ...(actionFx?.type === 'attack' && Number.isFinite(actionFx.bondX) ? {
          '--rpg-bond-x': `${actionFx.bondX}px`,
          '--rpg-bond-y': `${actionFx.bondY}px`,
        } : {}),
        // Chaque créature avec Envol a sa propre durée de lévitation : la
        // feuille anime `translate`, `rotate` et `scale`, et cette durée lui
        // suffit pour que deux voisines ne battent jamais ensemble.
        ...(entite.envol ? { '--rpg-envol-duree': `${dureeVol(entite)}s` } : {}),
      }}
      data-case-essai={caseEssai ?? undefined}
      data-largeur-cases={caseEssai && largeurEntite(entite) > 1 ? largeurEntite(entite) : undefined}
      data-ligne={caseEssai ? ligneDeCase(caseEssai - 1) : undefined}
      data-combat-tilted={declaredAttacker ? 'true' : 'false'}
      data-entity-id={reserveAscension ? undefined : entite.id}
      data-ascension-reserve-card={reserveAscension ? carte?.id : undefined}
      data-ascension-material={ascensionSelection?.eligible ? entite.id : undefined}
      data-ascension-order={ascensionSelection?.numero || undefined}
      data-card-id={carte?.id}
      data-niveau-evolution={entite.niveauEvolution}
      data-defenseur-ciblage={statutDefenseur ?? undefined}
      data-apres-combat={apresCombat ? (apresCombat.meurt ? 'mort' : 'vivant') : undefined}
      data-glisse-attaque={glisseAttaque ? '' : undefined}
      aria-description={[etatAction?.description, decrireIssue(issueAttaque), auraGarde && 'Défenseur : ne peut pas attaquer', descriptionPrioriteDefenseur(statutDefenseur), descriptionAttractionDefenseur(attractionDefenseur), activationDescriptionRecharge, activationArmeDescriptionRecharge, activationEnAttente && 'Effet activé indisponible jusqu’au prochain tour de son camp'].filter(Boolean).join('. ') || undefined}
      data-soin={soin ? soin.montant : undefined}
      data-miss={miss ? 'true' : undefined}
      data-sort-bloque-bouclier={sortBloqueParBouclier ? 'true' : undefined}
      data-bouclier={(entite.bouclier ?? 0) > 0 ? entite.bouclier : undefined}
      data-bouclier-lumiere={entiteVisible.bouclierLumiere ? 'true' : undefined}
      data-armes={armes.length ? armes.join(' ') : undefined}
      data-apercu-entite={JSON.stringify({
        ...Object.fromEntries(['id', 'carteId', 'niveauEvolution', 'niveauStructure', 'coutBonusArme', 'coupCritique', 'atk', 'pv', 'malInvocation', 'rapidite', 'rapiditeAccordee', 'infiltration', 'clairvoyance', 'volDeVie', 'envol', 'coupRapide', 'defenseur', 'defenseurAccorde', 'defenseurSuspendu', 'silence', 'defenseurSuspenduProchainTour', 'volDeVieAccordeProchainTour', 'envolAccordeProchainTour', 'bonusDefAccordeProchainTour', 'provocation', 'prioriteAttaqueRapide', 'overkill', 'fauchage', 'esquive', 'esquiveChanceSite', 'arme', 'armes', 'contreAttaque', 'bouclier', 'bouclierEpuise', 'bouclierLumiere', 'protection', 'tenaciteDisponible', 'defensePreparee', 'blocage', 'poisonAccorde', 'poison', 'degradation', 'empecheAttaqueToursRestants', 'empecheBlocageToursRestants', 'furieDeclenchee', 'etourdissementToursRestants', 'gelToursRestants', 'heures', 'activationUtiliseeCeTour', 'activationUtiliseeMatch', 'activationRechargeToursRestants', 'activationArmeUtilisee', 'activationArmeRechargeToursRestants', 'brulure'].map((cle) => [cle, entite[cle]])),
        bouclierVisuel: Boolean(classeBouclier(carte, entite)), blessee, art: cardArtEntite(entite),
        compteursArme: entite.arme?.compteurs, armure: armure?.restant,
      })}
      data-etourdie={estEtourdie(entiteVisible) ? 'true' : undefined}
      data-furie-declenchee={entite.furieDeclenchee ? 'true' : undefined}
      data-furie-atk={entite.furieDeclenchee ? entite.atk : undefined}
      data-furie-def={entite.furieDeclenchee ? entite.pv : undefined}
      data-effets-epuises={effetsEpuises.length ? effetsEpuises.join(' ') : undefined}
      data-tutorial-target={tutorialTarget}
      disabled={ascensionSelection ? !ascensionSelection.cliquable : moba?.disabled}
      title={moba?.title}
      draggable={ascensionSelection ? false : moba?.draggable ?? canDragBlocker}
      onPointerDown={ascensionSelection ? undefined : moba?.onPointerDown}
      onPointerMove={(event) => rpgSurvolRelief(event, rpgAnimationsReduites())}
      onPointerLeave={(event) => rpgEffacerRelief(event.currentTarget)}
      onPointerCancel={(event) => rpgEffacerRelief(event.currentTarget)}
      onClick={ascensionSelection ? ascensionSelection.onChoisir : onClick}
      onMouseEnter={ascensionSelection ? undefined : (event) => onHoverCard?.(carte, event, armes)}
      onMouseLeave={onLeaveHoverCard}
      onFocus={ascensionSelection ? undefined : (event) => onHoverCard?.(carte, event, armes)}
      onBlur={onLeaveHoverCard}
      onDragStart={moba?.onDragStart ?? commencerGlisserBloqueur}
      onDragEnd={moba?.onDragEnd ?? (() => onEndBlockerDrag?.(entite.id))}
      onDragOver={survolerCibleBlocage}
      onDragLeave={quitterCibleBlocage}
      onDrop={deposerBloqueur}
      aria-haspopup={reserveAscension ? 'dialog' : undefined}
      aria-label={ascensionSelection?.label ?? (reserveAscension ? `Voir l’aperçu de ${nom}` : null) ?? moba?.ariaLabel ?? `${nom}, ${cardFaceTypeLine(carte)}, couleur ${carte?.element ?? 'inconnue'}${carte?.structure ? '' : `, coût ${carte?.cost ?? 0}`}${estSite ? carte.structure ? `, ne peut être ni attaquée ni détruite, niveau ${rpgNiveauStructure(entite)}${rpgNiveauStructure(entite) === rpgNiveauMaxStructure(carte) && rpgFaveurStructure(carte) ? `, bonus continu actif : ${rpgFaveurStructure(carte).texte}` : ''}` : (siteEveille ? `, site éveillé, ${entite.pv} PV, ne peut ni attaquer ni riposter` : `, site protégé occupant un emplacement du champ, ${carte.site?.pv ?? entite.pv} PV à son éveil`) : `, attaque ${entite.atk}, défense ${entite.pv}${armure ? `, dont ${armure.restant} d’armure` : ''}${annonceVariationsStats}`}${carte?.honneur ? `, Harakiri : à sa mort, inflige ${carte.honneur} dégât${carte.honneur > 1 ? 's' : ''} à une créature adverse au hasard, ou au sorcier adverse s’il n’y en a aucune` : ''}${carte?.resonance ? `, résonance ${resonanceGroupLabel(cardResonanceGroup(carte)).toLowerCase()} : ${carte.resonanceExclutSource ? 'seules les autres ' : 'toutes les '}créatures de type ${resonanceGroupLabel(cardResonanceGroup(carte))} des deux camps gagnent +${carte.resonance}/+${carte.resonanceDefense ?? carte.resonance}` : ''}${carte?.banniere ? `, bannière : chaque fois qu’un Samouraï du camp de la source attaque, il gagne +${carte.banniere.atk}/+${carte.banniere.def}` : ''}${carte?.aura?.type === 'buff-tribu' ? `, aura : les créatures adjacentes de type ${resonanceGroupLabel(carte.aura.tribu)} de votre camp gagnent +${carte.aura.atk}/+${carte.aura.def}` : carte?.aura?.type === 'buff-autres' ? `, aura : vos créatures adjacentes gagnent +${carte.aura.atk}/+${carte.aura.def}` : carte?.aura?.type === 'buff-element' ? `, aura : vos créatures ${ELEMENT_LABELS[carte.aura.element] ?? carte.aura.element} adjacentes gagnent +${carte.aura.atk}/+${carte.aura.def}` : ''}${(entite.butin ?? carte?.butin) ? ', Butin : toucher directement l’adversaire fait gagner 1 or à son contrôleur' : ''}${carte?.malediction ? `, malédiction : toutes les créatures adverses gagnent -1/-0 tant qu'elle est en jeu` : ''}${carte?.insaisissable ? ', le dédoublement : ne peut pas être prise en cale' : ''}${entite.enCale ? `, cale : détient ${entite.enCale.name} — la cale s’ouvre quand ${entite.name} quitte la table` : ''}${entite.coupRapide ? `, Attaque ciblée : peut frapper une créature adverse avant le combat et arrêter là son attaque ; elle peut viser le sorcier selon les règles du combat` : ''}${estDefenseur(entite) ? ', Défenseur : ne peut pas attaquer ; les attaques adverses sans Infiltration doivent le viser en priorité si possible, sauf s’il est À distance avec une mêlée devant lui' : ''}${(entite.rapidite ?? carte?.rapidite) || entite.rapiditeAccordee ? ', Rapidité : peut attaquer dès son arrivée, sauf au premier tour de la partie' : ''}${entite.nePeutPasAttaquer ? ', ne peut pas attaquer' : ''}${cartesArmes.length ? `, armes équipées : ${cartesArmes.map((arme) => arme.name).join(', ')}` : ''}${effetsArmesEquipees.length ? `, ${effetsArmesEquipees.join(', ')}` : ''}${carte?.regeneration ? `, Régénération : récupère ${carte.regeneration} PV au début de son tour, sans dépasser ses PV maximums ni réparer l’armure ; la Brûlure empêche le soin` : ''}${carte?.furtif ? ', Furtivité : détruite à la fin du tour où elle arrive en jeu' : ''}${entite.envol ? ', envol, ne peut être bloquée que par une créature avec envol' : ''}${entite.volDeVie ? ', vol de vie, son contrôleur gagne la moitié des dégâts qu’elle inflige en points de vie, arrondie à l’entier supérieur' : ''}${entite.infiltration ? ', infiltration, les effets activés, même alliés, ne peuvent pas la cibler tant qu’elle a Infiltration ; seules Infiltration et Clairvoyance peuvent la viser en combat ; elle frappe sans riposte sauf face à Clairvoyance et perd Infiltration dès la déclaration de sa première attaque ou l’utilisation d’un effet activé ou de réponse' : ''}${possedeClairvoyance(entite) ? ', clairvoyance, voit les infiltrés et empêche les attaques directes volantes' : ''}${entite.tenaciteDisponible ? ', tenacité : une fois par partie, quand elle meurt (sauf exilée ou sacrifiée), elle revient en jeu au prochain tour de son camp avec 1 de défense' : effetsEpuises.includes('tenacite') ? ', tenacité déjà utilisée' : ''}${activation ? `, ${rpgEstEffetReponse(carte) ? 'effet-réponse' : 'effet activé'} : ${texteActivation(carte)}` : ''}${activationDescriptionRecharge ? `, ${activationDescriptionRecharge}` : ''}${protectionActive ? `, bouclier de ${protectionLabel} : bloque le prochain effet de créature adverse de cette couleur` : ''}${!estSite && rpgChanceEsquive(entite) > 0 ? `, esquive : ${Math.round(rpgChanceEsquive(entite) * 100)} % de chance d’esquiver une attaque ou un effet de créature adverse` : ''}${entite.contreAttaque ? ', contre-attaque : quand une créature adverse la frappe à distance ou avec Attaque ciblée, ou la cible avec une capacité, elle lui inflige ses dégâts d’attaque ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse — même si elle a esquivé' : ''}${entite.defensePreparee ? `, en défense : +0/+2 jusqu’à la fin du tour adverse` : ''}${entite.attaquee ? `, engagée, elle se dégagera au début du prochain tour ${cote === 'ennemi' ? 'du sorcier' : 'du joueur'} ; elle ne peut pas être sacrifiée avant ce moment` : ''}${estEtourdie(entite) ? ', étourdie : aucune action possible jusqu’à la fin de son prochain tour' : ''}${gelee ? ', gelée : ne peut ni attaquer ni bloquer, aucune blessure infligée pendant ce combat' : ''}${entite.empecheAttaqueToursRestants > 0 ? ', ne peut pas attaquer jusqu’à la fin de son prochain tour' : ''}${entite.empecheBlocageToursRestants > 0 ? ', ne peut pas bloquer jusqu’à la fin de son prochain tour' : ''}${entite.poison?.toursRestants > 0 ? `, empoisonnée : perd 1 PV au début de ${entite.poison.toursRestants === 1 ? 'son prochain tour' : `ses ${entite.poison.toursRestants} prochains tours`}` : ''}${entite.degradation?.toursRestants > 0 ? `, dégradée : subit -1/-1 au début de ${entite.degradation.toursRestants === 1 ? 'son prochain tour' : `chacun de ses ${entite.degradation.toursRestants} prochains tours`}, sans descendre sous 1 PV ni 1 de défense` : ''}${entite.brulure ? ', brûlée : perd 1 PV au début de chacun de ses tours et ne peut plus être soignée' : ''}${entite.silence ? ', réduite au Silence jusqu’à son départ : capacités et bonus des effets neutralisés, équipement actif' : ''}${blessee ? ', blessée' : ''}${malInvocation ? ', mal d’invocation : ne peut pas attaquer avant le prochain tour de son camp, mais peut défendre' : ''}${entite.interditePremierTour ? ', premier tour : attaque indisponible' : ''}${entite.heures?.restants ? `, ${entite.heures.restants} compteur${entite.heures.restants > 1 ? 's' : ''} d’Heures sur ${estSite ? 'le site' : 'la créature'}` : ''}${entite.arme?.compteurs ? `, ${entite.arme.compteurs} compteur${entite.arme.compteurs > 1 ? 's' : ''} de sable sur son arme` : ''}${entite.bouclier ? ', bouclier : bloque le prochain effet de créature adverse qui l’atteint' : ''}${effetsEpuises.includes('bouclier') ? ', bouclier tombé' : ''}${blocking ? ', bloqueur assigné, flèche jaune vers son attaquant' : ''}${canDragBlocker ? ', bloqueur disponible, glisser sur une créature attaquante' : ''}${selectedBlocker ? ', bloqueur sélectionné, cliquez une créature attaquante pour lui assigner le blocage' : ''}${sortBloqueParBouclier ? ', ce bouclier bloquera le sort sélectionné puis se brisera' : ''}${spellTarget ? ', ciblée par le sort annoncé, lueur rouge' : ''}${coupRapideCible ? ', ciblée par une Attaque ciblée, lueur rouge' : ''}${sacrificeTarget ? ', sélectionner cette créature comme sacrifice d’invocation' : ''}${soin ? `, vient de regagner ${soin.montant} PV` : ''}${miss ? (miss.esquive ? ', esquive réussie' : ', attaque ratée (MISS)') : ''}`}
      aria-pressed={ascensionSelection ? Boolean(ascensionSelection.numero) : Boolean(selected || selectedBlocker)}
    >
      <span className="rpg-relief-ombre" aria-hidden="true" />
      {lumiereEntree && !entreeDifferee && !reserveAscension && <><span className="rpg-lumiere-invocation" aria-hidden="true" />{!estSite && !armeFx && <RpgPortailInvocation carte={carte} />}</>}
      <RpgLueurArme armes={armes} token={armeFx} />
      <RpgDepartArme effet={armeDepartFx} />
      <RpgEffetNefaste token={effetNefaste} />
      <RpgPrioriteDefenseur statut={statutDefenseur} />
      <RpgIssueAttaque issue={issueAttaque} />
      <RpgApresCombat etat={apresCombat} />
      {!estSite && <RpgSignalAction entite={entite} arrivee={malInvocation && !estEtourdie(entiteVisible)} />}
      {!estSite && <RpgContourDefenseur carte={carte} />}
      {actionFx?.type === 'evolution' && (
        <span
          className="rpg-card__evolution-fx"
          data-niveau-avant={actionFx.niveauAvant}
          data-niveau-apres={actionFx.niveauApres ?? entite.niveauEvolution}
          aria-hidden="true"
        >
          <RpgEvolutionToile key={`arriere-${actionFx.token}`} couche="arriere" niveau={actionFx.niveauApres ?? entite.niveauEvolution} cle={`${entite.id}-${actionFx.token}`} />
          <span key={actionFx.token} className="rpg-card__evolution-card">
            <span className="rpg-card__evolution-face rpg-card__evolution-face--recto" data-face="recto">
              <img src={actionFx.artAvant ?? artTable} alt="" />
              <RpgCadreCarte carte={carte} entite={{ ...entite, defenseur: false, niveauEvolution: actionFx.niveauAvant }} afficherActivation={false} table chrome={!reserveAscension} />
            </span>
            <span className="rpg-card__evolution-face rpg-card__evolution-face--verso" data-face="verso">
              <img src={actionFx.artApres ?? artTable} alt="" />
              <RpgCadreCarte carte={carte} entite={entite} afficherActivation={false} table chrome={!reserveAscension} />
            </span>
          </span>
          <RpgEvolutionToile key={`avant-${actionFx.token}`} couche="avant" niveau={actionFx.niveauApres ?? entite.niveauEvolution} cle={`${entite.id}-${actionFx.token}`} />
          <strong>NIVEAU {actionFx.niveauApres ?? entite.niveauEvolution}</strong>
        </span>
      )}
      <RpgAttractionDefenseur attraction={attractionDefenseur} />
      {lumiereEntree && !entreeDifferee && !reserveAscension && rpgEstLegendaire(carte) && <RpgEntreeLegendaire />}
      {actionFx?.impactVerifie && <RpgFissureImpact key={actionFx.token ?? actionFx.type} />}
      {siteCube ? (
        <span className="rpg-site-cube" data-site-carte={carte?.id} data-site-etape={rpgEtapeVisuelleSite(carte, entite)} data-site-derniere={carte?.site?.recompense === 'effets' && entite.heures?.restants === 1 ? 'true' : undefined} aria-hidden="true">
          <span className="rpg-site-cube__face">
            <img key={cardArtEntite(entite)} className="rpg-card__img--site-stage" src={cardArtEntite(entite)} alt="" />
            {/* L’énergie dit l’éveil d’un Site ; une Structure n’en a pas. */}
            {!carte?.structure && <span className="rpg-site-cube__energie" />}
          </span>
          {carte?.structure && <RpgCadreStructure carte={carte} entite={entite} />}
        </span>
      ) : <>
        <img key={artTable} className="rpg-card__img"
          src={artTable} alt="" aria-hidden="true" />
        <RpgCadreCarte carte={carte} entite={entite} afficherActivation={false} table chrome={!reserveAscension} />
      </>}
      {moba && <span className="moba__sr-only">{nom}</span>}
      {ascensionSelection?.eligible && <span className="rpg-ascension-material-mark" aria-hidden="true">
        <b>{ascensionSelection.numero || '+'}</b><span>Coût <strong>{ascensionSelection.cout}</strong></span>
      </span>}
      {sortBloqueParBouclier && <span className="rpg-card__avertissement-bouclier" aria-hidden="true">Sort bloqué</span>}
      {entite.furieDeclenchee && <VignetteFurie />}
      {((entiteVisible.bouclier ?? 0) > 0 || entiteVisible.bouclierLumiere) && (
        <EgideBouclier montant={entiteVisible.bouclier ?? 0} lumiere={Boolean(entiteVisible.bouclierLumiere)} />
      )}
      {protectionActive && (
        <EgideBouclier couleurs={[entite.protection.contre].flat(Infinity).filter(Boolean)} />
      )}
      {carte?.resonance ? <AuraOndes phase={phaseAura(entite)} /> : null}
      {carte?.aura ? <AuraOndes variante="aura" phase={phaseAura(entite)} /> : null}
      {/* La Malédiction projette le même sonar, en violet : la source du malus
          se lit à sa couleur, comme celle d'un bonus. */}
      {carte?.malediction ? <AuraOndes variante="malediction" phase={phaseAura(entite)} /> : null}
      {auraGarde ? <AuraOndes variante="garde" phase={phaseAura(entite)} /> : null}
      {/* Envol : un souffle de lumière traverse lentement la face, comme une
          aile qui passe — décalé lui aussi par entité. */}
      {entite.envol && (
        <span
          className="rpg-card__envol"
          style={{ '--rpg-envol-phase': `${(-phaseVol(entite) * SOUFFLE_ENVOL_DUREE).toFixed(2)}s` }}
          aria-hidden="true"
        >
          <span className="rpg-card__envol-souffle" />
        </span>
      )}
      {/* Infiltration : la carte devient un hologramme translucide qui
          « glitch » par salves (tranches décalées, aberration chromatique). */}
      {entite.infiltration && <RpgInfiltrationGlitch src={siteCube ? null : artTable} />}
      {blessee && <span className="rpg-card__blood" aria-hidden="true" />}
      {!estSite && <RpgAfflictionsVisuelles entite={entiteVisible} />}
      {!estSite && <RpgTicsAfflictions effets={ticsAfflictionsFx} />}
      {!estSite && <RpgRetourTenacite effet={retourTenaciteFx} />}
      {!estSite && <RpgEnvolTransition effet={envolTransitionFx} />}
      {!estSite && <RpgDegelVisuel entite={entite} />}
      {!estSite && <RpgDegagementVisuel entite={entite} />}
      {!estSite && <RpgFinPoisonVisuel entite={entite} />}
      {gelee && <span className="rpg-card__frost" aria-hidden="true">
        <span className="rpg-card__frost-ice" />
        <span className="rpg-card__frost-cracks" />
        <span className="rpg-card__frost-crystals" />
        <span className="rpg-card__frost-snow" />
        <span className="rpg-card__frost-shimmer" />
        <span className="rpg-card__frost-glow" />
      </span>}

      {/* Les marqueurs de créature se partagent le centre, entre coût et effets.
          Empilés s'ils coexistent, ils ne prennent pas la place des armes. */}
      {(entite.heures?.restants > 0 || entite.enCale) && (
        <span className="rpg-card__compteurs-creature" aria-hidden="true">
          {entite.heures?.restants > 0 && (
            <CompteurCarte type="heures" valeur={entite.heures.restants} />
          )}
          {entite.enCale && (
            <span className="rpg-card__compteur rpg-card__compteur--cale" data-compteur="cale" title={`Cale : ${entite.enCale.name}`}>
              <span>⛓</span>
            </span>
          )}
        </span>
      )}
      <header className="rpg-card__title">
        <ManaCost carte={carte} compact entite={entite} />
      </header>
      {/* L'élément de la carte, Site et Structure compris, en face du coût : une
          gemme par couleur dans le coin haut droit (`RpgElementCarte.jsx`). */}
      <RpgElementCarte carte={carte} />
      {/* Les icônes d'effets restent en haut à droite : le badge de capacité
          activée se trouve désormais au centre du bord inférieur. */}
      {!estSite && iconesEffets && (
        <IconesCarte
          carte={carte}
          entite={entite}
          effetsActives={defenseVisuelleFx}
          className="rpg-card-icones--colonne"
        />
      )}
      {activation && !estSite && (
        <RpgBadgeActivation carte={carte} entite={entite} rechargeToursRestants={activationRechargeToursRestants} className={afficherBadgeActivationArme ? 'rpg-card__effet-badge--duo-principal' : ''} decoratif indisponible={activationEnAttente || activationEpuisee} />
      )}
      {cartesArmes.map((arme, index) => (
        <span className="rpg-card__arme-medaillon" style={{ '--rpg-arme-index': index }} key={`${arme.id}-${index}`} aria-hidden="true">
          <img src={cardArt(arme)} alt="" draggable="false" />
        </span>
      ))}
      {!estSite && <RpgBadgeEffetPassif carte={carte} entite={entite} className={afficherBadgeActivationArme ? 'rpg-card__effet-badge--duo-principal' : ''} />}
      {afficherBadgeActivationArme && !estSite && (
        <RpgBadgeActivation carte={armeCarte} rechargeToursRestants={activationArmeRechargeToursRestants} className={afficherBadgeCreature ? 'rpg-card__effet-badge--arme-duo' : 'rpg-card__effet-badge--arme-seule'} decoratif indisponible={activationArmeEpuisee} />
      )}
        {estSite && <RpgPvSite carte={carte} entite={entite} pose />}
        {amelioration && <RpgCoffreStructure entite={entite} />}
        {amelioration && <RpgNiveauStructure entite={entite} ameliorable={Boolean(amelioration.onAmeliorer && !amelioration.refus)} />}
        {!estSite && (
          <footer className="rpg-card__foot" aria-label={`Attaque ${entite.atk}, défense ${entite.pv}${armure ? `, dont ${armure.restant} d’armure` : ''}${annonceVariationsStats}${entite.empecheAttaqueToursRestants > 0 ? ', ne peut pas attaquer jusqu’à la fin de son prochain tour' : ''}${entite.empecheBlocageToursRestants > 0 ? ', ne peut pas bloquer jusqu’à la fin de son prochain tour' : ''}${entite.poison?.toursRestants > 0 ? `, empoisonnée : perd 1 PV au début de ${entite.poison.toursRestants === 1 ? 'son prochain tour' : `ses ${entite.poison.toursRestants} prochains tours`}` : ''}${entite.degradation?.toursRestants > 0 ? `, dégradée : subit -1/-1 au début de ${entite.degradation.toursRestants === 1 ? 'son prochain tour' : `chacun de ses ${entite.degradation.toursRestants} prochains tours`}, sans descendre sous 1 PV ni 1 de défense` : ''}${entite.brulure ? ', brûlée : perd 1 PV au début de chacun de ses tours et ne peut plus être soignée' : ''}${entite.silence ? ', réduite au Silence jusqu’à son départ : capacités et bonus des effets neutralisés, équipement actif' : ''}${blessee ? ', blessée' : ''}`}>
            <span
              className={`rpg-card__stat--atk${classeAttaque ? ` ${classeAttaque}` : ''}`}
              data-stat-variation={classeAttaque === 'is-buffed' ? 'buff' : classeAttaque === 'is-debuffed' ? 'debuff' : undefined}
            >
              <CardStatIcon type="attack" attaqueCiblee={entite.coupRapide} distance={entite.distance} /><span className="rpg-stat-value">{atkVisible}</span>
            </span>
            <span
              key={`defense-${defenseVisuelleFx?.blocage ?? 0}`}
              className={`rpg-card__pt${defenseVisuelleFx?.blocage ? ' is-blocage-actif' : ''}${blessee ? ' is-wounded' : ''}${classeDefense ? ` ${classeDefense}` : ''}`}
              data-stat-variation={classeDefense === 'is-buffed' ? 'buff' : classeDefense === 'is-debuffed' ? 'debuff' : undefined}
              data-armure={armure ? armure.restant : undefined}
            >
              <CardStatIcon type="defense" /><span className="rpg-stat-value">{pvVisibles}</span>
            </span>
          </footer>
        )}
        {soin && <EclatSoin key={soin.token} montant={soin.montant} surCarte />}
        {bouclierFx && (
          <ImpactBouclier
            key={bouclierFx.token}
            montant={bouclierFx.montant}
            restant={bouclierFx.restant}
            lumiere={Boolean(bouclierFx.lumiere)}
            couleurs={bouclierFx.couleurs ?? []}
          />
        )}
        {miss && (
          <RpgMissVisuel key={miss.token} esquive={Boolean(miss.esquive)} />
        )}
        {!estSite && <RpgTexteEtat entite={entite} signaux={signauxTexte} tenacite={retourTenaciteFx} />}
        {critiqueFx && (
          <RpgCritiqueVisuel key={critiqueFx.token} />
        )}
      </button>
  );

  // La prisonnière et les cartes d'armes vivent derrière la créature, dans
  // une boîte de la taille d'une case. Les armes sont des boutons séparés :
  // leur consultation ne déclenche jamais l'action de combat du porteur.
  // Le statut Défenseur actuel masque l’attaque, y compris pour les anciennes
  // sauvegardes, mais pas pendant sa suspension temporaire.
  const menuActions = (boutonEffetVisible || menuSortie) && <MenuActionsCreature cardRef={cardRef} carte={carte} entiteId={entite.id} actionsArme={actionsArme} sortie={menuSortie} peutAttaquer={cibleAttaquePermiseDefenseur(entite) && !estEtourdie(entite) && !estSite && !entite.attaquee && !entite.mur && !carte?.mur && !entite.nePeutPasAttaquer && !carte?.nePeutPasAttaquer} onAttaquer={onAttaquerMenu ?? onClick} onActiver={activationDispo && activation && !rpgEstEffetReponse(carte) ? onActiver : null} onEnvoyerCimetiere={(estSite && !estEtourdie(entite) && !entite.attaquee && !rpgActivationAttendProchainTour(entite)) ? onEnvoyerCimetiere : null} amelioration={amelioration?.onAmeliorer ? amelioration : null} evolution={evolution?.onEvoluer ? evolution : null} onDefendre={onDefendre} defensePossible={defensePossible} onFermer={onFermerMenuEffet} />;
  const empreinte = caseEssai && largeurEntite(entite) > 1 && <span className="rpg-empreinte-large" aria-label={`Occupe ${largeurEntite(entite)} cases`} data-ligne={ligneDeCase(caseEssai - 1)} style={{ '--case-col': caseVisuelle ?? ((caseEssai - 1) % RPG_LIGNES_CASES) + 1, '--largeur-cases': largeurEntite(entite), '--largeur-visuelle': 6 * largeurEntite(entite) }} />;
  if (!prisonniereCarte && !cartesArmes.length && !empreinte) return <>{carteRendue}{menuActions}</>;
  return (
    <>
    {empreinte}
    <span
      className={`rpg-card-prison${cartesArmes.length ? ' rpg-card-avec-arme' : ''}${empreinte ? ' rpg-carte-large-mobile' : ''}`}
      style={caseEssai ? {
        '--case-essai': caseEssai,
        '--case-col': caseVisuelle ?? ((caseEssai - 1) % RPG_LIGNES_CASES) + 1,
        '--largeur-cases': largeurEntite(entite),
        '--largeur-visuelle': 6 * largeurEntite(entite),
      } : undefined}
      data-case-essai={caseEssai ?? undefined}
      data-largeur-cases={caseEssai && largeurEntite(entite) > 1 ? largeurEntite(entite) : undefined}
      data-ligne={caseEssai ? ligneDeCase(caseEssai - 1) : undefined}
    >
      {prisonniereCarte && <span className="rpg-card__prisonniere" aria-hidden="true">
        <span className="rpg-card__prisonniere-nom">{entite.enCale.name}</span>
        <img className="rpg-card__prisonniere-art" src={cardArt(prisonniereCarte)} alt="" /><RpgBadgeActivation carte={prisonniereCarte} />
        <span className="rpg-card__prisonniere-chaine">⛓</span>
      </span>}
      {armes.map((id, index) => {
        const arme = cardById(id);
        if (!arme) return null;
        const sable = index === 0 ? (entite.arme?.compteurs ?? 0) : 0;
        return <button type="button" className="rpg-card__arme-bouton" key={`${arme.id}-${index}`}
          style={{ '--rpg-arme-index': index }} data-card-id={arme.id} data-arme-equipee={arme.id}
          aria-label={`Voir l’arme ${arme.name}${sable > 0 ? `, ${sable} compteur${sable > 1 ? 's' : ''} de sable` : ''}`}
          title={`Voir ${arme.name}`} onClick={(event) => { event.stopPropagation(); onInspectWeapon?.(arme, event); }}>
          {sable > 0 && <span className="rpg-card__arme-compteurs" aria-hidden="true">
            {sable > 0 && <CompteurCarte type="sable" valeur={sable} />}
          </span>}
        </button>;
      })}
      {carteRendue}
    </span>

    {menuActions}
    </>
  );
}

function BlockerArrows({ tableRef, assignments, attaque = false, resolveTarget = null }) {
  const [layout, setLayout] = useState({ width: 0, height: 0, arrows: [] });
  const arrowCount = Object.values(assignments ?? {}).reduce((total, ids) => total + (ids?.length ?? 0), 0);

  useEffect(() => {
    if (!arrowCount) {
      setLayout((previous) => previous.arrows.length ? { width: 0, height: 0, arrows: [] } : previous);
      return undefined;
    }

    const update = () => {
      const table = tableRef.current;
      if (!table) return;
      const tableRect = table.getBoundingClientRect();
      const width = tableRect.width || table.clientWidth;
      const height = tableRect.height || table.clientHeight;
      if (!width || !height) return;

      const cards = [...table.querySelectorAll('[data-entity-id]')];
      const cibleSorcier = (camp) => elementVieSorcier(table, camp);
      const findCard = (id) => resolveTarget?.(table, id) ?? (id === '@sorcier' ? cibleSorcier('ennemi') : id === '@joueur' ? cibleSorcier('joueur') : cards.find((card) => card.dataset.entityId === id));
      const arrows = [];
      const point = (rect) => ({
        x: rect.left + rect.width / 2 - tableRect.left + table.scrollLeft,
        y: rect.top + rect.height / 2 - tableRect.top + table.scrollTop,
      });
      const cardGeometry = (card) => {
        const rect = card.getBoundingClientRect();
        const transform = window.getComputedStyle?.(card)?.transform ?? 'none';
        const matrixValues = transform.match(/^matrix(?:3d)?\(([^)]+)\)$/)?.[1]
          ?.split(',').map((value) => Number.parseFloat(value.trim()));
        const angle = matrixValues?.length >= 2
          ? Math.atan2(matrixValues[1], matrixValues[0])
          : 0;
        return {
          center: point(rect),
          width: card.offsetWidth || rect.width,
          height: card.offsetHeight || rect.height,
          angle,
        };
      };
      const edgePoint = (shape, dx, dy) => {
        const cos = Math.cos(shape.angle);
        const sin = Math.sin(shape.angle);
        const localX = cos * dx + sin * dy;
        const localY = -sin * dx + cos * dy;
        const length = Math.hypot(localX, localY) || 1;
        const ux = localX / length;
        const uy = localY / length;
        const scale = 1 / Math.max(Math.abs(ux) / Math.max(shape.width / 2, 1), Math.abs(uy) / Math.max(shape.height / 2, 1));
        const localEdgeX = ux * scale;
        const localEdgeY = uy * scale;
        return {
          x: shape.center.x + cos * localEdgeX - sin * localEdgeY,
          y: shape.center.y + sin * localEdgeX + cos * localEdgeY,
        };
      };
      const format = (value) => Number(value.toFixed(1));

      Object.entries(assignments ?? {}).forEach(([attackerId, blockerIds]) => {
        const attackerCard = findCard(attackerId);
        if (!attackerCard || !blockerIds?.length) return;
        const attackerShape = cardGeometry(attackerCard);
        const attackerCenter = attackerShape.center;
        blockerIds.forEach((blockerId, index) => {
          const blockerCard = findCard(blockerId);
          if (!blockerCard) return;
          const blockerShape = cardGeometry(blockerCard);
          const blockerCenter = blockerShape.center;
          const dx = attackerCenter.x - blockerCenter.x;
          const dy = attackerCenter.y - blockerCenter.y;
          const start = edgePoint(blockerShape, dx, dy);
          const end = edgePoint(attackerShape, -dx, -dy);
          const length = Math.hypot(dx, dy) || 1;
          const normalX = -dy / length;
          const normalY = dx / length;
          const spread = (index - (blockerIds.length - 1) / 2) * 18;
          const controlX = (start.x + end.x) / 2 + normalX * spread;
          const controlY = (start.y + end.y) / 2 + normalY * spread;
          const path = `M ${format(start.x)} ${format(start.y)} Q ${format(controlX)} ${format(controlY)} ${format(end.x)} ${format(end.y)}`;
          arrows.push({ key: `${attackerId}:${blockerId}`, path });
        });
      });

      setLayout((previous) => {
        const sameArrows = previous.arrows.length === arrows.length
          && previous.arrows.every((arrow, index) => arrow.key === arrows[index]?.key && arrow.path === arrows[index]?.path);
        return previous.width === width && previous.height === height && sameArrows
          ? previous
          : { width, height, arrows };
      });
    };

    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    const Observer = window.ResizeObserver ?? globalThis.ResizeObserver;
    const observer = Observer ? new Observer(update) : null;
    const table = tableRef.current;
    if (observer && table) {
      observer.observe(table);
      table.querySelectorAll('[data-entity-id], .rpg-wizard-plate, [data-scene-avatar]').forEach((card) => observer.observe(card));
      if (resolveTarget) Object.keys(assignments ?? {}).forEach((id) => {
        const target = resolveTarget(table, id);
        if (target) observer.observe(target);
      });
    }
    const frame = window.requestAnimationFrame?.(update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      observer?.disconnect();
      if (frame !== undefined) window.cancelAnimationFrame?.(frame);
    };
  }, [assignments, arrowCount, tableRef, attaque, resolveTarget]);

  if (!arrowCount) return null;
  return (
    <svg
      className={attaque ? 'rpg-attack-arrows' : 'rpg-blocker-arrows'}
      viewBox={`0 0 ${layout.width || 1} ${layout.height || 1}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      data-arrow-count={arrowCount}
    >
      <defs>
        <marker id={attaque ? "rpg-attack-arrow-tip" : "rpg-blocker-arrow-tip"} markerWidth="14" markerHeight="12" refX="11" refY="6" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M 0 0 L 12 6 L 0 12 Z" className={attaque ? "rpg-attack-arrow__tip" : "rpg-blocker-arrow__tip"} />
        </marker>
      </defs>
      {layout.arrows.map((arrow) => (
        <g key={arrow.key}>
          <path d={arrow.path} className={attaque ? "rpg-attack-arrow__glow" : "rpg-blocker-arrow__glow"} />
          <path d={arrow.path} className={attaque ? "rpg-attack-arrow__shaft" : "rpg-blocker-arrow__shaft"} markerEnd={attaque ? "url(#rpg-attack-arrow-tip)" : "url(#rpg-blocker-arrow-tip)"} />
        </g>
      ))}
    </svg>
  );
}

/**
 * La lumière commune aux surfaces foil du Sablier.
 *
 * Le reflet bouge avec l'angle de vue, au lieu de tourner tout seul. On pose
 * donc ici un seul angle, lu sur le curseur, que les surfaces foil partagent.
 * Les aperçus de cartes n'en portent pas : leur inclinaison 3D est indépendante
 * de cette lumière.
 *
 * Rien au doigt : là il n'y a pas de curseur, et le reflet n'a personne à suivre.
 */
function useLumiereCartes(actif = true) {
  useEffect(() => {
    if (!actif) return undefined;
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches) return undefined;
    const racine = document.documentElement;
    let frame = 0;
    let point = null;
    const appliquer = () => {
      frame = 0;
      if (!point) return;
      racine.style.setProperty('--rpg-foil-cx', `${point.x}%`);
      racine.style.setProperty('--rpg-foil-cy', `${point.y}%`);
    };
    const suivre = (event) => {
      if (event.pointerType === 'touch') return;
      // ±38 % : déplace franchement les reflets sans faire sortir les taches
      // des cartes du cadre.
      const x = ((event.clientX / Math.max(window.innerWidth, 1)) - 0.5) * 2;
      const y = ((event.clientY / Math.max(window.innerHeight, 1)) - 0.5) * 2;
      point = { x: (x * 38).toFixed(1), y: (y * 38).toFixed(1) };
      if (!frame) frame = window.requestAnimationFrame(appliquer);
    };
    window.addEventListener('pointermove', suivre, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', suivre);
      racine.style.removeProperty('--rpg-foil-cx');
      racine.style.removeProperty('--rpg-foil-cy');
    };
  }, [actif]);
}

export function HoverCardPreview({ carte, style = null, variante = '', cible = null, controls = null, panelRef = null, armes = [], furieDeclenchee = false, statsFurie = null, entite = null, effetsEpuises = [], surface = null, interactif = false, onPointerEnter = null, onPointerLeave = null, prisonniere = null, lienActif = false, faceSeulement = false, complement = null, motsClesSeuls = false }) {
  // Aperçu statique : aucun suivi du curseur ni boucle de mesure 3D.
  if (!carte) return null;
  carte = rpgCarteAuNiveau(rpgCarteEvolution(carte, entite), entite);
  const estCreature = carte.kind === 'creature' || carte.kind === 'hero';
  const estTerrain = carte.kind === 'terrain';
  // Les fiches illustrées montrent la peinture de Furie ; l'aperçu rapide
  // reste textuel. Tous indiquent les statistiques du moment. Sans valeurs
  // transmises, seule l'attaque reçoit le bonus imprimé.
  const estEnFurie = estCreature && Boolean(furieDeclenchee);
  const bonusFurie = Math.max(0, Number(carte.furie) || 0);
  const statFurie = (valeur, repli) => (valeur == null || valeur === '' || !Number.isFinite(Number(valeur)) ? repli : Number(valeur));
  const attaqueAffichee = entite?.atk ?? (estEnFurie ? statFurie(statsFurie?.atk, (carte.atk ?? 0) + bonusFurie) : carte.atk);
  const defenseAffichee = entite?.pv ?? (estEnFurie ? statFurie(statsFurie?.def, carte.def ?? 0) : carte.def);
  // Le type des créatures quitte la face des aperçus illustrés pour un
  // petit encart dessous. Les vignettes et les autres familles restent intactes.
  const ligneFamille = classeLigneFamille(carte);
  /* La règle originale reste sur la carte ; dans toutes les previews (survol,
     appui long, annonce, catalogue…), seule la partie non expliquée par une
     pastille jaune est répétée sous elle. Ceci vaut aussi pour les sorts et
     les armes, sans masquer leur cible, leur durée ou leurs effets annexes. */
  // L’état vivant prime sur la liste capturée à l’ouverture de l’aperçu :
  // une arme peut avoir été remplacée ou détruite entre-temps.
  const armesEquipees = estCreature
    ? (entite && ('arme' in entite || 'armes' in entite)
      ? armesPortees(entite).map(cardById).filter(Boolean)
      : armes.filter(Boolean))
    : [];
  const armeActivationApercue = armesEquipees.find((arme) => arme.activation) ?? null;
  const rechargeArmeApercue = entite ? rpgActivationArmeRechargeRestante(entite) : 0;
  const armeApercueEnRecharge = Boolean(armeActivationApercue && rechargeArmeApercue > 0);
  const volDeVieAccorde = armesEquipees.some((arme) => arme.donne?.volDeVie || arme.effet?.volDeVie);
  const conditionEmbuscade = conditionEmbuscadeCourtePourApercu(carte);
  const carteLecture = {
    ...carte,
    ...(volDeVieAccorde ? { volDeVie: true } : {}),
    ...(estCreature && rpgPossedeEffetEsquive(entite, carte, armesEquipees) ? { esquive: true } : {}),
    ...(entite?.coupCritique ? { coupCritique: entite.coupCritique } : {}),
    ...(entite?.defensePreparee ? { defensePreparee: true } : {}),
    ...(entite && estDefenseur(entite) ? { defenseurAccorde: true } : {}),
    ...(defenseurPerdu(entite) || estEnFurie ? { defenseurSuspendu: true } : {}),
  };
  const lectureBrute = effetsDetailles(carteLecture);
  // La pastille explique la mécanique ; le cadre doré est le seul endroit
  // où lire la condition propre à cette carte, sans répéter la même phrase.
  const lecture = conditionEmbuscade ? {
    ...lectureBrute,
    pastilles: lectureBrute.pastilles.map((pastille) => pastille.cle === 'reactionTourAdverse'
      ? { ...pastille, description: definitionPastille(pastille) }
      : pastille),
  } : lectureBrute;
  const aMotsClesExplicables = lecture.pastilles.some((pastille) => pastille.description);
  const lectureCourte = lectureCarte(carte, texteApercuSansDoublons(lecture, carte));
  const description = lectureCourte.texte;
  const descriptionLignes = partiesRegleSite(carte, description).flatMap((partie) => (
    partie.effetSite || carte.kind === 'site' ? [partie] : cardEffectLines(partie.texte).map((texte) => ({ texte, effetSite: false }))
  ));
  const effetsEpuisesActifs = [...new Set(effetsEpuises ?? [])]
    .filter((cle) => cle === 'tenacite' || cle === 'bouclier' || cle === 'activation');
  // L'état de recharge se lit sur l'entité ; l'ancien indicateur explicite
  // reste accepté pour les aperçus externes sans entité complète.
  const activationRechargeToursRestants = rpgActivationRechargeRestante(entite);
  const activationApercuEpuisee = effetsEpuisesActifs.includes('activation') || activationRechargeToursRestants > 0;
  const activationApercuEnAttente = Boolean(carte?.activation && !rpgEstEffetReponse(carte) && rpgActivationAttendProchainTour(entite));
  const toursRechargeApercu = activationRechargeToursRestants || (activationApercuEpuisee ? RPG_ACTIVATION_RECHARGE_TOURS : 0);
  const activationApercuEtat = activationApercuEpuisee
    ? `${rpgEstEffetReponse(carte) ? 'Effet-réponse' : 'Effet activé'} en recharge — ${rpgTexteRechargeActivation(toursRechargeApercu)}`
    : null;
  const effetsInactifsActifs = effetsFurieInactifs(carte, entite ?? (estEnFurie ? { ...carte?.furieGains, furieDeclenchee: true, pv: 1 } : null));
  const mentionsEffetsEpuises = [
    effetsEpuisesActifs.includes('tenacite') && 'Tenacité déjà utilisée',
    effetsEpuisesActifs.includes('bouclier') && 'Bouclier tombé',
    activationApercuEpuisee && activationApercuEtat,
    !activationApercuEpuisee && activationApercuEnAttente && 'Effet activé disponible au prochain tour de son camp',
  ].filter(Boolean);
  // La modification chiffrée que la carte inflige (-2/-2 pour la Lame de mer).
  const modifCarte = modificationStats(carte);
  const statsDejaExpliquees = lecture.pastilles.some((pastille) => pastille.cle === 'buff' || pastille.cle === 'debuff');
  // Fiche de lecture en partie : la carte porte déjà sa règle ; à côté d'elle,
  // seulement ses mots-clés et ceux que lui prêtent ses armes.
  const motsCles = motsClesSeuls
    ? [...(entite?.distance || (!entite && carte.distance) || /À distance/u.test(texteSurCarte(carte).motsCles ?? '') ? [PASTILLE_DISTANCE] : []), ...lecture.pastilles, ...armesEquipees.flatMap((arme) => effetsDetailles(arme).pastilles)]
      .filter((pastille, index, toutes) => pastille.description && toutes.findIndex((autre) => autre.cle === pastille.cle) === index)
    : [];
  const cotesMotsCles = repartirMotsCles(motsCles);
  // La face d'une Ascension ne dit pas quelles créatures sacrifier : l'aperçu l'écrit.
  const recetteAscension = motsClesSeuls && carte.ascension ? libelleRecetteAscension(carte) : null;
  const cibleAnnoncee = variante === 'annonce' ? cible : null;
  const cibleLabel = cibleAnnoncee?.nom ? `, cible ${cibleAnnoncee.nom}` : '';
  // La fiche du catalogue : la carte ouverte d'un clic, en grand. Elle se lit
  // comme une fiche de collection — sur-titre, nom, famille, couleur — là où
  // l'aperçu de jeu va droit au nom, au type, à la description et aux mots-clés.
  const estFiche = variante === 'catalogue';
  const estApercuRapide = variante === '';

  // La petite carte montre le nom et l'effet complet de chaque arme portée.
  // Ses bonus directs restent annoncés dans le libellé accessible de l'aperçu
  // (`effets d'équipement …`) : la fiche, elle, n'imprime plus que la carte.
  const effetsArmesEquipees = armesEquipees.map(effetsAccordesParArme).filter(Boolean);
  const prisonniereCarte = prisonniere && prisonniere.id !== carte.id ? prisonniere : null;
  const details = (
    <>
      {variante === 'annonce' && <span className="rpg-hover-card-preview__eyebrow">CARTE ANNONCÉE</span>}
      {estFiche && <span className="rpg-hover-card-preview__eyebrow">{surface ? `${surface} · ` : ''}{carteFamille(carte).toUpperCase()}</span>}
      <strong className="rpg-hover-card-preview__name">{carte.name}</strong>
      {(!estCreature || estApercuRapide) && <p className={`rpg-hover-card-preview__type${ligneFamille}`}>{cardFaceTypeLine(carte)}</p>}
      {estApercuRapide && (estCreature || (!estTerrain && carte.cost != null)) && (
        <p className="rpg-hover-card-preview__chiffres">
          {!estTerrain && !carte.structure && carte.cost != null && <span>Coût {rpgCoutCarteAffiche(carte, entite)}</span>}
          {estCreature && <><span>ATQ {attaqueAffichee}</span><span>DÉF {defenseAffichee}</span></>}
        </p>
      )}
      <PastillesCarte
        carte={carte}
        pastilles={lecture.pastilles}
        className="rpg-hover-card-preview__pastilles"
        effetsEpuises={effetsEpuisesActifs}
        effetsInactifs={effetsInactifsActifs}
      />
      {aMotsClesExplicables && (
        <small className="rpg-hover-card-preview__hint" aria-hidden="true">
          <span className="rpg-hover-card-preview__hint-souris">Survolez un mot-clé pour lire son effet</span>
          <span className="rpg-hover-card-preview__hint-tactile">Touchez un mot-clé pour lire son effet</span>
        </small>
      )}
      {conditionEmbuscade && (
        <p className="rpg-hover-card-preview__embuscade" data-condition-embuscade={carte.conditionEmbuscade}>
          <strong>Invocation spéciale</strong>
          <span>Condition : {conditionEmbuscade.map((morceau, index) => index % 2
            ? <b key={index}>{morceau}</b> : morceau)}.</span>
        </p>
      )}
      {descriptionLignes.length > 0 && (
        <div className="rpg-hover-card-preview__rules" aria-label="Effet">
          {descriptionLignes.map(({ texte, effetSite }, index) => (
            <span key={`${index}-${texte}`} className={effetSite ? 'rpg-hover-card-preview__site-effet' : undefined}>
              {effetSite && <strong>Dernière Heure</strong>}
              <RpgCardRules compact={false} carte={carte} text={texte} effetsEpuises={effetsEpuisesActifs} lienActif={lienActif} />
            </span>
          ))}
        </div>
      )}
      <RpgRegleDetails carte={carte} texte={lectureCourte.details} interactif={interactif || ['catalogue', 'appui-long', 'annonce'].includes(variante)} />
      {(estFiche || estApercuRapide) && <p className="rpg-hover-card-preview__color">{cardColorLine(carte)}</p>}
      {estEnFurie && (
        <p className="rpg-hover-card-preview__furie" data-furie-declenchee="true">
          Furie déclenchée — {attaqueAffichee}/{defenseAffichee}
        </p>
      )}
      {cibleAnnoncee && (
        <div className="rpg-spell-played__target rpg-hover-card-preview__target">
          {(cibleAnnoncee.illustrationUrl || cibleAnnoncee.illustrationId)
            ? <img src={cibleAnnoncee.illustrationUrl ?? cardArt(cibleAnnoncee.illustrationId)} alt="" />
            : <span className="rpg-spell-played__target-mark" aria-hidden="true">⌖</span>}
          <span><small>CIBLE</small><b>{cibleAnnoncee.nom}</b></span>
        </div>
      )}
      {armesEquipees.length > 0 && (
        <div className="rpg-hover-card-preview__weapons" role="group" aria-label="Armes équipées">
          {armesEquipees.map((arme, index) => (
            <figure className="rpg-hover-card-preview__weapon" data-arme-equipee={arme.id} key={`${arme.id}-${index}`}>
              <span className="rpg-hover-card-preview__weapon-art" aria-hidden="true">
                <img src={cardArt(arme)} alt="" />
                <RpgFaceCarte carte={arme} rechargeToursRestants={rechargeArmeApercue} activationIndisponible={armeApercueEnRecharge} />
              </span>
              <figcaption>
                <strong>{arme.name}</strong>
                {arme.text && arme.text !== '—' && <small><RpgCardRules carte={arme} aideInteractive={interactif || ['catalogue', 'appui-long', 'annonce'].includes(variante)} /></small>}
                {arme.activation && armeApercueEnRecharge && <small className="rpg-hover-card-preview__weapon-recharge">Effet de l’arme en recharge — {rpgTexteRechargeActivation(rechargeArmeApercue)}</small>}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      {prisonniereCarte && (
        <div className="rpg-hover-card-preview__weapons" role="group" aria-label="Créature en cale">
          <figure
            className="rpg-hover-card-preview__weapon rpg-hover-card-preview__prisonniere"
            data-creature-en-cale={prisonniereCarte.id}
          >
            <span className="rpg-hover-card-preview__weapon-art" aria-hidden="true">
              <img src={cardArt(prisonniereCarte)} alt="" /><RpgFaceCarte carte={prisonniereCarte} />
            </span>
            <figcaption>
              <small className="rpg-hover-card-preview__prisonniere-label">En cale</small>
              <strong>{prisonniereCarte.name}</strong>
              {prisonniereCarte.text && prisonniereCarte.text !== '—' && <small><RpgCardRules carte={prisonniereCarte} activationSeparee aideInteractive={interactif || ['catalogue', 'appui-long', 'annonce'].includes(variante)} /></small>}<RpgActivationDescription compact carte={prisonniereCarte} aideInteractive={interactif || ['catalogue', 'appui-long', 'annonce'].includes(variante)} />
            </figcaption>
          </figure>
        </div>
      )}
      <RpgActivationDescription compact carte={carte} entite={entite} rechargeToursRestants={toursRechargeApercu} epuisee={activationApercuEpuisee} enAttente={activationApercuEnAttente} className="rpg-hover-card-preview__activation" aideInteractive={interactif || ['catalogue', 'appui-long', 'annonce'].includes(variante)} />
      {carteEstArme(carte) && <p className="rpg-hover-card-preview__stats">Porteur : {signeBonus(bonusArme(carte)?.atk)} ⚔ <span>·</span> {signeBonus(bonusArme(carte)?.def)} 🛡</p>}
      {modifCarte && !carteEstArme(carte) && !statsDejaExpliquees && (
        <p className={`rpg-hover-card-preview__stats rpg-hover-card-preview__stats--modif${modifCarte.atk < 0 || modifCarte.def < 0 ? ' is-malus' : ' is-bonus'}`}>
          Statistiques : {signeStat(modifCarte.atk)} ⚔ <span>·</span> {signeStat(modifCarte.def)} 🛡
        </p>
      )}
      {complement}
    </>
  );
  // L'Abordage se lit dans les détails : la créature captive est montrée en
  // vignette, comme une arme portée, sans doubler la face principale.
  // Une carte posée reprend son état ; toutes les faces restent rectangulaires.
  const illustrationEcrite = estEnFurie ? cardArtFurie(carte) : (carte.evolution && entite?.carteId ? cardArtEntite(entite) : (entite?.art ?? cardArt(carte)));
  const face = (
    <div className={`rpg-hover-card-preview__empile${entite && armesEquipees.length > 0 ? ' has-arme' : ''}`}>
    <div
      className={`rpg-hover-card-preview__face ${estEnFurie ? 'is-furie' : cardFrameClass(carte)} ${cardMotifClass(carte)}${entite?.bouclierVisuel ? ' rpg-carte-bouclier' : ''}`}
      style={estEnFurie ? undefined : cardFrameStyle(carte)}
      data-etourdie={estEtourdie(entite) ? 'true' : undefined}
      data-furie-declenchee={estEnFurie ? 'true' : undefined}
      aria-hidden="true"
    >
      <img className="rpg-art-ecrit" src={cardArtEcrite(carte, illustrationEcrite)} alt="" loading={faceSeulement ? 'lazy' : undefined} />
      <RpgCadreCarte carte={carte} entite={entite} afficherActivation={false} chrome={!faceSeulement} afficherType={!estCreature || faceSeulement} />
      {estEnFurie && <VignetteFurie />}
      {entite && ((entite.bouclier ?? 0) > 0 || entite.bouclierLumiere) && <EgideBouclier montant={entite.bouclier ?? 0} lumiere={Boolean(entite.bouclierLumiere)} />}
      {entite?.protection && <EgideBouclier couleurs={[entite.protection.contre].flat(Infinity).filter(Boolean)} />}
      {entite && carte?.resonance && <AuraOndes phase={phaseAura(entite)} />}
      {entite && carte?.aura && <AuraOndes variante="aura" phase={phaseAura(entite)} />}
      {entite && carte?.malediction && <AuraOndes variante="malediction" phase={phaseAura(entite)} />}
      {entite && estDefenseur(entite) && <AuraOndes variante="garde" phase={phaseAura(entite)} />}
      {entite?.envol && <span className="rpg-card__envol" aria-hidden="true"><span className="rpg-card__envol-souffle" /></span>}
      {entite?.infiltration && <RpgInfiltrationGlitch src={cardArtEcrite(carte, illustrationEcrite)} />}
      {entite?.blessee && <span className="rpg-card__blood" aria-hidden="true" />}
      {entite && <RpgAfflictionsVisuelles entite={entite} />}
      {entite?.gelToursRestants > 0 && <span className="rpg-card__frost" aria-hidden="true">
        <span className="rpg-card__frost-ice" /><span className="rpg-card__frost-cracks" /><span className="rpg-card__frost-crystals" /><span className="rpg-card__frost-snow" /><span className="rpg-card__frost-shimmer" /><span className="rpg-card__frost-glow" />
      </span>}
      {entite?.heures?.restants > 0 && <span className="rpg-card__compteurs-creature" aria-hidden="true"><CompteurCarte type="heures" valeur={entite.heures.restants} /></span>}

      <ManaCost carte={carte} entite={entite} showElement={false} />
      <RpgElementCarte carte={carte} />
      {magieFamille(carte) && <SortSceau carte={carte} className="rpg-hover-card-preview__sceau" />}

      {/* Les effets de la carte, en pierres d'emblème sur le bord de la face —
          comme sur la carte qu'on survole, pour que l'aperçu dise d'un coup
          d'œil ce que la carte fait, avant même la liste des mots-clés. */}
      <IconesCarte
        carte={carteLecture}
        entite={entite}
        className="rpg-card-icones--colonne rpg-card-icones--apercu"
        effetsEpuises={effetsEpuisesActifs}
        effetsInactifs={effetsInactifsActifs}
      />
      {estCreature && carte.activation && (
        <RpgBadgeActivation carte={carte} entite={entite} rechargeToursRestants={toursRechargeApercu} className={armeActivationApercue && (carte.activation.niveauMinimum ?? 1) <= (carte.niveauEvolution ?? 1) ? 'rpg-card__effet-badge--duo-principal' : ''} decoratif indisponible={activationApercuEnAttente || activationApercuEpuisee} />
      )}
      {estCreature && armeActivationApercue && (
        <RpgBadgeActivation carte={armeActivationApercue} rechargeToursRestants={rechargeArmeApercue} className={carte.activation && (carte.activation.niveauMinimum ?? 1) <= (carte.niveauEvolution ?? 1) ? 'rpg-card__effet-badge--arme-duo' : 'rpg-card__effet-badge--arme-seule'} decoratif indisponible={armeApercueEnRecharge} />
      )}
      {estCreature && (
        <footer className="rpg-card__foot" aria-label={`Attaque ${attaqueAffichee}, défense ${defenseAffichee}`}>
          <span className={`rpg-card__stat--atk ${entite ? classeVariationStatCreature(attaqueAffichee, carte.atk) : ''}`}><CardStatIcon type="attack" attaqueCiblee={entite?.coupRapide ?? (carte.coupRapide || armesEquipees.some((arme) => arme.donne?.coupRapide || arme.effet?.coupRapide))} distance={entite?.distance ?? (carte.distance || armesEquipees.some((arme) => arme.donne?.distance || arme.effet?.distance))} /><span className="rpg-stat-value">{attaqueAffichee}</span></span>
          <span data-armure={entite?.armure ?? undefined} className={`rpg-card__pt${entite?.blessee ? ' is-wounded' : ''} ${entite ? classeVariationStatCreature(defenseAffichee, carte.def) : ''}`}><CardStatIcon type="defense" /><span className="rpg-stat-value">{defenseAffichee}</span></span>
        </footer>
      )}
      {carte.kind === 'site' && entite && <RpgPvSite carte={carte} entite={entite} />}
      {carteEstArme(carte) && (
        <span className="rpg-card__foot" aria-hidden="true">
          <span className="rpg-card__stat--atk"><CardStatIcon type="attack" /><span className="rpg-stat-value">{signeBonus(bonusArme(carte)?.atk)}</span></span>
          <span className="rpg-card__pt"><CardStatIcon type="defense" /><span className="rpg-stat-value">{signeBonus(bonusArme(carte)?.def)}</span></span>
        </span>
      )}
    </div>
    {estCreature && !faceSeulement && typeSurCarte(carte) && (
      <p className={`rpg-hover-card-preview__creature-type${ligneFamille}`} aria-label={`Type de créature : ${typeSurCarte(carte)}`}>
        {typeSurCarte(carte)}
      </p>
    )}
    </div>
  );
  // Le catalogue garde la même face (avec son type sur les petites vignettes), sans les détails :
  // cadre, statistiques, sceaux et tailles d'icônes ne peuvent plus diverger.
  if (faceSeulement) return face;
  return (
    <aside
      ref={panelRef}
      className={`rpg-hover-card-preview${variante ? ` rpg-hover-card-preview--${variante}` : ''} rpg-hover-card-preview--${carte.element} rpg-hover-card-preview--type-${cardFrameType(carte)} ${estEnFurie ? 'rpg-hover-card-preview--furie' : cardFrameClass(carte)}${estTerrain ? ' rpg-hover-card-preview--terrain' : ''}${interactif ? ' is-interactif' : ''}${estApercuRapide ? ' rpg-hover-card-preview--texte-seul' : ''}`}
      onPointerEnter={onPointerEnter ?? undefined}
      onPointerLeave={onPointerLeave ?? undefined}
      role={variante === 'annonce' ? 'group' : variante === 'graveyard' ? 'img' : 'tooltip'}
      aria-hidden={variante === 'graveyard' ? 'true' : undefined}
      data-effets-epuises={effetsEpuisesActifs.length ? effetsEpuisesActifs.join(' ') : undefined}
      data-effets-inactifs={effetsInactifsActifs.length ? effetsInactifsActifs.join(' ') : undefined}
      aria-label={`Aperçu de ${carte.name} : ${cardFaceTypeLine(carte)}${estTerrain || carte.cost == null ? '' : `, coût ${cardCostLabel(carte, entite)}`}${armesEquipees.length ? `, armes équipées ${armesEquipees.map((arme) => arme.name).join(', ')}` : ''}${effetsArmesEquipees.length ? `, effets d’équipement ${effetsArmesEquipees.join(', ')}` : ''}${description ? `, effet ${description}` : ''}${carte.activation ? `, ${rpgEstEffetReponse(carte) ? 'effet-réponse' : 'effet activé'} : ${texteActivation(carte)}` : ''}${mentionsEffetsEpuises.length ? `, ${mentionsEffetsEpuises.join(', ')}` : ''}${estEnFurie ? ', Furie déclenchée' : ''}${estCreature ? `, attaque ${attaqueAffichee}, défense ${defenseAffichee}` : ''}${modifCarte && !carteEstArme(carte) && !statsDejaExpliquees ? `, modifie les statistiques de ${signeStat(modifCarte.atk)} attaque et ${signeStat(modifCarte.def)} défense` : ''}${prisonniereCarte ? `, détient ${prisonniereCarte.name} en sa cale` : ''}${cibleLabel}`}
      style={{ ...style, ...(estEnFurie ? {} : cardFrameStyle(carte)) }}
    >
      {variante === 'annonce' ? (
        <div className="rpg-hover-card-preview__layout">
          {face}
          <div className="rpg-hover-card-preview__details-column">
            <div className="rpg-hover-card-preview__details" role="region" aria-label="Détails de la carte annoncée" tabIndex={0}>{details}</div>
            {controls}
          </div>
        </div>
      ) : motsClesSeuls ? (
        <>
          {face}
          {(motsCles.length > 0 || recetteAscension || complement || carte.structure) && (
            <div className="rpg-hover-card-preview__details rpg-mots-cles" data-dense={poidsMotsCles(motsCles) > 420 ? 'true' : undefined}>
              {(cotesMotsCles.gauche.length > 0 || recetteAscension) && <div className="rpg-mots-cles__cote rpg-mots-cles__cote--gauche">
                {recetteAscension && <div className="rpg-mots-cles__encadre rpg-mots-cles__recette" role="note"><b>Ascension</b><p>{recetteAscension}</p></div>}
                <DefinitionsMotsCles pastilles={cotesMotsCles.gauche} effetsEpuises={effetsEpuisesActifs} effetsInactifs={effetsInactifsActifs} />
              </div>}
              <div className="rpg-mots-cles__cote rpg-mots-cles__cote--droite">
                <DefinitionsMotsCles pastilles={cotesMotsCles.droite} effetsEpuises={effetsEpuisesActifs} effetsInactifs={effetsInactifsActifs} />
                <RpgNiveauxStructure carte={carte} entite={entite} />
                {complement}
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          {!estApercuRapide && face}
          <div className="rpg-hover-card-preview__details">{details}</div>
        </>
      )}
    </aside>
  );
}

/** L'aperçu au doigt : une seconde d'appui sur une carte la montre entière —
 * face illustrée comprise, comme la fiche — sur un volet sombre qui l'isole du
 * plateau. N'importe quel toucher — le volet ou le bouton — le referme. L'appui
 * long ne joue jamais la carte : c'est une consultation, pas une action. */
function ApercuCarteAppuiLong({ carte, armes = [], furieDeclenchee = false, statsFurie = null, entite = null, effetsEpuises = [], notesMoba = [], onFermer }) {
  const boutonFermerRef = useRef(null);
  const [coteOppose, setCoteOppose] = useState(null);
  // Le focus arrive sur « Fermer l'aperçu » sans faire défiler la page :
  // un `scroll` même minuscule interromptrait un appui long encore en cours —
  // ou aurait laissé passer le clic qui suit la levée du doigt et refermé le
  // volet à peine ouvert (`rpgLongPress.js`).
  // Sur téléphone en paysage, l'aperçu se décale vers la moitié opposée au
  // doigt (`data-apercu-cote`) pour que la main qui tient la carte ne masque
  // ni la carte source ni sa fiche de lecture.
  useEffect(() => {
    boutonFermerRef.current?.focus({ preventScroll: true });
    const source = typeof document !== 'undefined' ? document.querySelector('[data-apercu-source]') : null;
    const rect = source?.getBoundingClientRect?.();
    const largeurVue = typeof window !== 'undefined' ? (window.innerWidth || 0) : 0;
    if (rect && rect.width > 0 && largeurVue > 0) {
      const centreX = rect.left + rect.width / 2;
      setCoteOppose(centreX > largeurVue * 0.56 ? 'gauche' : centreX < largeurVue * 0.44 ? 'droite' : 'centre');
    } else {
      setCoteOppose(null);
    }
  }, [carte?.id]);
  if (!carte) return null;
  // Les notes se lisent à la suite de la règle, dans la même colonne.
  const notes = notesMoba.length > 0 && <aside className="moba__rule-note" aria-label="Adaptations MOBA"><strong>Règles MOBA — remplacent le texte imprimé si différent</strong>{notesMoba.map((note) => note.startsWith('Effet activé :') ? <RpgActivationNote key={note} note={note} /> : <p key={note}>{note}</p>)}</aside>;
  return (
    <div
      className="rpg-card-peek rpg-card-peek--lecture rpg-card-peek--centree"
      data-apercu-cote={coteOppose || undefined}
      role="dialog"
      aria-modal="true"
      aria-label={`Aperçu de ${carte.name}`}
      onClick={onFermer}
    >
      <div className="rpg-card-peek__backdrop" aria-hidden="true" />
      <div className="rpg-card-peek__panel">
        <HoverCardPreview carte={carte} armes={armes} furieDeclenchee={furieDeclenchee} statsFurie={statsFurie} entite={entite} effetsEpuises={effetsEpuises} variante="appui-long" complement={notes} motsClesSeuls />
      </div>
      <button type="button" ref={boutonFermerRef} className="rpg-btn rpg-btn--ghost rpg-card-peek__close" onClick={onFermer}>
        Fermer l’aperçu
      </button>
    </div>
  );
}

/** La fiche d'une carte : une carte **cliquée** s'ouvre en grand sur le même
 * volet sombre que l'appui long — l'illustration entière dans son cadre
 * d'élément, puis le nom, la famille, la couleur, le coût, les mots-clés en
 * pastilles (chacun ouvre sa description au survol) et les statistiques. Elle
 * est née au catalogue, où le clic l'ouvre depuis toujours, et c'est aussi
 * elle que le **clic droit** ouvre partout
 * ailleurs dans le jeu (`surMenuContextuel`) : la table du duel, la liste d'un
 * deck, le guide. Consulter ne joue rien : le clic ne touche ni aux filtres ni
 * à la grille, ne quitte pas l'onglet, et ne déclare aucune attaque. Le volet,
 * Échap ou le bouton Fermer referment la fiche.
 *
 * **Une carte, une fiche.** Le volet ne montre que la carte désignée — celle
 * qu'on a cliquée, ou celle qu'on a cliquée droit : pas de flèches sur les
 * côtés, pas de compteur, pas de balayage, rien à feuilleter. On y lit ce qu'on
 * a ouvert ; pour lire une autre carte, on ouvre la sienne.
 *
 * `surface` est le mot du sur-titre — l'écran qui a ouvert la fiche ; `armes`
 * sont celles que porte la créature ouverte, quand le duel les connaît. */
/**
 * La **vitrine** d'une illustration alternative : la peinture ancienne, en
 * plus petit, à côté de la carte qu'elle double.
 *
 * Elle dit d'où vient l'image et quoi en faire :
 *
 *   - **échelle d'XP** — verrouillée, elle annonce « Gagnez cette carte en
 *     montant au niveau N » et ne charge pas son image (une récompense ne se
 *     laisse pas deviner). Ouverte, elle se gagne à jamais et peut remplacer la
 *     peinture de la passe sur la carte ;
 *   - **boutique** — la devanture montre ce qu'elle vend, avec son prix en
 *     crédits ◈. L'achat se fait ici, d'un bouton, une seule fois ; le refus
 *     (solde court, déjà acquise) se dit sous le bouton, jamais par une
 *     alerte.
 *
 * Une illustration possédée — gagnée ou achetée — peut être **affichée sur la
 * carte** : c'est ce que le joueur a payé, il doit le voir en duel.
 */
function VitrineIllustration({
  carte, niveau = 1, portefeuille = null, credits = 0,
  possede = true, onAcheter = null, onBasculer = null, onPlaySfx = null,
}) {
  const alternative = alternativeDeCarte(carte?.id);
  const [retour, setRetour] = useState(null);
  if (!alternative) return null;
  const acquises = portefeuille?.illustrations?.achetees ?? [];
  const affichees = portefeuille?.illustrations?.affichees ?? [];
  const achetee = acquises.includes(carte.id);
  const gagnee = alternative.source === 'echelle' && niveau >= alternative.niveau;
  const ouverte = alternativeOuverte(alternative, niveau, acquises);
  const affichee = affichees.includes(carte.id);
  const manque = Math.max(0, (alternative.prix ?? 0) - (Number(credits) || 0));
  const acheter = () => {
    const resultat = onAcheter?.(carte.id);
    try { onPlaySfx?.(resultat?.ok ? 'select' : 'erreur'); } catch { /* silencieux */ }
    if (resultat?.ok) setRetour('achetee');
    else if (resultat?.raison === 'credits-insuffisants') setRetour('manque');
    else if (resultat?.raison === 'deja-acquise') setRetour('deja');
    else if (resultat?.raison === 'carte-non-possédée') setRetour('non-possédée');
    else setRetour('refus');
  };
  const basculer = () => {
    const resultat = onBasculer?.(carte.id, { gagnee });
    try { onPlaySfx?.('menu'); } catch { /* silencieux */ }
    if (resultat?.ok) setRetour(resultat.affichee ? 'affichee' : 'retiree');
  };
  return (
    <aside
      className={`rpg-vitrine${ouverte ? ' is-open' : ''}`}
      data-vitrine={carte.id}
      data-vitrine-source={alternative.source}
      aria-label={`Illustration alternative de ${carte.name}`}
    >
      <div className="rpg-vitrine__art">
        {ouverte || alternative.source === 'boutique' ? (
          <img src={illustrationAlternativeUrl(alternative)} alt={`Illustration alternative — ${alternative.nom}`} />
        ) : (
          <span className="rpg-vitrine__sceau" aria-hidden="true">🔒</span>
        )}
        <span className="rpg-vitrine__source" aria-hidden="true">
          {alternative.source === 'echelle' ? `ÉCHELLE · NIVEAU ${alternative.niveau}` : 'BOUTIQUE'}
        </span>
      </div>
      <p className="rpg-vitrine__nom">{alternative.nom}</p>
      <p className="rpg-vitrine__carte">Peinture alternative de <b>{carte.name}</b></p>

      {alternative.source === 'echelle' && !ouverte ? (
        <p className="rpg-vitrine__promesse" data-vitrine-promesse={alternative.niveau}>
          Gagnez cette carte en montant au niveau <b>{alternative.niveau}</b>
          <small>Vous êtes niveau {niveau}.</small>
        </p>
      ) : null}

      {/*
        On n'achète pas la seconde peinture d'une carte qu'on n'a pas. La
        condition est portée jusqu'ici pour que le refus se *lise* — le bouton
        cède la place à une phrase — et la bourse la revérifie de son côté :
        l'écran n'est pas la seule garde.
      */}
      {!possede ? (
        <p className="rpg-vitrine__retour" role="status" data-vitrine-non-possessee={carte.id}>
          Vous ne possédez pas encore cette carte.
        </p>
      ) : null}

      {possede && alternative.source === 'boutique' && !achetee ? (
        <div className="rpg-vitrine__achat">
          <button
            type="button"
            className="rpg-btn rpg-btn--primary rpg-vitrine__bouton"
            data-vitrine-acheter={alternative.prix}
            onClick={acheter}
            disabled={manque > 0}
            aria-label={`Acheter l’illustration alternative de ${carte.name} pour ${creditsLisible(alternative.prix)} crédits`}
          >
            Acheter · {creditsLisible(alternative.prix)} ◈
          </button>
          <small className="rpg-vitrine__solde">
            {manque > 0
              ? `Il manque ${creditsLisible(manque)} ◈`
              : `Votre bourse : ${creditsLisible(credits)} ◈`}
          </small>
        </div>
      ) : null}

      {possede && ouverte ? (
        <div className="rpg-vitrine__pose">
          <button
            type="button"
            className="rpg-btn rpg-btn--ghost rpg-vitrine__bouton"
            data-vitrine-basculer={affichee ? 'retirer' : 'afficher'}
            onClick={basculer}
          >
            {affichee ? 'Revenir à la peinture de la passe' : 'Afficher sur la carte'}
          </button>
          <small className="rpg-vitrine__etat">
            {affichee ? 'Cette peinture habille la carte en duel.' : (gagnee ? 'Gagnée à l’échelle.' : 'Acquise à la boutique.')}
          </small>
        </div>
      ) : null}

      {retour === 'manque' ? (
        <p className="rpg-vitrine__retour" role="status" data-vitrine-retour="manque">Solde insuffisant — il manque {creditsLisible(manque)} ◈.</p>
      ) : null}
      {retour === 'achetee' ? (
        <p className="rpg-vitrine__retour is-ok" role="status" data-vitrine-retour="achetee">Illustration acquise — elle habille la carte.</p>
      ) : null}
      {retour === 'affichee' ? (
        <p className="rpg-vitrine__retour is-ok" role="status" data-vitrine-retour="affichee">Illustration affichée sur la carte.</p>
      ) : null}
      {retour === 'non-possédée' ? (
        <p className="rpg-vitrine__retour" role="status" data-vitrine-retour="non-possédée">Vous ne possédez pas encore cette carte.</p>
      ) : null}
      {retour === 'retiree' ? (
        <p className="rpg-vitrine__retour" role="status" data-vitrine-retour="retiree">La carte reprend sa peinture de la passe.</p>
      ) : null}
    </aside>
  );
}

/**
 * La fiche d'une carte, ouverte au clic (catalogue, collection, deck) ou au
 * clic droit sur la table du duel.
 *
 * C'est partout l'aperçu de la partie (`rpg-card-peek--centree`) : la carte au
 * centre, ses mots-clés définis de chaque côté.
 *
 * `avecVitrine` commande la vitrine de l'illustration alternative, et elle est
 * **coupée en jeu** : sur la table, la fiche sert à lire une carte avant de la
 * jouer, pas à faire ses achats. Le clic droit d'un duel n'affiche donc ni la
 * peinture alternative, ni son prix, ni le bouton d'achat, ni la bascule —
 * tout cela reste au catalogue, où la vitrine est chez elle. Un `false` ici
 * n'est pas un simple masquage : les rappels d'achat ne sont même pas reçus,
 * la fiche ne peut pas devenir une boutique par accident.
 */
function ApercuCarteCatalogue({
  carte, armes = [], furieDeclenchee = false, statsFurie = null, entite = null, effetsEpuises = [],
  prisonniere = null, surface = 'CATALOGUE', onFermer,
  niveau = 1, portefeuille = null, credits = 0, avecVitrine = true, possede = true,
  onAcheterIllustration = null, onBasculerIllustration = null, onAcheterCarte = null, onPlaySfx = null,
  clicDroit = null,
}) {
  const boutonFermerRef = useRef(null);
  const ficheRef = useRef(null);
  // Hors partie, la carte vient de l'album jusque dans la main. Sur la table,
  // la fiche ne sert qu'à lire : elle ne bouge pas.
  const carteEnMain = avecVitrine ? carte : null;
  const carteEnMainId = carteEnMain?.id ?? null;
  const rareteEnMain = carteEnMain ? cardRarityInfo(carteEnMain).key : null;
  useLayoutEffect(() => (carteEnMainId ? prendreEnMain(ficheRef.current, carteEnMainId, rareteEnMain) : undefined), [carteEnMainId, rareteEnMain]);
  // Le focus va au bouton Fermer sans faire défiler la grille : le catalogue
  // reste où le joueur l'avait laissé, et Échap referme depuis là.
  useEffect(() => {
    boutonFermerRef.current?.focus({ preventScroll: true });
  }, []);
  if (!carte) return null;
  return (
    <div
      ref={ficheRef}
      className="rpg-card-peek rpg-card-peek--catalogue rpg-card-peek--centree"
      role="dialog"
      aria-modal="true"
      aria-label={`Fiche de ${carte.name}`}
      data-catalogue-preview={carte.id}
      data-clic-droit={clicDroit ? 'true' : undefined}
      onClick={onFermer}
    >
      <div className="rpg-card-peek__backdrop" aria-hidden="true" />
      <div className="rpg-card-peek__duo">
        <div className="rpg-card-peek__panel">
          <HoverCardPreview carte={carte} variante="catalogue" armes={armes} furieDeclenchee={furieDeclenchee} statsFurie={statsFurie} entite={entite} effetsEpuises={effetsEpuises} prisonniere={prisonniere} surface={surface} motsClesSeuls />
        </div>
      </div>
      {/* Hors partie, l'illustration alternative et l'achat tiennent sous la
          carte : la fiche elle-même reste celle du jeu. */}
      <div className="rpg-card-peek__pied" onClick={(event) => event.stopPropagation()}>
        {avecVitrine ? (
          <VitrineIllustration
            carte={carte}
            niveau={niveau}
            portefeuille={portefeuille}
            credits={credits}
            possede={possede}
            onAcheter={onAcheterIllustration}
            onBasculer={onBasculerIllustration}
            onPlaySfx={onPlaySfx}
          />
        ) : null}
        {onAcheterCarte && <RpgCatalogueAchat key={carte.id} carte={carte} possede={possede} credits={credits} onAcheter={onAcheterCarte} onPlaySfx={onPlaySfx} />}
      </div>
      <div className="rpg-card-peek__bar">
        <button
          type="button"
          ref={boutonFermerRef}
          className="rpg-btn rpg-btn--ghost rpg-card-peek__close"
          onClick={(event) => { event.stopPropagation(); onFermer(); }}
        >
          Fermer la fiche
        </button>
      </div>
    </div>
  );
}

/* ── La carte du mulligan de la Conquête à trois voies ────────────────────────
   Le duel n'a plus de mulligan : l'étal le remplace. La carte se touche pour
   être mise de côté ; son texte se lit dans l'aperçu rapide. */
function CarteMulligan({ carte, index, selectionnee, nouvelle, onBasculer, afficherIcones = true, moba = false }) {
  if (!carte) return null;
  const estCreature = carte.kind === 'creature' || carte.kind === 'hero';
  const estArme = !moba && carteEstArme(carte);
  return (
    <button
      type="button"
      onClick={() => onBasculer(index)}
      className={[
        'rpg-mulligan__card',
        `rpg-mulligan__card--type-${cardFrameType(carte)}`,
        `rpg-mulligan__card--elem-${carte.element}`,
        cardFrameClass(carte),
        cardMotifClass(carte),
        // Le mulligan reste une carte rectangulaire normale, comme la main et
        // les aperçus : pas d'écusson avant la pose sur le plateau.
        selectionnee ? 'is-selected' : '',
        nouvelle ? 'is-new' : '',
      ].filter(Boolean).join(' ')}
      style={cardFrameStyle(carte)}
      data-card-id={carte.id}
      data-mulligan-index={index}
      aria-pressed={selectionnee}
      aria-label={`${carte.name} — ${cardFaceTypeLine(carte)}${carte.kind === 'terrain' || carte.cost == null ? '' : ` — coût ${cardCostLabel(carte)}`}${carte.text && carte.text !== '—' ? ` — ${texteCombatIndividuel(carte)}` : ''}${carte.activation ? ` — ${rpgEstEffetReponse(carte) ? 'effet-réponse' : 'effet activé'} : ${texteActivation(carte)}` : ''}${estCreature ? ` — attaque ${carte.atk}, défense ${carte.def}` : estArme ? ` — bonus d’arme ${bonusArmeTexte(carte)}` : ''} — ${selectionnee ? 'carte à changer, toucher pour la garder' : 'toucher pour la changer'}`}
    >
      <img className="rpg-mulligan__img" src={cardArt(carte)} alt="" aria-hidden="true" />
      <RpgCadreCarte carte={carte} table />
      <RpgBadgeEffetPassif carte={carte} />

      <ManaCost carte={carte} showElement={false} />
      <RpgElementCarte carte={carte} />
      {magieFamille(carte) && <SortSceau carte={carte} className="rpg-mulligan__sceau" />}
      {afficherIcones && <IconesCarte carte={carte} className="rpg-card-icones--colonne rpg-card-icones--main" />}

      {estCreature && (
        <footer className="rpg-card__foot rpg-mulligan__stats" aria-hidden="true">
          <span className="rpg-card__stat--atk"><CardStatIcon type="attack" attaqueCiblee={carte.coupRapide} distance={carte.distance} /><span className="rpg-stat-value">{carte.atk}</span></span>
          <span className="rpg-card__pt"><CardStatIcon type="defense" /><span className="rpg-stat-value">{carte.def}</span></span>
        </footer>
      )}
      {carte.kind === 'site' && <RpgPvSite carte={carte} />}
      {estArme && (
        <span className="rpg-mulligan__stats rpg-mulligan__stats--arme" aria-hidden="true">
          <span className="rpg-card__stat--atk"><CardStatIcon type="attack" /><span className="rpg-stat-value">{signeBonus(bonusArme(carte)?.atk)}</span></span>
          <span className="rpg-card__pt"><CardStatIcon type="defense" /><span className="rpg-stat-value">{signeBonus(bonusArme(carte)?.def)}</span></span>
        </span>
      )}
    </button>
  );
}

/** L'annonce accessible d'un sort joué, par l'un ou l'autre camp. Rien ne
 * s'affiche sur le plateau : la carte n'y est plus montrée en grand. */
function SpellAnnouncement({ annonce, camp = 'joueur', nomLanceur = null }) {
  const carte = cardById(annonce?.carteId);
  if (!carte) return null;
  const sorcier = camp === 'sorcier';
  const contre = Boolean(annonce.contre);
  // La vague d'un sort à écho (le Nuage de cendres) : au début du tour
  // suivant de son lanceur, l'annonce nomme la vague au lieu d'une magie qui partirait pour la première fois.
  const vague = Boolean(annonce.vague);
  const libelleAnnonce = contre
    ? `Contre : ${carte.name} défait ${annonce.cible.nom}.`
    : vague
      ? `Seconde vague : ${carte.name}. Cible : ${annonce.cible.nom}.`
      : `${nomLanceur ? `Magie de ${nomLanceur}` : sorcier ? 'Magie du sorcier' : 'Magie jouée'} : ${carte.name}. Cible : ${annonce.cible.nom}.`;
  // Un sort joué ne montre plus sa carte en grand, quel que soit son lanceur :
  // ses effets, ses cibles éclairées et le journal suffisent. L'annonce reste
  // dite aux lecteurs d'écran.
  return <span key={annonce.token} className="sr-only" role="status" aria-live="polite">{libelleAnnonce}</span>;
}

/** Les consignes de ciblage et de placement restent accessibles sans masquer le plateau.
 * Les autres actions conservent leur bandeau et leurs éventuels boutons. */
export function AnnonceActionJoueur({ invite, decalee = false }) {
  return (
    <div
      className={`rpg-annonce-action${decalee ? ' is-avec-annonce-tour' : ''}`}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {invite && (invite.ciblageVisuel
        ? <span key={invite.cle} className="sr-only">{invite.texte}</span>
        : <p key={invite.cle} className={`rpg-annonce-action__bandeau is-joueur${invite.classe ? ` ${invite.classe}` : ''}`}>
          <span className="rpg-annonce-tour__lamp" aria-hidden="true" />
          <strong>{invite.texte}</strong>
          {invite.action && <button type="button" className="rpg-annonce-action__choix" onClick={invite.action.onClick}>{invite.action.label}</button>}
          <span className="rpg-annonce-tour__lamp" aria-hidden="true" />
        </p>
      )}
    </div>
  );
}

/** Bandeau d'ouverture de tour : « Votre tour » / « Tour de l'adversaire ».
 *
 *  Purement informatif, il ne capte aucun geste (`pointer-events: none`) et
 *  s'efface tout seul après `RPG_ANNONCE_TOUR_DUREE` — valeur transmise à la
 *  feuille par `--rpg-annonce-tour-duree`, pour que le fondu de sortie et le
 *  retrait de l'élément finissent ensemble. La zone d'état existe même quand
 *  rien n'est annoncé : les lecteurs d'écran suivent alors chaque annonce
 *  (`aria-live`), chaque bandeau neuf portant sa propre clé. */
function AnnonceTour({ annonce }) {
  const joueur = annonce?.camp === 'joueur';
  return (
    <div
      className="rpg-annonce-tour"
      style={{ '--rpg-annonce-tour-duree': `${RPG_ANNONCE_TOUR_DUREE}ms` }}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {annonce && (
        <p key={annonce.token} className={`rpg-annonce-tour__bandeau is-${joueur ? 'joueur' : 'sorcier'}`}>
          <span className="rpg-annonce-tour__lamp" aria-hidden="true" />
          <strong>{joueur ? 'Votre tour' : 'Tour de l’adversaire'}{annonce.numeroTour != null ? ` · Tour ${annonce.numeroTour}` : ''}</strong>
          <span className="rpg-annonce-tour__lamp" aria-hidden="true" />
        </p>
      )}
    </div>
  );
}

// One public combat event, shared with the MOBA's paginated journal.
function CombatFeedEvent({ event }) {
  const killers = event.killers ?? [];
  return (
    <li className={`rpg-combat-feed__event${event.type === 'hit' ? ' is-hit' : event.type === 'prise' ? ' is-prise' : ' is-death'}`}>
      <div className="rpg-combat-feed__participants">
        {killers.length ? killers.slice(0, 2).map((killer) => (
          <span className="rpg-combat-feed__card" key={killer.id} title={killer.name}>
            <img src={cardArt(killer.carteId)} alt="" />
            <span>{killer.name}</span>
          </span>
        )) : <span className="rpg-combat-feed__cause">Effet de jeu</span>}
        <span className="rpg-combat-feed__arrow" aria-hidden="true">➜</span>
        <span className="rpg-combat-feed__card rpg-combat-feed__card--victim" title={event.victim.name}>
          <img src={cardArt(event.victim.carteId)} alt="" />
          <span>{event.victim.name}</span>
        </span>
        {event.type === 'death'
          ? <span className="rpg-combat-feed__skull" role="img" aria-label="détruite"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0c0 2.5-1.2 4-3 5v3H8v-3c-1.8-1-3-2.5-3-5Z"/><path d="M9 18v2h6v-2M9 11h.01M15 11h.01M11 15h2"/></svg></span>
          : event.type === 'prise'
            ? <span className="rpg-combat-feed__skull" role="img" aria-label="prise en cale"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7l-1.6 1.6"/><path d="M14 11a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.6-1.6"/></svg></span>
            : <span className="rpg-combat-feed__damage" role="img" aria-label={`${event.amount} dégâts`}>−{event.amount}</span>}
      </div>
    </li>
  );
}

/** Le journal visuel du duel — les échanges et morts récents, avec les cartes
 * impliquées —, dans l’esprit du journal de combat de MTG Arena, mais **replié
 * en onglet**. Il restait auparavant déplié en permanence dans l’angle
 * inférieur gauche : quatre événements, vignettes comprises, sur 286 × 154 px.
 * Au doigt (784 × 356), ce panneau recouvrait la plaque du sorcier joueur — la
 * vie, la main, le paquet, le cimetière — et la première carte de la main. Le
 * journal devient une capsule dans le coin libre de la table, qui ne dit que
 * les faits non lus ; le récit s’ouvre par-dessus le champ, sur demande, et
 * jamais dessous. */
export function CombatFeed({ events = [] }) {
  const evenements = Array.isArray(events) ? events : [];
  const panneauId = useId();
  const [ouvert, setOuvert] = useState(false);
  // L’identifiant du dernier fait lu : panneau ouvert, les événements qui
  // arrivent sont lus au fil de l’eau ; refermé, chacun rallume le badge.
  const [vuJusqua, setVuJusqua] = useState(null);
  const racineRef = useRef(null);
  const dernierId = evenements.length ? evenements[evenements.length - 1].id : null;
  useEffect(() => {
    if (ouvert) setVuJusqua(dernierId);
  }, [ouvert, dernierId]);
  // Le panneau se referme comme une infobulle : un toucher ailleurs sur la
  // table (le geste de jeu passe, lui, sans être avalé) ou Échap. L’onglet et
  // la croix restent les deux sorties évidentes.
  useEffect(() => {
    if (!ouvert) return undefined;
    const fermerHors = (event) => {
      if (!racineRef.current?.contains(event.target)) setOuvert(false);
    };
    const fermerEchap = (event) => {
      if (event.key === 'Escape') setOuvert(false);
    };
    document.addEventListener('pointerdown', fermerHors, true);
    window.addEventListener('keydown', fermerEchap);
    return () => {
      document.removeEventListener('pointerdown', fermerHors, true);
      window.removeEventListener('keydown', fermerEchap);
    };
  }, [ouvert]);
  if (!evenements.length) return null;
  const recentes = evenements.slice(-4).reverse();
  const indexVu = vuJusqua === null ? -1 : evenements.findIndex((evenement) => evenement.id === vuJusqua);
  const nonVus = indexVu < 0 ? evenements.length : evenements.length - indexVu - 1;
  const lu = nonVus > 0 ? `, ${nonVus} fait${nonVus > 1 ? 's' : ''} non lu${nonVus > 1 ? 's' : ''}` : '';
  return (
    <aside ref={racineRef} className={`rpg-combat-feed${ouvert ? ' is-open' : ''}`} aria-label="Journal des actions du duel">
      <button
        type="button"
        className="rpg-combat-feed__toggle"
        aria-expanded={ouvert}
        aria-controls={panneauId}
        aria-label={`${ouvert ? 'Fermer' : 'Ouvrir'} le journal du duel${lu}`}
        title="Journal du duel"
        onClick={() => setOuvert((etaitOuvert) => !etaitOuvert)}
      >
        <span className="rpg-combat-feed__crest" aria-hidden="true">⚔</span>
        <span className="rpg-combat-feed__label">Journal</span>
        {!ouvert && nonVus > 0 && (
          <span className="rpg-combat-feed__badge" key={nonVus} aria-hidden="true">{nonVus > 9 ? '9+' : nonVus}</span>
        )}
        <span className="rpg-combat-feed__chevron" aria-hidden="true" />
      </button>
      <div className="rpg-combat-feed__panel" id={panneauId} hidden={!ouvert}>
        <div className="rpg-combat-feed__heading">
          <span className="rpg-combat-feed__heading-icon" aria-hidden="true">⚔</span>
          <div className="rpg-combat-feed__heading-copy">
            <strong>Journal du duel</strong>
            <small>Derniers échanges</small>
          </div>
          <button type="button" className="rpg-combat-feed__close" onClick={() => setOuvert(false)} aria-label="Fermer le journal du duel">✕</button>
        </div>
        <ol className="rpg-combat-feed__list" aria-live="polite" aria-relevant="additions">
          {recentes.map((event) => <CombatFeedEvent key={event.id} event={event} />)}
        </ol>
      </div>
    </aside>
  );
}


/** La table posée avant le premier tirage, et le repli si un identifiant se perd. */
const PLATEAU_PAR_DEFAUT = plateauDeRepli();

// Durée du bandeau d'ouverture de tour — « Votre tour » / « Tour de
// l'adversaire » (voir `AnnonceTour`). La feuille de style reçoit cette valeur
// par `--rpg-annonce-tour-duree` : le fondu de sortie et le retrait du bandeau
// finissent donc ensemble. Le repli `1.5s` de la feuille ne sert qu'à une page
// sans React.
const RPG_ANNONCE_TOUR_DUREE = 1500;

// Le réglage sonore (musique et bruitages) reste mémorisé sur l'appareil ;
// au prochain passage, le son revient par défaut.
const RPG_SOUND_KEY = 'letsplay_sablier_sound_v1';
const RPG_SFX_VOLUME_KEY = 'letsplay_sablier_sfx_volume_v1';
const RPG_VOICE_VOLUME_KEY = 'letsplay_sablier_voice_volume_v1';
const RPG_MUSIC_VOLUME_KEY = 'letsplay_sablier_music_volume_v1';
function readRpgSoundPref() {
  try { return window.localStorage.getItem(RPG_SOUND_KEY) !== 'off'; } catch { return true; }
}
function writeRpgSoundPref(value) {
  try { window.localStorage.setItem(RPG_SOUND_KEY, value ? 'on' : 'off'); } catch { /* stockage indisponible */ }
}
function readRpgVolumePref(key, fallback = 1) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw === '') return fallback;
    return clampRpgVolume(raw);
  } catch { return fallback; }
}
function writeRpgVolumePref(key, value) {
  try { window.localStorage.setItem(key, String(clampRpgVolume(value))); } catch { /* stockage indisponible */ }
}

/**
 * Le palier qui sonne — `monteeNiveau`, posé par `useSablierBourse.js`.
 *
 * Deux visages, jamais les deux à la fois :
 *
 *   - **le paquet offert** : la même cérémonie qu'au Souk (`RpgBoosterOuverture`),
 *     montée par la page et non par l'écran du Souk, parce qu'un niveau tombe
 *     aussi en plein duel — et qu'une cérémonie `position: fixed` passe
 *     au-dessus de la table (`rpg-profil.css`) ;
 *   - **l'annonce seule** : quand le comptoir ne peut pas encore tirer, la dette
 *     reste au profil (`boostersDus`) et le joueur lit son niveau, sans paquet.
 *
 * Les cartes sont déjà rangées dans la collection avant l'affichage : fermer
 * l'onglet au milieu d'un retournement ne coûte rien, comme au Souk.
 */
function MonteeDeNiveau({ montee, profil, cardArt, onFermer, onPlaySfx }) {
  // La scène du niveau passe d'abord ; le paquet attend dessous, déjà monté.
  const [sceneVue, setSceneVue] = useState(null);
  if (!montee) return null;
  const scene = sceneVue !== montee.token && !rpgAnimationsReduites()
    ? <RpgNiveauScene key={`niveau-${montee.token}`} montee={montee} profil={profil} onPlaySfx={onPlaySfx}
        onSuite={() => { setSceneVue(montee.token); if (!montee.ouverture) onFermer?.(); }} />
    : null;
  if (montee.ouverture) {
    return (<>
      <RpgBoosterOuverture
        key={montee.token}
        ouverture={montee.ouverture}
        cardArt={cardArt}
        onFermer={onFermer}
        onPlaySfx={onPlaySfx}
      />
      {scene}
    </>);
  }
  if (scene) return scene;
  const dus = montee.dus ?? 0;
  return (
    <div className="rpg-niveau-toast" role="status" aria-live="polite" data-niveau-toast={montee.vers} data-niveau-dus={dus}>
      <span className="rpg-niveau-toast__glyphe" aria-hidden="true">{glypheEmbleme(profil)}</span>
      <strong>Niveau {montee.vers}</strong>
      <span>
        {dus > 0
          ? `${dus} paquet${dus > 1 ? 's' : ''} de palier ${dus > 1 ? 'vous attendent' : 'vous attend'} au comptoir`
          : 'la barre a monté'}
      </span>
      <button
        type="button"
        className="rpg-niveau-toast__fermer"
        onClick={() => { try { onPlaySfx?.('menu'); } catch {} onFermer?.(); }}
        aria-label="Fermer l’annonce du niveau"
      >
        ✕
      </button>
    </div>
  );
}

/**
 * La barre d'XP de l'écran de fin de duel — celle qui **monte**.
 *
 * Elle part du total d'avant la partie (`depart`) et rejoint celui du moment
 * (`arrivee`) en une seconde et demie : les cartes posées pendant le duel, puis
 * la victoire, puis le butin de la tour quand il tombe. Un palier franchi se
 * voit donc passer — la piste se remplit, se vide, le niveau s'incrémente — au
 * lieu d'apparaître d'un coup.
 *
 * La valeur affichée est **le seul état local** : le profil, lui, est déjà
 * écrit quand l'écran s'ouvre. Rien ici ne décide d'un gain, ni n'ouvre un
 * paquet : la barre raconte ce que `useSablierBourse.js` a versé.
 */
export function BarreXpFinDeDuel({ depart = 0, arrivee = 0, legende = null }) {
  const cible = Math.max(0, Math.floor(Number(arrivee) || 0));
  const base = Math.max(0, Math.min(cible, Math.floor(Number(depart) || 0)));
  const [valeur, setValeur] = useState(base);
  // La valeur réellement peinte, lisible dans le rappel de la trame suivante :
  // une cible qui bouge en cours de montée (la victoire arrive après la carte)
  // repart de là, jamais du début.
  const valeurRef = useRef(base);
  const trameRef = useRef(null);
  const blocRef = useRef(null);
  useEffect(() => {
    const depuis = valeurRef.current;
    if (depuis === cible) return undefined;
    const reduire = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduire || typeof requestAnimationFrame !== 'function') {
      valeurRef.current = cible;
      setValeur(cible);
      return undefined;
    }
    const distance = Math.abs(cible - depuis);
    const duree = Math.min(2200, Math.max(650, 380 + distance * 14));
    const horloge = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
    let debut = horloge();
    const pas = () => {
      // La fiche reste cachée le temps que l'avatar vaincu éclate : la barre
      // l'attend, sinon elle aurait fini de monter avant d'être vue.
      if (blocRef.current && window.getComputedStyle(blocRef.current).visibility === 'hidden') {
        debut = horloge();
        trameRef.current = requestAnimationFrame(pas);
        return;
      }
      const avance = Math.min(1, (horloge() - debut) / duree);
      // Départ franc, arrivée douce : l'œil suit le chiffre jusqu'au bout.
      const doux = 1 - (1 - avance) ** 3;
      const courante = Math.round(depuis + (cible - depuis) * doux);
      valeurRef.current = courante;
      setValeur(courante);
      if (avance < 1) trameRef.current = requestAnimationFrame(pas);
      else trameRef.current = null;
    };
    trameRef.current = requestAnimationFrame(pas);
    return () => {
      if (trameRef.current) cancelAnimationFrame(trameRef.current);
      trameRef.current = null;
    };
  }, [cible]);

  const barre = progressionDeXp(valeur);
  const gain = Math.max(0, cible - base);
  const niveauDepart = progressionDeXp(base).niveau;
  const palier = barre.niveau > niveauDepart;
  return (
    <div
      ref={blocRef}
      className="rpg-overlay__xp"
      data-xp-fin-de-duel
      data-xp-depart={base}
      data-xp-cible={cible}
      data-xp-valeur={valeur}
      data-xp-gain={gain}
    >
      {/* La montée change à chaque trame : elle ne s'annonce donc pas. Le
          lecteur d'écran reçoit une seule phrase, stable, avec le total. */}
      <span className="rpg-overlay__xp-annonce" role="status" aria-live="polite">
        {`+${xpLisible(gain)} XP — niveau ${barre.niveau}`}
        {palier ? ', un paquet s’ouvre' : ''}
      </span>
      <div className="rpg-overlay__xp-tete" aria-hidden="true">
        <span className={`rpg-overlay__xp-niveau${palier ? ' is-palier' : ''}`} data-xp-niveau={barre.niveau}>
          Niveau {barre.niveau}
        </span>
        <span className="rpg-overlay__xp-gain" data-xp-gain-ligne>
          ✦ +{xpLisible(gain)} XP
        </span>
      </div>
      {/* La piste est un `progressbar` complet ; le chiffre est écrit dessous,
          donc la montée ne passe jamais par la couleur seule (dossier 04, §6). */}
      <div
        className="rpg-overlay__xp-piste"
        role="progressbar"
        aria-valuenow={barre.into}
        aria-valuemin={0}
        aria-valuemax={barre.maximal ? barre.into : barre.need}
        aria-label={barre.maximal
          ? `Expérience : niveau ${barre.niveau}, niveau maximal atteint`
          : `Expérience : ${barre.into} XP sur ${barre.need} pour le niveau ${barre.niveau + 1}`}
        data-xp-percent={barre.percent}
        data-xp-restant={barre.reste}
      >
        <i style={{ width: `${barre.percent}%` }} />
      </div>
      <p className="rpg-overlay__xp-lecture" aria-hidden="true">
        {barre.maximal ? 'Niveau maximal' : `${xpLisible(barre.into)} / ${xpLisible(barre.need)} XP`}
        {palier ? ` — niveau ${barre.niveau} atteint, un paquet s’ouvre !` : ''}
      </p>
      {legende ? <p className="rpg-overlay__xp-legende" aria-hidden="true">{legende}</p> : null}
    </div>
  );
}

/**
 * L'illustration **alternative** d'une carte dans le catalogue — l'ancienne
 * peinture, gagnée à la barre d'XP (voir `rpgCardArtAlternatives.js`).
 *
 * Elle se montre **à côté** de la carte qu'elle double, sous sa fiche : ouverte,
 * c'est une vignette cliquable qui dit son nom ; fermée, c'est une tuile noire
 * qui annonce seulement le niveau où elle tombe. L'image verrouillée n'est
 * jamais chargée — une récompense ne se laisse pas deviner par une miniature
 * sombre.
 */
function CarteIllustrationAlternative({ carte, niveau, portefeuille = null, onPlaySfx, onOuvrirFiche = null }) {
  const alternative = alternativeDeCarte(carte.id);
  if (!alternative) return null;
  const acquises = portefeuille?.illustrations?.achetees ?? [];
  const gagnee = alternative.source === 'echelle' && alternative.niveau <= niveau;
  const achetee = acquises.includes(carte.id);
  const ouverte = alternativeOuverte(alternative, niveau, acquises);
  // L'échelle cache son image tant qu'elle n'est pas gagnée : une récompense ne
  // se laisse pas deviner par une miniature. La boutique, elle, montre ce
  // qu'elle vend — c'est une devanture — et met son prix en étiquette.
  const montreImage = alternative.source === 'boutique' || ouverte;
  return (
    <div
      className={`rpg-card-catalogue__alternative${ouverte ? ' is-open' : ''}${montreImage ? ' has-art' : ''}`}
      data-alternative={carte.id}
      data-alternative-source={alternative.source}
      data-alternative-niveau={alternative.niveau ?? undefined}
      data-alternative-prix={alternative.prix ?? undefined}
    >
      <button
        type="button"
        className={`rpg-card-catalogue__alternative-art${montreImage ? '' : ' is-locked'}`}
        onClick={() => {
          try { onPlaySfx?.('menu'); } catch { /* pas de son, pas de drame */ }
          onOuvrirFiche?.(carte);
        }}
        aria-label={alternative.source === 'boutique'
          ? `Illustration alternative de ${carte.name} — ${alternative.nom}, ${alternative.prix} crédits`
          : `Illustration alternative de ${carte.name} — ${alternative.nom}, à gagner au niveau ${alternative.niveau}`}
      >
        {montreImage ? (
          <img
            src={illustrationAlternativeUrl(alternative)}
            alt=""
            loading="lazy"
          />
        ) : (
          <span className="rpg-card-catalogue__alternative-lock" aria-hidden="true">🔒</span>
        )}
        {alternative.source === 'boutique' && !achetee ? (
          <span className="rpg-card-catalogue__alternative-prix" aria-hidden="true">
            {creditsLisible(alternative.prix)} ◈
          </span>
        ) : null}
        {ouverte ? (
          <span className="rpg-card-catalogue__alternative-tag" aria-hidden="true">
            {alternative.source === 'echelle' ? 'GAGNÉE' : 'ACQUISE'}
          </span>
        ) : null}
      </button>
      <p className="rpg-card-catalogue__alternative-legend">
        <span>{alternative.source === 'echelle' ? 'Illustration alternative — échelle d’XP' : 'Illustration alternative — boutique'}</span>
        <b>
          {ouverte
            ? alternative.nom
            : alternative.source === 'echelle'
              ? `Gagnez cette carte en montant au niveau ${alternative.niveau}`
              : `${alternative.nom} — ${creditsLisible(alternative.prix)} ◈`}
        </b>
      </p>
    </div>
  );
}

/** Les écrans du menu qui se tiennent dans un lieu de Bab El. */
const LIEUX_DU_MENU = Object.freeze({
  catalogue: 'sablier-story/greffe.jpg',
  profil: 'sablier-story/decor-tour.jpg',
  tutoriels: 'sablier-story/decor-sables.jpg',
  parametres: 'sablier-story/decor-atelier.jpg',
});

function GameModeMenu({ bloqueAccueil = false, screen, selectedDeckId, onSelectDeck, onChangeScreen, onStartGame, onStartManaEssai, onStartTutorial, onStartCardGuide, onResumeGame, hasGame, progressionHistoire, onStartEtage, tourARouvrirId = null, onLireSceneConquete, onChoisirTourConquete, onResetConquete, sauvegardeHistoireOk, decksMaison, collection, exemplaires = null, statutSync, onEnregistrerDeckMaison, onSupprimerDeckMaison, onLeaveHoverCard, onOpenCardPreview, onPlaySfx, onJouerVoix = null, credits, aReclamer, quetes, onReclamerQuete, onRemplacerQuete, onReclamerCachet, onReclamerSemaine, onOuvrirPaquetCoffre = null, mobile = false, portefeuille, progression, ouverture, statutSyncBourse = statutSync, onReclamerLancement, onOuvrirBooster, onOuvrirCoffret, onAcheterCarteDirecte, onAcheterIllustration = null, onBasculerIllustration = null, onRafraichirEtal, onFermerOuverture, profil = null, barreXp = null, paquetsDePalierEnAttente = 0, nomCompte = null, onRenommerProfil = null, onChoisirEmbleme = null, onChoisirAvatar = null, onChoisirPlateau = null, onChoisirCadre = null, onChoisirTitre = null, decor3dActif = true, onToggleDecor3d, animReduite = false, onToggleAnimReduite, vitessesAnimation = RPG_VITESSES_ANIMATION, vitesseAnimation = 1, onChoisirVitesseAnimation, sonActif = true, onToggleSound, volumeSfx = 1, onChangeVolumeSfx, onToggleSfxMute, volumeVoix = 1, onChangeVolumeVoix, onToggleVoiceMute, volumeMusique = 1, onChangeVolumeMusique, onToggleMusicMute, desktopMode = false, desktopAccount = null, onSignOut, onCreerCompte = null }) {
  const onlineText = onlineModeText(useContext(LanguageContext)?.lang);
  const indicationsModes = rpgIndicationsModes(progressionHistoire);
  const offreActive = offreLancementActive(portefeuille);
  const [catalogueCouleur, setCatalogueCouleur] = useState('toutes');
  const [catalogueType, setCatalogueType] = useState('tous');
  const [catalogueRarete, setCatalogueRarete] = useState('toutes');
  const [catalogueCollection, setCatalogueCollection] = useState('toutes');
  const [catalogueCout, setCatalogueCout] = useState('tous');
  const [catalogueCapacite, setCatalogueCapacite] = useState('toutes');
  const [catalogueRecherche, setCatalogueRecherche] = useState('');
  const [filtresDeplies, setFiltresDeplies] = useState(false);
  const [openDeckId, setOpenDeckId] = useState(null);
  const [deckCouleur, setDeckCouleur] = useState('toutes');
  const [confirmation, setConfirmation] = useState(null);
  // Mode Tours (Conquête) : galerie puis détail d'une tour sélectionnée.
  const [tourLibreOuverteId, setTourLibreOuverteId] = useState(tourARouvrirId);
  const [choixTourDemande, setChoixTourDemande] = useState(0);
  const [chroniqueOuverte, setChroniqueOuverte] = useState(false);
  // La destination choisie s’ouvre sur l’Atlas immersif (Bab El directement
  // avant de débloquer l’expédition). Quitter le mode réarme le plein écran
  // sans écraser le choix de taille pendant la navigation des tours.
  const [cartePleinEcran, setCartePleinEcran] = useState(() => screen === 'tours');
  useLayoutEffect(() => { setCartePleinEcran(screen === 'tours'); }, [screen]);
  const [atlasMondeSauvage, setAtlasMondeSauvage] = useState(() => RPG_TOUR_SAUVAGE_TOURS.some(tour => tour.id === tourARouvrirId));
  // Pas de préférence persistante : chaque nouvelle entrée propose les deux
  // destinations. Un retour de combat reste cependant dans la tour concernée.
  const [carteConqueteChoisie, setCarteConqueteChoisie] = useState(() => Boolean(tourARouvrirId));
  useLayoutEffect(() => {
    if (screen !== 'tours') setCarteConqueteChoisie(false);
  }, [screen]);
  // Les deux atlas gardent leur sélection indépendamment : ouvrir l’expédition
  // ne change ni le dernier repère de Bab El ni ses routes historiques.
  const [derniereTour, setDerniereTour] = useState(() => {
    const id = lireDerniereTour();
    return RPG_STORY_TOURS.some((tour) => tour.id === id) ? id : null;
  });
  const [derniereTourMondeSauvage, setDerniereTourMondeSauvage] = useState(() => {
    const id = lireDerniereTour();
    return RPG_TOUR_SAUVAGE_TOURS.some((tour) => tour.id === id) ? id : RPG_TOUR_SAUVAGE_TOURS[0]?.id ?? null;
  });
  // La carte mémorise seulement l'ouverture effective d'une tour, jamais
  // sa simple consultation. Aucun identifiant de progression ne change.
  const ouvrirTourLibre = (id) => {
    if (!tourEstDebloquee(progressionHistoire, id)) return;
    enregistrerDerniereTour(id);
    if (RPG_TOUR_SAUVAGE_TOURS.some((tour) => tour.id === id)) setDerniereTourMondeSauvage(id);
    else setDerniereTour(id);
    setCarteConqueteChoisie(true);
    setAtlasMondeSauvage(RPG_TOUR_SAUVAGE_TOURS.some(tour => tour.id === id));
    setTourLibreOuverteId(id);
  };
  // La Tour de la semaine partage l’écran, sans entrer dans la progression.
  const tourSemaine = tourEstTerminee(RPG_TOUR_SEMAINE_PREREQUIS, progressionHistoire) ? tourDeLaSemaine() : null;
  const etagesSemaine = portefeuille?.etagesSemaine ?? [];
  const ouvrirTourSemaine = () => {
    play('select');
    onChangeScreen('tours');
    setCarteConqueteChoisie(true);
    setAtlasMondeSauvage(false);
    setTourLibreOuverteId(RPG_TOUR_SEMAINE_ID);
  };
  const bilanConquete = screen === 'tours' ? resumeConquete(progressionHistoire, portefeuille, RPG_CONQUETE_TOURS) : null;
  const bilanBabEl = screen === 'tours' ? resumeConquete(progressionHistoire, portefeuille, RPG_STORY_TOURS) : null;
  const bilanMondeSauvage = screen === 'tours' ? resumeConquete(progressionHistoire, portefeuille, RPG_TOUR_SAUVAGE_TOURS) : null;
  const expeditionDisponible = screen === 'tours' && tourEstTerminee('tour-des-souverains', progressionHistoire);
  useEffect(() => {
    if (screen !== 'tours' || !expeditionDisponible) setAtlasMondeSauvage(false);
  }, [screen, expeditionDisponible]);
  const choisirCarteConquete = (id) => {
    if (id !== 'bab-el' && (id !== 'monde-sauvage' || !expeditionDisponible)) return;
    play('select');
    setAtlasMondeSauvage(id === 'monde-sauvage');
    setCarteConqueteChoisie(true);
    setCartePleinEcran(true);
  };
  const revenirAuChoixCarte = expeditionDisponible ? () => {
    play('menu');
    setCarteConqueteChoisie(false);
    setCartePleinEcran(true);
  } : undefined;
  const [confirmerResetConquete, setConfirmerResetConquete] = useState(false);
  const [erreurResetConquete, setErreurResetConquete] = useState(false);
  const libreRef = useRef(null);
  const derniereTourLibreRef = useRef(null);
  // La suppression d'un deck maison se confirme en deux temps (jamais de `window.confirm`).
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  // L'atelier : `null` (fermé), `{ mode: 'nouveau' }`, `{ mode: 'edition', id }`
  // ou `{ mode: 'copie', deck }` — partir d'un deck du catalogue pour l'adapter.
  const [atelier, setAtelier] = useState(null);
  const ouvrirDeckDepuisBooster = (id) => {
    onFermerOuverture?.();
    onChangeScreen('decks');
    setAtelier(id && decksMaison.some(deck => deck.id === id) ? { mode: 'edition', id } : { mode: 'nouveau' });
  };
  const [partieRapideOuverte, setPartieRapideOuverte] = useState(false);
  const [partieRapideChoix, setPartieRapideChoix] = useState(null);
  const detailRef = useRef(null);
  const menuScrollRef = useRef(null);
  // L’onglet Messagerie porte la pastille du site : les messages non lus
  // d’abord, les demandes d’amis sinon — le détail est dans l’`aria-label`.
  // `?? {}` : sans fournisseur (vérifications jsdom), le contexte est inerte.
  const messagesContexte = useMessages() ?? {};
  const friendsContexte = useFriends() ?? {};
  const messagerieNonLus = messagesContexte.unreadTotal ?? 0;
  const messagerieDemandes = friendsContexte.pendingCount ?? 0;
  const messageriePastille = messagerieNonLus > 0 ? messagerieNonLus : messagerieDemandes;
  const play = (n) => { try { onPlaySfx?.(n); } catch {} };

  /* ── Les coffres de quêtes ──────────────────────────────
     Un coffre prêt s'ouvre d'un tap : le portefeuille verse les crédits **et**
     ouvre les paquets du coffre (cycle, semaine) sur-le-champ — les cartes sont
     écrites avant toute cérémonie, comme au Souk. La cérémonie des pièces passe
     alors devant, et « Voir les cartes » découvre le retournement qui attendait
     dessous. `paquets` compte ce qui a réellement été tiré : un comptoir fermé
     ne promet pas de cartes, et l'écran le dit. */
  const [coffreOuvert, setCoffreOuvert] = useState(null);
  const ouvrirUnCoffre = (coffre, verser) => {
    const gagne = verser?.();
    if (!gagne) return false;
    const paquets = coffre.paquets > 0 ? (onOuvrirPaquetCoffre?.(coffre.paquets, coffre.nom) ?? 0) : 0;
    setCoffreOuvert({ coffre, paquets });
    return true;
  };
  // Le coffre qui éclate est celui que l'accueil montrait : son métal suit le gain.
  const ouvrirCoffreQuete = (id) => {
    const coffre = coffreDeLaQuete(quetes, id);
    const genre = genreCoffre(metalPourGain(coffre?.credits));
    return coffre ? ouvrirUnCoffre({ ...coffre, genre: genre.id, nom: genre.nom }, () => onReclamerQuete?.(id)) : false;
  };
  // Les boosters des jalons ne sont offerts qu'au doigt : au bureau, le coffre
  // ne verse que ses crédits et n'annonce rien d'autre.
  const coffreJalon = (coffre) => (mobile ? coffre : { ...coffre, paquets: 0 });
  const ouvrirCoffreCycle = () => ouvrirUnCoffre(coffreJalon(vueDesCoffres(quetes).slots.find((slot) => slot.cle === 'cycle')), () => onReclamerCachet?.());
  const ouvrirCoffreSemaine = () => ouvrirUnCoffre(coffreJalon(vueDesCoffres(quetes).semaine), () => onReclamerSemaine?.());
  // La barre de l'onglet Profil : celle que le hook a déjà calculée, ou sa
  // recopie locale quand la page est montée sans lui (vérifications jsdom).
  // Un profil absent se lit « niveau 1, 0 XP » — l'onglet ne casse jamais.
  const barreOnglet = barreXp ?? progressionDeXp(profil?.xp ?? 0);
  const niveauOnglet = barreOnglet.niveau;
  const avatarOnglet = avatarDeProfil(profil);
  const resteOnglet = xpLisible(barreOnglet.reste);
  // L'onglet ne peut pas écrire ses chiffres : c'est l'`aria-label` qui les dit,
  // en une phrase — construite ici, hors du gabarit, pour qu'aucun retour à la
  // ligne d'indentation ne se glisse dans la lecture d'écran.
  const ariaOngletProfil = [
    `Profil du joueur — niveau ${niveauOnglet}`,
    barreOnglet.maximal
      ? 'niveau maximal atteint'
      : `${resteOnglet} XP avant le niveau ${barreOnglet.suivant}`,
    paquetsDePalierEnAttente > 0
      ? `${paquetsDePalierEnAttente} paquet${paquetsDePalierEnAttente > 1 ? 's' : ''} de palier à ouvrir`
      : null,
  ].filter(Boolean).join(', ');
  const compteDesktopLabel = desktopAccountName(desktopAccount);
  const deconnecterCompteDesktop = async () => {
    play('menu');
    try { await onSignOut?.(); } catch { /* la session locale est déjà coupée */ }
  };
  // Les huit préconstruits sont proposés avant les decks personnels, sans
  // transformer ni écraser les sauvegardes du coffret et de l'atelier.
  const decksTous = [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS, ...decksMaison];
  const selectedDeck = decksTous.find((deck) => deck.id === selectedDeckId) ?? decksMaison[0] ?? null;
  const playerDeck = deckSeJoue(selectedDeck, collection, exemplaires) ? selectedDeck : deckParDefaut(decksMaison, collection, exemplaires);
  // Le sorcier joue la Cour des Djinns — sauf si c'est le deck du joueur : il prend alors un autre deck.
  const opponentDeck = deckAdversePour(playerDeck);
  // Filtre par couleur de l'étagère : un deck écarté n'est pas dessiné et ne peut pas rester ouvert.
  const filtresCouleur = filtresCouleurDecks(decksTous);
  const decksVisibles = filtrerDecksParCouleur(decksTous, deckCouleur);
  // La liste des cartes n'existe qu'une fois un deck cliqué : `openDeck` reste nul
  // (et la liste n'est même pas calculée) tant que le joueur n'a rien ouvert.
  const openDeck = decksVisibles.find((deck) => deck.id === openDeckId) ?? null;
  const openJouable = openDeck ? deckSeJoue(openDeck, collection, exemplaires) : false;
  const openCards = openDeck ? deckCardList(openDeck) : [];
  // La liste se lit par familles : créatures, puis sorts, puis terrains. Une
  // famille sans carte ne s'affiche pas, et les totaux additionnent les
  // exemplaires (« ×4 » compte pour quatre cartes dans le deck).
  const openFamilles = openDeck
    ? RPG_DECK_FAMILLES
      .map((famille) => {
        const cartes = openCards.filter(({ carte }) => familleDeCarte(carte) === famille.id);
        return { ...famille, cartes, total: cartes.reduce((somme, { count }) => somme + count, 0) };
      })
      .filter((famille) => famille.cartes.length > 0)
    : [];
  const openValidation = openDeck
    ? (openDeck.maison ? rpgValiderDeckMaison(openDeck.cardIds, collection, exemplaires) : rpgValiderDeck(openDeck.cardIds))
    : { ok: false, raisons: ['Aucun deck ouvert.'] };
  // Le Catalogue est une encyclopédie : il montre vraiment toutes les cartes,
  // y compris les terrains et les cartes archivées hors du format de deck.
  // L’atelier, lui, conserve son filtre de jouabilité.
  const rechercheCatalogueNormalisee = catalogueRecherche
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('fr');
  const filtresCatalogueActifs = Boolean(rechercheCatalogueNormalisee)
    || catalogueCouleur !== 'toutes'
    || catalogueType !== 'tous'
    || catalogueRarete !== 'toutes'
    || catalogueCollection !== 'toutes'
    || catalogueCout !== 'tous'
    || catalogueCapacite !== 'toutes';
  // La recherche reste visible : seuls les choix rangés sont comptés.
  const nombreFiltresCatalogue = [catalogueCouleur, catalogueType, catalogueRarete, catalogueCollection, catalogueCout, catalogueCapacite]
    .filter((choix) => choix !== 'toutes' && choix !== 'tous').length;
  const reinitialiserFiltresCatalogue = () => {
    setCatalogueCouleur('toutes');
    setCatalogueType('tous');
    setCatalogueRarete('toutes');
    setCatalogueCollection('toutes');
    setCatalogueCout('tous');
    setCatalogueCapacite('toutes');
    setCatalogueRecherche('');
  };
  const cartesCatalogue = RPG_DUEL_CARDS.filter((carte) => {
    const colors = cardColors(carte);
    const couleurCorrespond = catalogueCouleur === 'toutes'
      || (catalogueCouleur === 'hybride' ? colors.length > 1 : colors.includes(catalogueCouleur));
    const rareteCorrespond = catalogueRarete === 'toutes' || cardRarityInfo(carte).key === catalogueRarete;
    const estPossedee = possedeCarte(collection, carte.id);
    const collectionCorrespond = catalogueCollection === 'toutes'
      || (catalogueCollection === 'possedees' ? estPossedee : !estPossedee);
    const cout = Number(carte.cost);
    const coutCorrespond = catalogueCout === 'tous'
      || (catalogueCout === 'terrain' ? carte.kind === 'terrain'
        : carte.kind !== 'terrain' && carte.cost != null && (catalogueCout === '0-2' ? cout <= 2
          : catalogueCout === '3-4' ? cout >= 3 && cout <= 4
            : cout >= 5));
    const texteCarte = [
      carte.name,
      carte.typeLine,
      carte.text,
      carte.element,
      ...colors,
      carteFamille(carte),
      cardRarityInfo(carte).label,
    ].filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
    const rechercheCorrespond = !rechercheCatalogueNormalisee || texteCarte.includes(rechercheCatalogueNormalisee);
    return couleurCorrespond
      && (catalogueType === 'tous' || carte.kind === catalogueType)
      && rareteCorrespond
      && collectionCorrespond
      && coutCorrespond
      && carteACapacite(carte, catalogueCapacite)
      && rechercheCorrespond;
  });
  // Fond de l'accueil « Jouer » : le désert lumineux sans personnages
  // (`public/sablier-accueil-desert-clair.jpg`) remplace le keyart sombre de Bab
  // El. Le voile reste dense à gauche pour la marque et les onglets, puis
  // s'efface : le ciel clair et les dunes doivent rester visibles. Les autres
  // écrans (Deck, Souk, Catalogue…) gardent leur keyart d'origine.
  const estAccueilJouer = screen === 'jouer';
  // Le catalogue, le profil, les leçons et les paramètres ont chacun leur lieu.
  const lieu = LIEUX_DU_MENU[screen];
  const fondMenu = lieu ?? (estAccueilJouer
    ? 'sablier-accueil-desert-clair.jpg'
    : 'sablier-de-bab-el-keyart.jpg');
  const voileMenu = lieu ? 'linear-gradient(180deg, rgba(9, 7, 10, .5), rgba(9, 7, 10, .8) 75%)' : estAccueilJouer
    ? 'linear-gradient(105deg, rgba(10, 11, 20, .78) 0%, rgba(10, 11, 20, .48) 48%, rgba(10, 11, 20, .16) 100%)'
    : 'linear-gradient(105deg, rgba(8, 7, 13, .80) 0%, rgba(8, 7, 13, .58) 48%, rgba(8, 7, 13, .40) 100%)';
  const menuBackground = `${voileMenu}, url("${import.meta.env.BASE_URL}${fondMenu}")`;
  // D'un onglet à l'autre, le nouvel écran glisse depuis le côté où il se range.
  const ecranPrecedentRef = useRef(screen);
  useLayoutEffect(() => {
    const avant = ecranPrecedentRef.current;
    ecranPrecedentRef.current = screen;
    if (avant === screen) return;
    const contenu = menuScrollRef.current?.querySelector('.rpg-mode-menu__content');
    const barre = contenu?.querySelector('.rpg-mode-menu__switch')?.getBoundingClientRect();
    entrerEcran(contenu?.querySelector(':scope > main'), sensDuPassage(avant, screen), Boolean(barre) && barre.height > barre.width);
  }, [screen]);
  // Quitter l'onglet Deck referme l'étagère et l'atelier : le prochain passage repart sans liste.
  useEffect(() => { if (screen !== 'decks') { setOpenDeckId(null); setAtelier(null); } }, [screen]);
  useEffect(() => { if (screen !== 'jouer') setPartieRapideOuverte(false); }, [screen]);
  useEffect(() => {
    if (!partieRapideOuverte) return;
    const onKey = (event) => { if (event.key === 'Escape') setPartieRapideOuverte(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [partieRapideOuverte]);
  // Quitter l'écran Tours / Conquête referme la tour libre ouverte : la galerie réapparaît.
  useEffect(() => { if (screen !== 'tours') setTourLibreOuverteId(null); }, [screen]);
  // L’entrée en Conquête repart en haut, même après une carte d’accueil située plus bas.
  useLayoutEffect(() => {
    if (screen === 'tours') menuScrollRef.current?.scrollTo?.({ top: 0, behavior: 'auto' });
  }, [screen]);
  // Scroll vers la tour libre ouverte comme pour le mode Histoire.
  useLayoutEffect(() => {
    if (screen !== 'tours') { derniereTourLibreRef.current = null; return; }
    if (tourLibreOuverteId) {
      derniereTourLibreRef.current = tourLibreOuverteId;
      const detail = libreRef.current?.querySelector('.rpg-story__detail');
      detail?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
      detail?.querySelector('.rpg-story__back')?.focus?.({ preventScroll: true });
    } else if (derniereTourLibreRef.current) {
      const carte = libreRef.current?.querySelector(`[data-conquete-selection="${derniereTourLibreRef.current}"]`) || libreRef.current?.querySelector(`[data-tour="${derniereTourLibreRef.current}"]`) || libreRef.current?.querySelector(`[data-tour-libre="${derniereTourLibreRef.current}"]`);
      carte?.focus?.({ preventScroll: true });
      carte?.scrollIntoView?.({ behavior: 'auto', block: 'nearest' });
    }
  }, [screen, tourLibreOuverteId]);
  // Le rail « Vos decks » s'efface dès qu'un deck s'ouvre : le boîtier cliqué
  // disparaît avec lui et le focus se perdrait. On le repose sur la fiche dont
  // « ✕ Fermer le deck » est la sortie, puis on l'amène à l'écran.
  useEffect(() => {
    const fiche = detailRef.current;
    if (!openDeckId || atelier || !fiche) return;
    if (document.activeElement === document.body) {
      fiche.querySelector('.rpg-deck-detail__close')?.focus?.({ preventScroll: true });
    }
    if (!fiche.scrollIntoView) return;
    if (fiche.getBoundingClientRect().top <= window.innerHeight * 0.55) return;
    const calme = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    fiche.scrollIntoView({ behavior: calme ? 'auto' : 'smooth', block: 'start' });
  }, [openDeckId, atelier]);
  // « Sélectionner » : le deck devient le deck de jeu (le parent le mémorise sur l'appareil).
  // Ouvrir un boîtier, lui, ne fait que montrer la liste de ses cartes.
  const choisirDeck = (deck) => {
    if (!deckSeJoue(deck, collection, exemplaires) || deck.id === playerDeck?.id) return;
    setConfirmation({ deckId: deck.id, enregistre: onSelectDeck(deck.id) === true });
  };
  // Jouer avec un deck en fait le deck de jeu ; le duel démarre avec lui sans attendre le rendu.
  const jouerAvec = (deck) => {
    if (!deckSeJoue(deck, collection, exemplaires)) return;
    onSelectDeck(deck.id);
    onStartGame(deck.id);
  };
  const changerCouleur = (couleur) => {
    setDeckCouleur(couleur);
    if (openDeck && !deckCorrespondCouleur(openDeck, couleur)) setOpenDeckId(null);
  };
  // L'enregistrement de l'atelier passe par le parent (casier + synchronisation) ;
  // succès : l'atelier se referme et l'étagère confirme sur le boîtier neuf.
  const enregistrerAtelier = (enregistrement) => {
    const resultat = onEnregistrerDeckMaison(enregistrement);
    if (resultat?.ok) {
      setAtelier(null);
      setConfirmation({ deckId: resultat.deck.id, enregistre: resultat.enregistre === true });
      setOpenDeckId(resultat.deck.id);
    }
    return resultat;
  };

  return (
    <section
      ref={menuScrollRef}
      className={`rpg-mode-menu rpg-interface--modern rpg-mode-menu--${screen}${hasGame ? ' rpg-mode-menu--reprise' : ''}${screen === 'tours' && !tourLibreOuverteId ? ' rpg-mode-menu--conquete-galerie' : ''}${lieu ? ' rpg-mode-menu--lieu' : ''}`}
      inert={bloqueAccueil || undefined}
      data-motion-reduced={animReduite ? 'true' : undefined}
      style={{ backgroundImage: menuBackground }}
      // L'aperçu au survol est placé d'après la position de la carte au moment
      // du survol : dès que l'écran défile, il désignerait la mauvaise ligne.
      onScroll={onLeaveHoverCard}
    >
      <div className="rpg-mode-menu__content">
        <header className="rpg-mode-menu__header">
          {/* La marque reste en tête ; la navigation reste ancrée au bas de l'écran. */}
          <div className="rpg-mode-menu__brand">
            <button
              type="button"
              className="rpg-mode-menu__accueil"
              onClick={() => {
                play('menu');
                onChangeScreen('jouer');
                menuScrollRef.current?.scrollTo?.({ top: 0, behavior: 'auto' });
              }}
              title="Accueil — Jouer"
              aria-label="Accueil — Jouer"
            >
              <RpgModeIcon nom="accueil" />
            </button>
            <div className="rpg-mode-menu__brand-copy">
              <span className="rpg-mode-menu__eyebrow">DUEL TACTIQUE · ALGÉRIE FANTASTIQUE</span>
              <h1>Le <span>Sablier</span></h1>
              <p>Les portes de la ville attendent leur prochain gardien.</p>
            </div>
          </div>
          {/* Le jeu couvre tout l'écran, barre du site comprise : sans cette
              sortie, on ne quittait le Sablier qu'avec le bouton « retour » du
              navigateur. Un lien simple (pas de routeur) : la page se monte
              aussi hors `<BrowserRouter>` dans les vérifications jsdom.
              Dans la coque PC (`desktopMode`), la croix disparaît : elle menait
              à la liste des jeux du site, alors que la version installée EST le
              jeu — on y sort par la fenêtre, pas par une page web. */}
          {!desktopMode && (
            <a
              className="rpg-mode-menu__quitter"
              href={`${import.meta.env.BASE_URL}jeu`}
              onClick={() => play('menu')}
              title="Quitter le Sablier — retour aux jeux"
              aria-label="Quitter le Sablier — retour aux jeux"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </a>
          )}
          <nav className="rpg-mode-menu__switch" aria-label="Navigation du jeu">
            {/* Les neuf destinations restent accessibles dans la navigation persistante. */}
            <button
              type="button"
              className={screen === 'decks' ? 'is-active' : ''}
              aria-current={screen === 'decks' ? 'page' : undefined}
              aria-label="Deck"
              onClick={() => { play('menu'); onChangeScreen('decks'); }}
            >
              <span className="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--deck" aria-hidden="true">
                <RpgModeIcon nom="deck" />
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Deck</span>
            </button>
            {/* Le jeton de la bourse vit sur l'onglet du Souk : le solde ◈ et
                ce qui attend d'être réclamé sont lisibles sans ouvrir l'écran. */}
            <button
              type="button"
              className={`rpg-mode-menu__souk${screen === 'souk' ? ' is-active' : ''}`}
              aria-current={screen === 'souk' ? 'page' : undefined}
              aria-label={`Le Souk — ${credits} crédits${aReclamer > 0 ? `, ${aReclamer} à réclamer` : ''}${offreActive ? `, ${OFFRE_LANCEMENT.boosters} boosters offerts` : ''}`}
              data-souk-onglet={credits}
              onClick={() => { play('menu'); onChangeScreen('souk'); }}
            >
              <span className="rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--souk" aria-hidden="true">
                <img className="rpg-mode-menu__souk-piece" src={coffretSouk} alt="" draggable="false" />
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Souk</span>
              <span className="rpg-mode-menu__bourse-solde" data-souk-bourse={credits}>
                {creditsLisible(credits)}
              </span>
              {offreActive && <span className="rpg-mode-menu__souk-offert" aria-hidden="true">Offert</span>}
              {aReclamer > 0 && (
                <span className="rpg-mode-menu__bourse-pastille" data-souk-a-reclamer={aReclamer} aria-hidden="true">
                  {aReclamer}
                </span>
              )}
            </button>
            <button type="button" className={screen === 'catalogue' ? 'is-active' : ''} aria-current={screen === 'catalogue' ? 'page' : undefined} aria-label="Catalogue" onClick={() => { play('menu'); onChangeScreen('catalogue'); }}>
              <span className="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--catalogue" aria-hidden="true">
                <RpgModeIcon nom="catalogue" />
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Catalogue</span>
            </button>
            <button
              type="button"
              className={`rpg-mode-menu__progression${screen === 'progression' ? ' is-active' : ''}`}
              aria-current={screen === 'progression' ? 'page' : undefined}
              aria-label={`Progression d’XP — niveau ${niveauOnglet} (${barreOnglet.percent} %)`}
              data-progression-onglet={niveauOnglet}
              onClick={() => { play('menu'); onChangeScreen('progression'); }}
            >
              <span className="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--progression" aria-hidden="true">
                <RpgModeIcon nom="progression" />
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Progression</span>
              <span className="rpg-mode-menu__progression-xp" aria-hidden="true">{barreOnglet.percent}%</span>
              {paquetsDePalierEnAttente > 0 && (
                <span className="rpg-mode-menu__progression-pastille" aria-hidden="true">
                  {paquetsDePalierEnAttente}
                </span>
              )}
            </button>

            {/* Le tutoriel reste accessible depuis la navigation. */}
            <button
              type="button"
              className={`rpg-mode-menu__apprendre rpg-menu-button--tutorial${screen === 'tutoriels' ? ' is-active' : ''}`}
              aria-current={screen === 'tutoriels' ? 'page' : undefined}
              aria-label={`Apprendre à jouer — ${RPG_TUTORIELS.length} leçons guidées`}
              onClick={() => { play('select'); onChangeScreen('tutoriels'); }}
            >
              <RpgModeIcon nom="tutoriel" className="rpg-mode-menu__apprendre-icone" />
              <span className="rpg-mode-menu__apprendre-texte">Apprendre à jouer</span>
              <span className="rpg-mode-menu__apprendre-arrow" aria-hidden="true">↗</span>
            </button>

            {/* Profil, paramètres et messagerie. */}
            <button
              type="button"
              className={`rpg-mode-menu__profil rpg-mode-menu__onglet--secondaire rpg-mode-menu__onglet--groupe-secondaire${screen === 'profil' ? ' is-active' : ''}`}
              aria-current={screen === 'profil' ? 'page' : undefined}
              aria-label={ariaOngletProfil}
              data-profil-onglet={niveauOnglet}
              onClick={() => { play('menu'); onChangeScreen('profil'); }}
            >
              <span className="rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--profil" aria-hidden="true">
                {avatarOnglet ? (
                  <img
                    className="rpg-mode-menu__profil-embleme rpg-mode-menu__profil-visage"
                    src={vignetteAvatar(avatarOnglet.id, import.meta.env.BASE_URL)}
                    alt=""
                    aria-hidden="true"
                    data-profil-onglet-avatar={avatarOnglet.id}
                  />
                ) : (
                  <span className="rpg-mode-menu__profil-embleme" aria-hidden="true">{glypheEmbleme(profil)}</span>
                )}
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Profil</span>
              <span className="rpg-mode-menu__profil-niveau" data-profil-niveau={niveauOnglet}>NIV. {niveauOnglet}</span>
              <span className="rpg-mode-menu__profil-xp" aria-hidden="true">
                <i style={{ width: `${barreOnglet.percent}%` }} data-profil-xp-onglet={barreOnglet.percent} />
              </span>
              {paquetsDePalierEnAttente > 0 && (
                <span className="rpg-mode-menu__profil-pastille" data-profil-pastille={paquetsDePalierEnAttente} aria-hidden="true">
                  {paquetsDePalierEnAttente}
                </span>
              )}
            </button>
            <button type="button" className={`rpg-mode-menu__onglet--secondaire${screen === 'parametres' ? ' is-active' : ''}`} aria-current={screen === 'parametres' ? 'page' : undefined} aria-label="Paramètres" onClick={() => { play('menu'); onChangeScreen('parametres'); }}>
              <span className="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--parametres" aria-hidden="true">
                <RpgModeIcon nom="parametres" />
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Paramètres</span>
            </button>
            {/* La messagerie a son onglet : la fenêtre sociale du site est
                recouverte par la couche plein écran du jeu (surtout dans l’APK). */}
            <button
              type="button"
              className={`rpg-mode-menu__messagerie rpg-mode-menu__onglet--secondaire${screen === 'messagerie' ? ' is-active' : ''}`}
              aria-current={screen === 'messagerie' ? 'page' : undefined}
              aria-label={`Messagerie Let’s Talk — défis du Sablier${messageriePastille > 0 ? ` (${messageriePastille} en attente)` : ''}`}
              data-rpg-messagerie-onglet={messageriePastille}
              onClick={() => { play('menu'); onChangeScreen('messagerie'); }}
            >
              <span className="rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--messagerie" aria-hidden="true">
                <LetsTalkMark className="rpg-mode-menu__messagerie-mark" typing={messagerieNonLus > 0} />
              </span>
              <span className="rpg-mode-menu__onglet-libelle">Messagerie</span>
              {messageriePastille > 0 && (
                <span className="rpg-mode-menu__messagerie-pastille" aria-hidden="true">
                  {messageriePastille}
                </span>
              )}
            </button>
            {/* Action principale en fin de navigation, aussi bien visuellement qu’au clavier. */}
            <button
              type="button"
              className={`rpg-mode-menu__jouer${screen === 'jouer' ? ' is-active' : ''}`}
              aria-current={screen === 'jouer' ? 'page' : undefined}
              aria-label="Jouer"
              onClick={() => {
                play('gameplay_menu_open_up');
                onChangeScreen('jouer');
                menuScrollRef.current?.scrollTo?.({ top: 0, behavior: 'auto' });
              }}
            >
              <span className="rpg-mode-menu__onglet-libelle">Jouer</span>
            </button>



          </nav>
        </header>

        {screen === 'jouer' ? (
          <RpgAccueilVeillee
            nomCompte={nomCompte}
            avatarId={avatarOnglet?.id ?? null}
            barreXp={barreOnglet}
            credits={credits}
            progression={progressionHistoire}
            derniereTour={derniereTour}
            indicationConquete={indicationsModes.conquete}
            enLigne={isOnlineModeEnabled()}
            texteEnLigne={onlineText}
            cartesDuDeck={playerDeck ? deckCardList(playerDeck) : []}
            nomDuDeck={playerDeck?.nom ?? playerDeck?.name ?? null}
            boostersOfferts={offreActive ? OFFRE_LANCEMENT.boosters : 0}
            cardArt={cardArt}
            onReprendre={hasGame ? () => { play('select'); onResumeGame(); } : null}
            onCombattre={(etageId) => { play('select'); onStartEtage(etageId); }}
            onNavigate={(destination, son = 'menu') => { play(son); onChangeScreen(destination); }}
            onVoix={onJouerVoix}
            onPlaySfx={play}
            tourSemaine={tourSemaine}
            etagesSemaine={etagesSemaine}
            onOuvrirTourSemaine={ouvrirTourSemaine}
            onCreerCompte={onCreerCompte}
          >
            {/* Les quêtes du jour gardent leurs coffres, leurs jalons et leurs gestes. */}
            <RpgQuetesDuJour
              quetes={quetes}
              onReclamerQuete={ouvrirCoffreQuete}
              onRemplacerQuete={onRemplacerQuete}
              onReclamerCachet={ouvrirCoffreCycle}
              onReclamerSemaine={ouvrirCoffreSemaine}
              bonusPaquets={mobile}
              onPlaySfx={play}
            />
          </RpgAccueilVeillee>
        ) : screen === 'tours' ? (
          <main className="rpg-mode-menu__play rpg-mode-menu__play--full rpg-story rpg-story--solo" ref={libreRef} aria-label="Conquête — Les routes de Veyra">
            <RpgConqueteRecit
              progression={progressionHistoire}
              tourOuverteId={tourLibreOuverteId}
              chroniqueMasquee={tourLibreOuverteId ? !chroniqueOuverte : cartePleinEcran}
              onFermerChronique={tourLibreOuverteId ? () => { play('menu'); setChroniqueOuverte(false); } : null}
              onLireScene={onLireSceneConquete}
              onChoisirTour={onChoisirTourConquete}
              choixDemande={choixTourDemande}
              onPlaySfx={play}
              sauvegardeOk={sauvegardeHistoireOk}
            />
            {tourLibreOuverteId === RPG_TOUR_SEMAINE_ID && tourSemaine ? (
              <RpgTourSemaine
                key={tourSemaine.semaine}
                tour={tourSemaine}
                etagesSemaine={etagesSemaine}
                onRetour={() => { play('menu'); setTourLibreOuverteId(null); }}
                onChoisir={() => play('select')}
                onJouer={(etageId) => { play('select'); onStartEtage(etageId); }}
              />
            ) : tourHistoireParId(tourLibreOuverteId) ? (
              <RpgTourEtages
                key={tourLibreOuverteId}
                tour={tourHistoireParId(tourLibreOuverteId)}
                progression={progressionHistoire}
                toursPayees={portefeuille?.toursPayees}
                onRetour={() => { play('menu'); setChroniqueOuverte(false); setTourLibreOuverteId(null); }}
                onChoixTour={() => { play('select'); setChoixTourDemande((n) => n + 1); }}
                onChronique={() => { play('select'); setChroniqueOuverte(true); }}
                onChoisir={() => play('select')}
                onJouer={(etageId) => { play('select'); onStartEtage(etageId); }}
              />
            ) : expeditionDisponible && !carteConqueteChoisie ? (
              <RpgConqueteChoixCarte bilanBabEl={bilanBabEl} bilanMondeSauvage={bilanMondeSauvage}
                onChoisir={choisirCarteConquete} onRetour={() => { play('menu'); onChangeScreen('jouer'); }} />
            ) : (
              <section className="rpg-free-tours rpg-free-tours--atlas">
                <header className="rpg-free-tours__heading">
                  <div>
                  <span className="rpg-mode-menu__eyebrow">CONQUÊTE · VEYRA</span>
                  <h2>Les routes de Veyra</h2>
                  <p className="rpg-conquete-intro">Découvrez pourquoi les routes changent en parcourant les douze tours, puis choisissez leur avenir.</p>
                  </div>
                  {!confirmerResetConquete && (
                    <button
                      type="button"
                      className="rpg-story__reset"
                      onClick={() => { play('menu'); setErreurResetConquete(false); setConfirmerResetConquete(true); }}
                    >
                      Effacer la progression
                    </button>
                  )}
                </header>
                {confirmerResetConquete && <div className="rpg-story__reset-confirm" role="group" aria-label="Confirmer l’effacement de la progression">
                  {erreurResetConquete && <p role="status">La progression n’a pas été effacée : impossible de conserver vos cartes sur cet appareil. Libérez de l’espace avant de réessayer.</p>}
                  <p>Effacer les victoires et l’histoire de la Conquête sur cet appareil ? Les tours seront verrouillées de nouveau ; vos cartes et decks seront conservés.</p>
                  <button type="button" className="rpg-narrative-button" onClick={() => { play('annuler'); const ok = onResetConquete(); setErreurResetConquete(!ok); if (ok) setConfirmerResetConquete(false); }}>Confirmer l’effacement</button>
                  <button type="button" className="rpg-narrative-button rpg-narrative-button--quiet" onClick={() => setConfirmerResetConquete(false)}>Annuler</button>
                </div>}
                {atlasMondeSauvage ? (
                  <RpgConqueteCarteMondeSauvage
                    onChooseMap={revenirAuChoixCarte}
                    pleinEcran={cartePleinEcran}
                    onToggleFullscreen={() => setCartePleinEcran((actif) => !actif)}
                    onExit={() => { play('menu'); setAtlasMondeSauvage(false); }}
                    onBackToBabEl={() => { play('menu'); setAtlasMondeSauvage(false); }}
                    bilan={bilanConquete}
                    objets={bilanBabEl.tours.map(({ objet }) => objet).filter(Boolean)}
                    selection={derniereTourMondeSauvage}
                    onSelect={(id) => { play('select'); setDerniereTourMondeSauvage(id); }}
                    onOpen={(id) => { play('select'); approcherTour(id, () => ouvrirTourLibre(id)); }}
                  />
                ) : (
                  <RpgConqueteCarte
                    onChooseMap={revenirAuChoixCarte}
                    pleinEcran={cartePleinEcran}
                    onToggleFullscreen={() => setCartePleinEcran((actif) => !actif)}
                    onExit={() => { play('menu'); onChangeScreen('jouer'); }}
                    bilan={bilanBabEl}
                    semaine={tourSemaine && entreeCarteSemaine(tourSemaine, etagesSemaine)}
                    selection={derniereTour}
                    onSelect={(id) => { play('select'); if (id) setDerniereTour(id); }}
                    onOpenExpedition={() => {
                      if (expeditionDisponible) { play('select'); setCartePleinEcran(true); setAtlasMondeSauvage(true); }
                    }}
                    onOpen={(id) => {
                      if (id === RPG_TOUR_SEMAINE_ID) { approcherTour(id, ouvrirTourSemaine); return; }
                      play('select');
                      approcherTour(id, () => ouvrirTourLibre(id));
                    }}
                  />
                )}
                <div className="rpg-conquete-bilan" aria-label={atlasMondeSauvage ? 'Progression de l’expédition Monde sauvage' : 'Progression de Bab El'}>
                  <span><b>{atlasMondeSauvage ? bilanMondeSauvage.etages : bilanBabEl.etages} / {atlasMondeSauvage ? bilanMondeSauvage.totalEtages : bilanBabEl.totalEtages}</b> étages déblayés</span>
                  <span><b>{atlasMondeSauvage ? bilanMondeSauvage.terminees : bilanBabEl.terminees} / {atlasMondeSauvage ? bilanMondeSauvage.tours.length : bilanBabEl.tours.length}</b> tours conquises</span>
                  <span><b>{creditsLisible(atlasMondeSauvage ? bilanMondeSauvage.gains : bilanBabEl.gains)}</b> crédits de progression*</span>
                  <small>* Premières victoires et butins encaissés, hors récompenses de rejeu.</small>
                </div>
              </section>
            )}
          </main>
        ) : screen === 'decks' ? (atelier ? (
          <main className="rpg-deck-catalog rpg-deck-catalog--atelier" aria-label="Atelier de deck">
            <RpgDeckCreation
              mode={atelier.mode}
              deckInitial={atelier.mode === 'edition'
                ? decksMaison.find((deck) => deck.id === atelier.id) ?? null
                : null}
              nomInitial={atelier.mode === 'copie'
                ? `${atelier.deck.nom ?? atelier.deck.name} (copie)`.slice(0, RPG_DECK_NOM_MAX)
                : nomDeckMaisonParDefaut(decksMaison)}
              structureInitiale={atelier.mode === 'copie' ? atelier.deck.structureId ?? null : null}
              cardIdsInitiaux={atelier.mode === 'copie'
                // Les cartes non possédées d'un deck copié sont retirées d'office :
                // l'atelier ne compose qu'avec ce que la collection autorise.
                ? atelier.deck.cardIds.filter((id) => collection.includes(id))
                : []}
              collection={collection}
              exemplaires={exemplaires}
              artUrl={cardArt}
              renderCatalogueFace={(carte, etat) => <CatalogueCardFace carte={carte} exemplaires={etat.exemplaires} verrouillee={etat.verrouillee} />}
              onOpenCardPreview={onOpenCardPreview}
              onEnregistrer={enregistrerAtelier}
              onAnnuler={() => setAtelier(null)}
              onSupprimer={(id) => { onSupprimerDeckMaison(id); setAtelier(null); setConfirmation({ supprime: true }); }}
              surSfx={play}
            />
          </main>
        ) : (
          <main className={`rpg-deck-catalog ${openDeck ? 'rpg-deck-catalog--open' : 'rpg-deck-catalog--closed'}`}>
            {/* La liste des cartes d'un deck occupe toute la largeur : le rail
                « Vos decks » s'efface tant qu'un deck est ouvert. « ✕ Fermer
                le deck » le ramène, avec ses boîtiers et ses filtres. */}
            {!openDeck && (
              <aside className="rpg-deck-catalog__rail">
              <div className="rpg-deck-catalog__intro">
                <h2>Decks</h2>
                <p className="rpg-deck-catalog__sync" role="status">
                  {statutSync === 'synchronise'
                    ? '☁ Synchronisé avec votre compte'
                    : statutSync === 'attente'
                      ? '☁ Synchronisation du compte…'
                      : statutSync === 'horsligne'
                        ? '☁ Compte non rejoint : decks gardés sur cet appareil'
                        : 'Decks gardés sur cet appareil'}
                </p>
              </div>
              <div className="rpg-deck-filter" role="group" aria-label="Filtrer les decks par couleur">
                <span className="rpg-deck-filter__label" aria-hidden="true">Couleur</span>
                <div className="rpg-deck-filter__chips">
                  {filtresCouleur.map((filtre) => {
                    const actif = deckCouleur === filtre.id;
                    return (
                      <button
                        key={filtre.id}
                        type="button"
                        className={`rpg-deck-filter__chip rpg-deck-filter__chip--${filtre.id}${actif ? ' is-active' : ''}`}
                        aria-pressed={actif}
                        onClick={() => { play('menu'); changerCouleur(filtre.id); }}
                      >
                        {filtre.couleurs.length > 0 && (
                          <span className="rpg-deck-filter__emblems" aria-hidden="true">
                            {filtre.couleurs.map((couleur) => <ElementEmblem key={couleur} element={couleur} />)}
                          </span>
                        )}
                        {FILTRE_COULEUR_LABELS[filtre.id] ?? filtre.id}
                      </button>
                    );
                  })}
                </div>
                <p className="rpg-deck-filter__count" aria-live="polite">{decksVisibles.length} / {decksTous.length} deck{decksTous.length === 1 ? '' : 's'}</p>
              </div>
              <div className="rpg-deck-catalog__choices">
                <button
                  type="button"
                  className="rpg-deck-choice rpg-deck-choice--neuf"
                  disabled={decksMaison.length >= RPG_DECKS_MAISON_LIMITE}
                  onClick={() => { play('select'); setAtelier({ mode: 'nouveau' }); }}
                >
                  <span className="rpg-deck-choice__neuf-plus" aria-hidden="true">+</span>
                  <span>
                    <strong>Créer un deck</strong>
                    <small>{decksMaison.length >= RPG_DECKS_MAISON_LIMITE
                      ? `Vous avez déjà ${RPG_DECKS_MAISON_LIMITE} decks : supprimez-en un pour en créer un autre.`
                      : 'Choisissez vos éléments, le jeu compose avec vos cartes.'}</small>
                  </span>
                </button>
                {/* Les decks du joueur d'abord, puis les decks de départ. */}
                {[...decksVisibles.filter((deck) => deck.maison), ...decksVisibles.filter((deck) => !deck.maison)].map((deck) => {
                  if (!deckCorrespondCouleur(deck, deckCouleur)) return null; // écarté par le filtre de couleur
                  const ouvert = openDeck?.id === deck.id;
                  const actif = playerDeck?.id === deck.id;
                  const jouable = deckSeJoue(deck, collection, exemplaires);
                  return (
                    <div
                      key={deck.id}
                      className={`rpg-deck-choice rpg-deck-choice--${deckColorModifier(deck)}${ouvert ? ' is-open' : ''}${actif ? ' is-active' : ''}`}
                      onPointerMove={inclinerBoitier}
                      onPointerLeave={redresserBoitier}
                    >
                      <DeckBox deck={deck} index={decksTous.indexOf(deck)} size={openDeck ? 'mini' : 'shelf'} />
                      <button
                        type="button"
                        className="rpg-deck-choice__button"
                        aria-pressed={ouvert}
                        aria-controls={openDeck ? 'rpg-deck-detail' : undefined}
                        onClick={() => { play(ouvert ? 'annuler' : 'select'); setSuppressionEnCours(false); setOpenDeckId(ouvert ? null : deck.id); }}
                      >
                        <span className="rpg-deck-choice__text">
                          <small>{deck.maison ? 'DECK PERSONNEL' : 'DECK DE DÉPART'}</small>
                          <strong>{deck.name}</strong>
                          <em>{deckColorGlyph(deck)} {deckColorLabel(deck)}{deckColors(deck).length > 1 ? ' · Hybride' : ' · Mono'}</em>
                          <span className="rpg-deck-choice__meta">
                            <b>{deck.cardIds.length} cartes</b>
                            <span className="rpg-deck-choice__cta">{ouvert ? 'Deck ouvert' : 'Voir la liste →'}</span>
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`rpg-deck-choice__select${actif ? ' is-selected' : ''}`}
                        disabled={!jouable}
                        aria-disabled={actif ? 'true' : undefined}
                        aria-label={!jouable ? `Indisponible : ${deck.name}` : actif ? `Sélectionné : ${deck.name}` : `Sélectionner ${deck.name}`}
                        onClick={() => { play(actif ? 'annuler' : 'select'); choisirDeck(deck); }}
                      >
                        {!jouable ? 'Indisponible' : actif ? <><span aria-hidden="true">✓</span> Sélectionné</> : 'Sélectionner'}
                      </button>
                      {deck.maison && (
                        <button type="button" className="rpg-deck-choice__modifier" aria-label={`Modifier ${deck.name}`}
                          onClick={() => { play('menu'); setAtelier({ mode: 'edition', id: deck.id }); }}>
                          <RpgIconeAction nom="modifier" />Modifier
                        </button>
                      )}
                    </div>
                  );
                })}
                {decksTous.length === 0 && <p className="rpg-deck-catalog__empty">Aucun deck n’est encore disponible.</p>}
                {decksTous.length > 0 && decksVisibles.length === 0 && <p className="rpg-deck-catalog__empty">Aucun deck de cette couleur.</p>}
              </div>
              {playerDeck && (
                <p className="rpg-deck-catalog__status" role="status">
                  <span>Deck de jeu : <strong>{playerDeck.name}</strong></span>
                  {confirmation?.deckId === playerDeck.id && (
                    <span className={confirmation.enregistre ? 'is-saved' : 'is-unsaved'}>
                      {confirmation.enregistre
                        ? '✓ Mémorisé sur cet appareil pour vos prochaines parties.'
                        : 'Non mémorisé : le stockage du navigateur est indisponible.'}
                    </span>
                  )}
                  {hasGame && confirmation?.deckId === playerDeck.id && <span>Le duel en cours garde son deck : ce choix vaudra pour le prochain.</span>}
                  {confirmation?.deckId && confirmation.deckId !== playerDeck?.id && (
                    <span className={confirmation.enregistre ? 'is-saved' : 'is-unsaved'}>
                      {confirmation.enregistre
                        ? '✓ Mémorisé sur cet appareil.'
                        : 'Deck enregistré pour la session : le stockage du navigateur est indisponible.'}
                    </span>
                  )}
                  {confirmation?.supprime && <span className="is-unsaved">Deck supprimé de l'étagère.</span>}
                </p>
              )}
              </aside>
            )}

            {openDeck && (
              <section id="rpg-deck-detail" ref={detailRef} className={`rpg-deck-detail rpg-deck-detail--${deckColorModifier(openDeck)}`} aria-label={`Détails du deck ${openDeck.name}`}>
                <button type="button" className="rpg-menu-link rpg-deck-detail__close" onClick={() => { play('annuler'); setOpenDeckId(null); }}><RpgIconeAction nom="retour" />Tous les decks</button>
                <header className="rpg-deck-detail__header">
                  <DeckBox deck={openDeck} size="showcase" />
                  <div className="rpg-deck-detail__identite">
                    <span className="rpg-mode-menu__eyebrow">{openDeck.maison ? 'DECK PERSONNEL' : 'DECK DE DÉPART'}</span>
                    <h2>{openDeck.name}</h2>
                    <p className="rpg-deck-detail__description">{openDeck.description || (openDeck.maison ? 'Composé dans votre atelier.' : null)}</p>
                    <div className="rpg-deck-detail__stats" aria-label="Répartition du deck">
                      <span>{deckColors(openDeck).map((couleur) => <ElementEmblem key={couleur} element={couleur} />)}{deckColorLabel(openDeck)}</span>
                      <span><b>{openDeck.cardIds.length}</b> cartes</span>
                      <span className={openValidation.ok ? 'is-valid' : 'is-invalid'}><b>{openValidation.ok ? '✓' : '!'}</b> {openValidation.ok ? 'Prêt à jouer' : 'À compléter'}</span>
                    </div>
                  </div>
                  <div className="rpg-deck-detail__commandes">
                {openJouable && (
                  <button type="button" className="rpg-menu-button rpg-menu-button--primary rpg-deck-detail__play" onClick={() => { play('select'); jouerAvec(openDeck); }}>
                    <RpgIconeAction nom="jouer" />Jouer avec ce deck
                  </button>
                )}
                <div className="rpg-deck-detail__actions">
                  {openDeck.maison ? (
                    <>
                      <button type="button" className="rpg-menu-button" onClick={() => { play('menu'); setAtelier({ mode: 'edition', id: openDeck.id }); }}>
                        <RpgIconeAction nom="modifier" />Modifier
                      </button>
                      <button type="button" className="rpg-menu-button" onClick={() => { play('menu'); setAtelier({ mode: 'copie', deck: openDeck }); }}>
                        <RpgIconeAction nom="dupliquer" />Dupliquer
                      </button>
                      <button
                        type="button"
                        className={`rpg-menu-button rpg-deck-detail__delete${suppressionEnCours ? ' is-armed' : ''}`}
                        onClick={() => {
                          if (!suppressionEnCours) { setSuppressionEnCours(true); return; }
                          play('erreur');
                          onSupprimerDeckMaison(openDeck.id);
                          setSuppressionEnCours(false);
                          setOpenDeckId(null);
                          setConfirmation({ supprime: true });
                        }}
                      >
                        <RpgIconeAction nom="supprimer" />{suppressionEnCours ? 'Confirmer la suppression' : 'Supprimer'}
                      </button>
                      {suppressionEnCours && (
                        <button type="button" className="rpg-menu-button" onClick={() => { play('annuler'); setSuppressionEnCours(false); }}>
                          Garder le deck
                        </button>
                      )}
                    </>
                  ) : (
                    <button type="button" className="rpg-menu-button" onClick={() => { play('menu'); setAtelier({ mode: 'copie', deck: openDeck }); }}>
                      <RpgIconeAction nom="dupliquer" />Copier et modifier
                    </button>
                  )}
                </div>
                  </div>
                </header>
                {openDeck.migrationSorts?.length > 0 && (
                  <p className="rpg-deck-detail__note">
                    Sorts devenus capacités : {openDeck.migrationSorts.map(({ retire, ajoute }, index) => (
                      <span key={`${retire}-${index}`}>{index ? ' · ' : ''}{cardById(retire)?.name ?? retire} → {ajoute ? (cardById(ajoute)?.name ?? ajoute) : 'place à compléter dans l’atelier'}</span>
                    ))}. Les remplacements utilisent uniquement votre collection.
                  </p>
                )}
                {!openJouable && (
                  <p className="rpg-deck-detail__note">Ce deck n’est pas jouable ({(openValidation.raisons ?? [openValidation.raison]).filter(Boolean).join(' · ')}) : il ne peut pas être sélectionné ni joué.</p>
                )}
                <RpgDeckLecture deck={openDeck} onOpenCard={onOpenCardPreview} />
                <div className="rpg-deck-detail__list-heading"><h3>Liste des cartes</h3><span>{openCards.length} références · quantités incluses</span></div>
                <div className="rpg-deck-list-panel">
                  {openFamilles.map((famille) => (
                    <section key={famille.id} className="rpg-deck-list-family" data-famille={famille.id}>
                      <h4 className="rpg-deck-list-family__heading">
                        <strong>{famille.nom}</strong>
                        <em>{famille.note}</em>
                        <small>
                          {famille.cartes.length} référence{famille.cartes.length > 1 ? 's' : ''}
                          {' · '}
                          {famille.total} carte{famille.total > 1 ? 's' : ''}
                        </small>
                      </h4>
                      <ul className="rpg-deck-list">
                        {famille.cartes.map(({ carte, count }) => (
                          <li key={carte.id} data-card-id={carte.id}>
                            <button type="button" className="rpg-deck-list__ouvrir" aria-label={`Voir ${carte.name}`} onClick={() => onOpenCardPreview?.(carte)}>
                              <img src={cardArt(carte)} alt="" />
                              <span><strong>{carte.name}</strong><small className={classeLigneFamille(carte).trim() || undefined}>{cardFaceTypeLine(carte)}{carte.kind === 'terrain' || carte.cost == null ? '' : ` · ${cardCostLabel(carte)}`}</small></span>
                            </button>
                            <b>×{count}</b>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </section>
            )}
          </main>
        )) : screen === 'tutoriels' ? (
          <RpgTutorialMenu
            tutoriels={RPG_TUTORIELS}
            termines={portefeuille?.tutoriels ?? []}
            credits={credits}
            onStart={(tutorielId) => onStartTutorial?.(tutorielId)}
            onExit={() => onChangeScreen('jouer')}
            onPlaySfx={play}
          />
        ) : screen === 'guide' ? (
          <RpgCardGuide
            cardArt={cardArt}
            hasGame={hasGame}
            onResumeGame={onResumeGame}
            onPlaySfx={play}
            onExit={() => onChangeScreen('jouer')}
          />
        ) : screen === 'profil' ? (
          // Une carte dépouillée : l'écran ne reçoit que le profil et le nom du
          // compte. Les compteurs, le barème et le journal existent dans
          // `rpgProfil.js` et au Souk — la carte de profil n'est pas un tableau
          // de bord (dossier 20).
          <RpgProfilJoueur
            profil={profil}
            nomCompte={nomCompte}
            onRenommer={onRenommerProfil}
            onChoisirEmbleme={onChoisirEmbleme}
            onChoisirAvatar={onChoisirAvatar}
            onChoisirPlateau={onChoisirPlateau}
            onOuvrirSouk={() => { play('menu'); onChangeScreen('souk'); }}
            onPlaySfx={play}
            onExit={() => onChangeScreen('jouer')}
          />
        ) : screen === 'progression' ? (
          <main className="rpg-xp-screen" aria-label="Progression" data-progression-xp>
            <RpgPisteGains
              profil={profil}
              paquetsEnAttente={paquetsDePalierEnAttente}
              onChoisirCadre={onChoisirCadre}
              onChoisirTitre={onChoisirTitre}
              onOuvrirSouk={() => { play('menu'); onChangeScreen('souk'); }}
              onOuvrirCarte={onOpenCardPreview}
              onPlaySfx={play}
            />
          </main>
        ) : screen === 'souk' ? (
          <RpgSouk
            offreLancementActive={offreActive}
            quetes={quetes}
            credits={credits}
            aReclamer={aReclamer}
            statutSync={statutSyncBourse}
            portefeuille={portefeuille}
            progression={progression}
            collection={collection}
            ouverture={ouverture}
            cardArt={cardArt}
            onReclamerQuete={onReclamerQuete}
            onReclamerCachet={onReclamerCachet}
            onReclamerSemaine={onReclamerSemaine}
            decks={decksMaison}
            onVoirDecks={ouvrirDeckDepuisBooster}
            onReclamerLancement={onReclamerLancement}
            onOuvrirBooster={onOuvrirBooster}
            onOuvrirCoffret={onOuvrirCoffret}
            onAcheterCarteDirecte={onAcheterCarteDirecte}
            onOuvrirCarte={onOpenCardPreview}
            onRafraichirEtal={onRafraichirEtal}
            onFermerOuverture={onFermerOuverture}
            onPlaySfx={play}
            onExit={() => onChangeScreen('jouer')}
          />
        ) : screen === 'catalogue' ? (
          <main className="rpg-card-catalogue" aria-label="Catalogue complet des cartes">
            <header className="rpg-card-catalogue__header">
              <div>
                <span className="rpg-mode-menu__eyebrow">COLLECTION COMPLÈTE · {RPG_DUEL_CARDS.length} CARTES</span>
                <h2>Catalogue</h2>
                <p>Parcourez les cartes de Bab El : ouvrez une carte pour lire ses effets ou acheter un exemplaire manquant avec vos crédits.</p>
                <p className="rpg-card-catalogue__alternatives-resume">
                  {(() => {
                    // L'échelle et la boutique se comptent séparément : ce qui
                    // s'achète ne « manque » pas au joueur, il peut l'acheter.
                    const acquises = portefeuille?.illustrations?.achetees ?? [];
                    const echelleGagnee = ALTERNATIVES_DE_L_ECHELLE.length - alternativesRestantes(niveauOnglet);
                    const boutiqueAcquise = ALTERNATIVES_DE_BOUTIQUE.filter((entree) => acquises.includes(entree.carteId)).length;
                    const prochaine = prochaineAlternative(niveauOnglet);
                    const echelle = `l’échelle ${echelleGagnee} / ${ALTERNATIVES_DE_L_ECHELLE.length}`;
                    const boutique = `la boutique ${boutiqueAcquise} / ${ALTERNATIVES_DE_BOUTIQUE.length}`;
                    return prochaine
                      ? `Illustrations alternatives — ${echelle} (la prochaine au niveau ${prochaine.niveau}), ${boutique}.`
                      : `Illustrations alternatives — ${echelle} (échelle couverte), ${boutique}.`;
                  })()}
                </p>
              </div>
            </header>
            <div id="rpg-catalogue-filtres" className={`rpg-card-catalogue__filters${filtresDeplies ? ' is-deplie' : ''}`} aria-label="Recherche et filtres du catalogue">
              <label className="rpg-card-catalogue__search">
                <span>Recherche</span>
                <input
                  type="search"
                  aria-label="Rechercher dans le catalogue"
                  placeholder="Nom, capacité, élément…"
                  value={catalogueRecherche}
                  onChange={(event) => setCatalogueRecherche(event.target.value)}
                />
              </label>
              <button type="button" className="rpg-card-catalogue__deplier" aria-expanded={filtresDeplies} aria-controls="rpg-catalogue-filtres"
                onClick={() => { play('menu'); setFiltresDeplies((ouverts) => !ouverts); }}>
                {nombreFiltresCatalogue ? `Filtres · ${nombreFiltresCatalogue}` : 'Filtres'}
              </button>
              <label>
                <span>Couleur</span>
                <select aria-label="Filtrer par couleur" value={catalogueCouleur} onChange={(event) => { play('menu'); setCatalogueCouleur(event.target.value); }}>
                  <option value="toutes">Toutes les couleurs</option>
                  <option value="braise">Braise</option>
                  <option value="eau">Eau</option>
                  <option value="sable">Sable · Désert</option>
                  <option value="neige">Neige · Glacier</option>
                  <option value="tenebres">Ténèbres</option>
                  <option value="hybride">Hybrides · deux couleurs ou plus</option>
                </select>
              </label>
              <label>
                <span>Type</span>
                <select aria-label="Filtrer par type" value={catalogueType} onChange={(event) => { play('menu'); setCatalogueType(event.target.value); }}>
                  <option value="tous">Tous les types</option>
                  <option value="creature">Créatures</option>
                  <option value="hero">Héros</option>
                  <option value="site">Sites et structures</option>
                  <option value="magie">Magies</option>
                  <option value="arme">Armes</option>
                </select>
              </label>
              <label>
                <span>Rareté</span>
                <select aria-label="Filtrer par rareté" value={catalogueRarete} onChange={(event) => { play('menu'); setCatalogueRarete(event.target.value); }}>
                  <option value="toutes">Toutes les raretés</option>
                  <option value="commune">Commune</option>
                  <option value="inhabituelle">Inhabituelle</option>
                  <option value="rare">Rare</option>
                  <option value="mythique">Mythique</option>
                </select>
              </label>
              <label>
                <span>Coût</span>
                <select aria-label="Filtrer par coût" value={catalogueCout} onChange={(event) => { play('menu'); setCatalogueCout(event.target.value); }}>
                  <option value="tous">Tous les coûts</option>
                  <option value="terrain">Terrains (sans coût)</option>
                  <option value="0-2">0 à 2</option>
                  <option value="3-4">3 à 4</option>
                  <option value="5+">5 et plus</option>
                </select>
              </label>
              <label>
                <span>Capacité</span>
                <select aria-label="Filtrer par capacité" value={catalogueCapacite} onChange={(event) => { play('menu'); setCatalogueCapacite(event.target.value); }}>
                  <option value="toutes">Toutes les capacités</option>
                  {CAPACITES_CATALOGUE.map(({ cle, label }) => <option key={cle} value={cle}>{label}</option>)}
                </select>
              </label>
              <label>
                <span>Collection</span>
                <select aria-label="Filtrer selon ma collection" value={catalogueCollection} onChange={(event) => { play('menu'); setCatalogueCollection(event.target.value); }}>
                  <option value="toutes">Toutes les cartes</option>
                  <option value="possedees">Possédées</option>
                  <option value="manquantes">À découvrir</option>
                </select>
              </label>
              <button
                type="button"
                className="rpg-card-catalogue__reset"
                disabled={!filtresCatalogueActifs}
                onClick={() => { play('menu'); reinitialiserFiltresCatalogue(); }}
              >
                Réinitialiser
              </button>
              <p className="rpg-card-catalogue__count" aria-live="polite">
                {cartesCatalogue.length} / {RPG_DUEL_CARDS.length} carte{RPG_DUEL_CARDS.length === 1 ? '' : 's'}
              </p>
            </div>
            {cartesCatalogue.length ? (
              <div className="rpg-card-catalogue__grid">
                {cartesCatalogue.map((carte) => {
                  const estTerrain = carte.kind === 'terrain';
                  const famille = carteFamille(carte);
                  const verrouillee = !possedeCarte(collection, carte.id);
                  const prix = verrouillee ? prixCarteCatalogue(carte.id) : null;
                  const copies = nombreExemplaires(collection, carte.id, exemplaires);
                  // Le sceau de la famille au coin libre de la vignette : c'est
                  // là qu'on feuillette la collection, et c'est là qu'il faut
                  // repérer un sort sans ouvrir sa fiche.
                  return (
                    <article
                      key={carte.id}
                      className={`rpg-card-catalogue__card rpg-card-catalogue__card--${carte.kind}${verrouillee ? ' is-locked' : ''}`}
                      data-card-id={carte.id}
                      data-locked={verrouillee}
                      data-color={carte.element}
                      data-colors={cardColors(carte).join(' ')}
                      data-type={carte.kind}
                      style={cardFrameStyle(carte)}
                    >
                      {/* Toute la fiche est un bouton étiré : le clic — souris ou
                          doigt — ouvre la carte en grand, illustration et effets,
                          sans rien jouer. La grille ne montre que les cartes
                          flottantes et leurs repères ; le texte reste sur la fiche. */}
                      <button
                        type="button"
                        className="rpg-card-catalogue__ouvrir"
                        data-catalogue-open={carte.id}
                        aria-label={`Agrandir ${carte.name} — ${famille}${estTerrain || carte.cost == null ? '' : `, coût ${cardCostLabel(carte)}`}${verrouillee ? ', carte verrouillée' : ''}${prix !== null ? `, disponible pour ${creditsLisible(prix)} crédits` : ''}`}
                        onClick={() => onOpenCardPreview?.(carte)}
                      />
                      <div className="rpg-card-catalogue__stock-prix">
                        <RpgCardCopyBadge nombre={copies} />
                        {prix !== null && <span className="rpg-card-catalogue__prix">{creditsLisible(prix)} ◈</span>}
                      </div>
                      <div className="rpg-card-catalogue__visuel" aria-hidden="true">
                        <HoverCardPreview carte={carte} faceSeulement />
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="rpg-card-catalogue__empty">Aucune carte ne correspond à ces filtres.</p>
            )}
          </main>
        ) : null}
        {screen === 'parametres' && (
          <main className="rpg-settings" aria-label="Paramètres du jeu">
            <div className="rpg-settings__header">
              <span className="rpg-mode-menu__eyebrow">LE SABLIER · CONFIGURATION</span>
              <h2>Paramètres</h2>
              <p>Ajustez le décor 3D de la table ainsi que le volume des sons du jeu et des musiques.</p>
            </div>
            <div className="rpg-settings__grid">
              <section className="rpg-settings__card" aria-label="Affichage 3D">
                <div className="rpg-settings__card-head">
                  <div>
                    <span className="rpg-settings__eyebrow">AFFICHAGE & TABLE</span>
                    <h3>Option 3D</h3>
                  </div>
                  <span className={`rpg-settings__status${decor3dActif ? ' is-on' : ''}`}>
                    {decor3dActif ? 'Activée' : 'Désactivée'}
                  </span>
                </div>
                <p className="rpg-settings__desc">
                  Active le décor 3D de la table de duel : relief du plateau, éclairage dynamique, ombres portées et particules d’ambiance.
                </p>
                <button
                  type="button"
                  className={`rpg-settings__toggle rpg-settings__decor3d${decor3dActif ? ' is-on' : ''}`}
                  aria-pressed={Boolean(decor3dActif)}
                  aria-label={decor3dActif ? 'Désactiver le décor 3D de la table' : 'Activer le décor 3D de la table'}
                  onClick={() => { play('menu'); onToggleDecor3d?.(); }}
                >
                  <span className="rpg-settings__toggle-badge" aria-hidden="true">3D</span>
                  <span className="rpg-settings__toggle-copy">
                    <strong>Décor 3D de la table</strong>
                    <small>{decor3dActif ? 'Relief, lumière et particules actifs' : 'Table en peinture 2D classique'}</small>
                  </span>
                  <span className="rpg-settings__toggle-pill" aria-hidden="true">{decor3dActif ? 'ON' : 'OFF'}</span>
                </button>
              </section>

              <RpgReglageFluidite onSon={() => play('menu')} />

              <section className="rpg-settings__card" aria-label="Animations de la table">
                <div className="rpg-settings__card-head">
                  <div>
                    <span className="rpg-settings__eyebrow">MOUVEMENT &amp; RYTHME</span>
                    <h3>Animations de la table</h3>
                  </div>
                  <span className={`rpg-settings__status${animReduite ? ' is-on' : ''}`}>
                    {animReduite ? 'Réduites' : 'Complètes'}
                  </span>
                </div>
                <p className="rpg-settings__desc">
                  Forcez des gestes courts même sans réglage système, ou accélérez l’ensemble des animations pour enchaîner les duels. Les bruitages et les informations à l’écran ne changent jamais.
                </p>
                <button
                  type="button"
                  className={`rpg-settings__toggle rpg-settings__reduced${animReduite ? ' is-on' : ''}`}
                  aria-pressed={Boolean(animReduite)}
                  aria-label={animReduite ? 'Rétablir les animations complètes' : 'Réduire les animations'}
                  onClick={() => { play('menu'); onToggleAnimReduite?.(); }}
                >
                  <span className="rpg-settings__toggle-badge" aria-hidden="true">◐</span>
                  <span className="rpg-settings__toggle-copy">
                    <strong>Animations réduites</strong>
                    <small>{animReduite ? 'Gestes courts, état final immédiat' : 'Gestes complets, selon le réglage système'}</small>
                  </span>
                  <span className="rpg-settings__toggle-pill" aria-hidden="true">{animReduite ? 'ON' : 'OFF'}</span>
                </button>
                <div className="rpg-settings__speed" role="group" aria-label="Vitesse des animations">
                  <span className="rpg-settings__speed-label"><strong>Vitesse</strong><small>Durée de tous les gestes de la table</small></span>
                  <div className="rpg-settings__segment">
                    {vitessesAnimation.map((vitesse) => (
                      <button
                        key={vitesse.id}
                        type="button"
                        className={`rpg-settings__segment-btn${vitesse.facteur === vitesseAnimation ? ' is-active' : ''}`}
                        aria-pressed={vitesse.facteur === vitesseAnimation}
                        onClick={() => { play('menu'); onChoisirVitesseAnimation?.(vitesse.facteur); }}
                      >
                        {vitesse.label}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              <section className="rpg-settings__card" aria-label="Contrôle du volume">
                <div className="rpg-settings__card-head">
                  <div>
                    <span className="rpg-settings__eyebrow">AUDIO</span>
                    <h3>Volume des sons et musiques</h3>
                  </div>
                  <button
                    type="button"
                    className={`rpg-settings__mute-all${sonActif ? ' is-on' : ''}`}
                    aria-pressed={Boolean(sonActif)}
                    aria-label={sonActif ? 'Couper tous les sons' : 'Activer tous les sons'}
                    onClick={() => { play('menu'); onToggleSound?.(); }}
                  >
                    <span aria-hidden="true">{sonActif ? '♫' : '♪'}</span>
                    <span>{sonActif ? 'Son actif' : 'Son coupé'}</span>
                  </button>
                </div>

                <div className="rpg-settings__volumes">
                  <div className="rpg-settings__volume-row">
                    <div className="rpg-settings__volume-head">
                      <label htmlFor="rpg-settings-sfx-volume" className="rpg-settings__volume-label">
                        <strong>Sons du jeu</strong>
                        <small>Bruitages des cartes, combats, sorts et interface</small>
                      </label>
                      <div className="rpg-settings__volume-actions">
                        <button
                          type="button"
                          className={`rpg-settings__channel-mute${sonActif && volumeSfx > 0 ? ' is-on' : ''}`}
                          aria-pressed={Boolean(sonActif && volumeSfx > 0)}
                          aria-label={sonActif && volumeSfx > 0 ? 'Couper les sons du jeu' : 'Activer les sons du jeu'}
                          onClick={() => onToggleSfxMute?.()}
                        >
                          {sonActif && volumeSfx > 0 ? '🔊' : '🔇'}
                        </button>
                        <output htmlFor="rpg-settings-sfx-volume" className="rpg-settings__volume-value">
                          {sonActif ? Math.round(volumeSfx * 100) : 0} %
                        </output>
                      </div>
                    </div>
                    <input
                      id="rpg-settings-sfx-volume"
                      type="range"
                      className="rpg-settings__slider rpg-settings__slider--sfx"
                      min="0"
                      max="100"
                      step="1"
                      value={sonActif ? Math.round(volumeSfx * 100) : 0}
                      aria-label="Volume des sons du jeu"
                      onChange={(event) => onChangeVolumeSfx?.(Number(event.target.value) / 100)}
                    />
                  </div>

                  <div className="rpg-settings__volume-row">
                    <div className="rpg-settings__volume-head">
                      <label htmlFor="rpg-settings-voice-volume" className="rpg-settings__volume-label">
                        <strong>Voix des personnages</strong>
                        <small>Répliques et voix d’arrivée des personnages</small>
                      </label>
                      <div className="rpg-settings__volume-actions">
                        <button
                          type="button"
                          className={`rpg-settings__channel-mute${sonActif && volumeVoix > 0 ? ' is-on' : ''}`}
                          aria-pressed={Boolean(sonActif && volumeVoix > 0)}
                          aria-label={sonActif && volumeVoix > 0 ? 'Couper les voix des personnages' : 'Activer les voix des personnages'}
                          onClick={() => onToggleVoiceMute?.()}
                        >
                          {sonActif && volumeVoix > 0 ? '🔊' : '🔇'}
                        </button>
                        <output htmlFor="rpg-settings-voice-volume" className="rpg-settings__volume-value">
                          {sonActif ? Math.round(volumeVoix * 100) : 0} %
                        </output>
                      </div>
                    </div>
                    <input
                      id="rpg-settings-voice-volume"
                      type="range"
                      className="rpg-settings__slider rpg-settings__slider--voice"
                      min="0" max="100" step="1"
                      value={sonActif ? Math.round(volumeVoix * 100) : 0}
                      aria-label="Volume des voix des personnages"
                      onChange={(event) => onChangeVolumeVoix?.(Number(event.target.value) / 100)}
                    />
                  </div>

                  <div className="rpg-settings__volume-row">
                    <div className="rpg-settings__volume-head">
                      <label htmlFor="rpg-settings-music-volume" className="rpg-settings__volume-label">
                        <strong>Musiques</strong>
                        <small>Thème principal, musiques des plateaux et ambiances des tours de l’Histoire</small>
                      </label>
                      <div className="rpg-settings__volume-actions">
                        <button
                          type="button"
                          className={`rpg-settings__channel-mute${sonActif && volumeMusique > 0 ? ' is-on' : ''}`}
                          aria-pressed={Boolean(sonActif && volumeMusique > 0)}
                          aria-label={sonActif && volumeMusique > 0 ? 'Couper les musiques' : 'Activer les musiques'}
                          onClick={() => onToggleMusicMute?.()}
                        >
                          {sonActif && volumeMusique > 0 ? '♫' : '🔇'}
                        </button>
                        <output htmlFor="rpg-settings-music-volume" className="rpg-settings__volume-value">
                          {sonActif ? Math.round(volumeMusique * 100) : 0} %
                        </output>
                      </div>
                    </div>
                    <input
                      id="rpg-settings-music-volume"
                      type="range"
                      className="rpg-settings__slider rpg-settings__slider--music"
                      min="0"
                      max="100"
                      step="1"
                      value={sonActif ? Math.round(volumeMusique * 100) : 0}
                      aria-label="Volume des musiques"
                      onChange={(event) => onChangeVolumeMusique?.(Number(event.target.value) / 100)}
                    />
                  </div>
                </div>
              </section>
              {/* La mise à jour de l'installeur Windows, pilotée depuis le jeu.
                  Hors coque PC, le composant ne rend rien (pont absent). */}
              {desktopMode && <RpgMiseAJourCarte />}
              <RpgAssetsJeuCarte />
              {desktopMode && desktopAccount && onSignOut && (
                <section className="rpg-settings__card rpg-settings__account" aria-label="Compte Let's Play">
                  <div className="rpg-settings__card-head">
                    <div>
                      <span className="rpg-settings__eyebrow">COMPTE PC</span>
                      <h3>Compte connecté</h3>
                    </div>
                    <span className="rpg-settings__status is-on">Actif</span>
                  </div>
                  <p className="rpg-settings__desc">
                    Session ouverte avec{' '}
                    <strong>{compteDesktopLabel}</strong>.
                    {' '}Votre progression synchronisée reste liée à ce compte.
                  </p>
                  <button
                    type="button"
                    className="rpg-settings__signout"
                    onClick={deconnecterCompteDesktop}
                  >
                    <span aria-hidden="true">⏻</span> Se déconnecter
                  </button>
                </section>
              )}
            </div>
          </main>
        )}
        {/* L’onglet Messagerie : la messagerie Let’s Talk vit dans le jeu —
            discussions et défis du duel en ligne, sans quitter la table. */}
        {screen === 'messagerie' && (
          <RpgMessageriePanel variante="ecran" />
        )}
        <footer className="rpg-mode-menu__footer"><span>LE SABLIER</span><span>STRATÉGIE · CRÉATURES · MAGIE</span></footer>
      </div>
      {/* La cérémonie du coffre : devant la couche du menu, et devant le
          retournement des paquets qu'un coffre du cycle vient d'ouvrir. */}
      {coffreOuvert && (
        <RpgCoffreOuverture
          coffre={coffreOuvert.coffre}
          paquetsObtenus={coffreOuvert.paquets}
          onFermer={() => { play('menu'); setCoffreOuvert(null); }}
          onPlaySfx={play}
        />
      )}
      {/* Le retournement des paquets d'un coffre, monté ici parce que l'accueil
          n'est pas l'écran du Souk : sans lui, les cartes du Coffre du cycle
          seraient rangées en silence. Il attend que les pièces soient refermées
          (`!coffreOuvert`) pour ne pas animer deux cérémonies à la fois, et
          laisse la main au Souk quand c'est lui qui a ouvert le paquet. */}
      {ouverture && !coffreOuvert && screen !== 'souk' && (
        <RpgBoosterOuverture
          key={ouverture.lancementIndex ?? 'standard'}
          decks={decksMaison}
          onVoirDecks={ouvrirDeckDepuisBooster}
          ouverture={ouverture}
          cardArt={cardArt}
          onFermer={onFermerOuverture}
          onPlaySfx={play}
        />
      )}
      {partieRapideOuverte && (
        <div
          className="rpg-partie-rapide__overlay"
          role="presentation"
          onClick={(event) => { if (event.target === event.currentTarget) setPartieRapideOuverte(false); }}
          onKeyDown={(event) => { if (event.key === 'Escape') setPartieRapideOuverte(false); }}
        >
          <div
            className="rpg-partie-rapide"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rpg-partie-rapide-title"
            aria-describedby="rpg-partie-rapide-desc"
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <header className="rpg-partie-rapide__header">
              <div>
                <span className="rpg-mode-menu__eyebrow">PARTIE RAPIDE · CONTRE L’ORDINATEUR</span>
                <h2 id="rpg-partie-rapide-title">Choisissez votre deck</h2>
                <p id="rpg-partie-rapide-desc">Sélectionnez l’un de vos decks disponibles pour lancer immédiatement un duel contre l’ordinateur. Le sorcier jouera un deck adapté pour vous affronter.</p>
              </div>
              <button type="button" className="rpg-partie-rapide__close" aria-label="Fermer la fenêtre" onClick={() => setPartieRapideOuverte(false)}>✕</button>
            </header>
            <div className="rpg-partie-rapide__grid" role="list">
              {(() => {
                const decksJouables = decksTous.filter((deck) => deckSeJoue(deck, collection, exemplaires));
                if (!decksJouables.length) {
                  return <p className="rpg-partie-rapide__empty">Aucun deck disponible. Construisez un deck dans l’atelier pour débloquer une partie rapide.</p>;
                }
                return decksJouables.map((deck) => {
                  const selectionne = partieRapideChoix === deck.id;
                  const couleurLabel = deckColorLabel(deck);
                  const total = deck.cardIds.length;
                  const stats = deckStats(deck);
                  return (
                    <button
                      key={deck.id}
                      type="button"
                      role="listitem"
                      className={`rpg-partie-rapide__deck${selectionne ? ' is-selected' : ''}`}
                      aria-pressed={selectionne}
                      aria-label={`Deck ${deck.name} : ${couleurLabel}, ${total} cartes`}
                      onClick={() => { play('menu'); setPartieRapideChoix(deck.id); }}
                    >
                      <span className="rpg-partie-rapide__deck-art" aria-hidden="true" style={{ backgroundImage: `url("${deckBoxArtUrl(deck)}")` }} />
                      <span className="rpg-partie-rapide__deck-body">
                        <strong className="rpg-partie-rapide__deck-name">{deck.name}</strong>
                        <small className="rpg-partie-rapide__deck-couleur">{deckColorGlyph(deck)} {couleurLabel}</small>
                        <span className="rpg-partie-rapide__deck-meta">{total} cartes · {stats.creatures} créatures · {stats.magies + stats.armes} sorts & armes</span>
                        {deck.archetype && <span className="rpg-partie-rapide__deck-archetype">{deck.archetype}</span>}
                      </span>
                      {selectionne && <span className="rpg-partie-rapide__check" aria-hidden="true">✓</span>}
                      {deck.id === selectedDeckId && <span className="rpg-partie-rapide__badge">Actuel</span>}
                    </button>
                  );
                });
              })()}
            </div>
            <footer className="rpg-partie-rapide__actions">
              <button type="button" className="rpg-btn rpg-btn--ghost" onClick={() => setPartieRapideOuverte(false)}>Annuler</button>
              <button
                type="button"
                className="rpg-btn rpg-btn--primary"
                disabled={!partieRapideChoix || !decksTous.find((deck) => deck.id === partieRapideChoix && deckSeJoue(deck, collection, exemplaires))}
                onClick={() => {
                  const deck = decksTous.find((d) => d.id === partieRapideChoix);
                  if (!deck || !deckSeJoue(deck, collection, exemplaires)) return;
                  play('select');
                  onSelectDeck(deck.id);
                  onStartGame(deck.id);
                  setPartieRapideOuverte(false);
                }}
              >
                Lancer la partie
              </button>
            </footer>
          </div>
        </div>
      )}
      {/* Partie en cours : le bouton de reprise flotte en bas au centre, visible
          sans défiler quel que soit l'onglet du menu. */}
      {hasGame && (
        <button type="button" className="rpg-menu-button rpg-menu-button--resume rpg-menu-button--floating rpg-menu-button--resume-pulse" onClick={() => { play('select'); onResumeGame(); }}>
          <span className="rpg-menu-button__icon">↩</span>
          <span className="rpg-menu-button__text">
            <strong>Reprendre le duel en cours</strong>
            <small>Une partie n'est pas terminée</small>
          </span>
          <span className="rpg-resume-badge" aria-hidden="true">!</span>
        </button>
      )}
    </section>
  );
}

/**
 * Ménage des images de cartes détruites : tout fantôme dont l'animation est
 * terminée depuis longtemps disparaît. Une minuterie perdue — onglet mis en
 * veille par le téléphone, application repassée en arrière-plan — ne peut
 * donc plus laisser une carte morte posée sur le champ de bataille.
 */
function nettoyerFantomes(effets, maintenant = Date.now()) {
  const restants = effets.filter((effet) => !effet.expireA || effet.expireA > maintenant);
  return restants.length === effets.length ? effets : restants;
}

/**
 * Le joueur a demandé moins d'animations : on les lui épargne. Délègue au
 * module de réglages, qui combine le mode réduit forcé dans les paramètres et
 * la préférence système `prefers-reduced-motion`.
 */
function animationsReduites() {
  return rpgAnimationsReduites();
}

/** Le temps entre deux pas du sorcier : assez pour suivre la carte qui change
 *  de case, assez court pour ne pas ralentir la partie. */
const PAS_SORCIER_MS = 480;
const PAS_SORCIER_REDUIT_MS = 120;

const delaiPasSorcier = () => (animationsReduites() ? PAS_SORCIER_REDUIT_MS : PAS_SORCIER_MS);

/** Vrai quand le geste part d'un champ de saisie (nom de deck, filtre…) :
 * les raccourcis clavier du duel ne doivent pas voler la saisie. */
function vientDunChampDeSaisie(cible) {
  const balise = cible?.tagName;
  return balise === 'INPUT' || balise === 'TEXTAREA' || balise === 'SELECT' || Boolean(cible?.isContentEditable);
}

// ── SFX réactifs du duel : pioche, destruction, impact, victoire/défaite, phases ──
// Monté seulement pendant la partie : ses hooks ne doivent pas passer après les
// retours anticipés de RpgDuelPage (menu, duel absent), sinon l'ordre des hooks
// change d'un rendu à l'autre et la page plante au lancement.
function SfxReactifsDuel({ vainqueur, attenteFin = 0, phaseDuelActive, cartesEnDestruction, impactEcran, jouerSfx }) {
  const prevVainqueurRef = useRef(null);
  const prevPhaseRef = useRef(null);
  const prevDestructionCountRef = useRef(0);
  useEffect(() => {
    if (vainqueur && prevVainqueurRef.current !== vainqueur) {
      jouerSfx(vainqueur === 'joueur' ? 'victoire' : 'defaite', attenteFin / 1000);
    }
    prevVainqueurRef.current = vainqueur;
  }, [vainqueur]);
  useEffect(() => {
    // La déclaration d'attaque a son propre repère sonore. La fenêtre de
    // blocage, elle, s'ouvre dans le même geste : aucun bruit de page tournée
    // ne vient par-dessus le clic de l'attaquant.
    if (phaseDuelActive && prevPhaseRef.current && prevPhaseRef.current !== phaseDuelActive
      && phaseDuelActive === 'attaque') {
      jouerSfx('phase');
    }
    prevPhaseRef.current = phaseDuelActive;
  }, [phaseDuelActive]);
  useEffect(() => {
    if (cartesEnDestruction.length > prevDestructionCountRef.current) {
      // Une carte que la roue de feu a consumée garde son adieu mais pas son
      // bruit : le feu a déjà sonné au moment du coup (`flammeJouee`). Une
      // créature prise en cale par Abordage rejoint son capteur par la chaîne
      // sans jamais mourir : c'est le cliquetis de chaînes qui sonne, pas la destruction.
      const nouvellesDestructions = cartesEnDestruction
        .slice(prevDestructionCountRef.current)
        .filter((effet) => !effet.flammeJouee && !effet.priseEnCale && !effet.abordage);
      if (nouvellesDestructions.length) {
        jouerSfx(nouvellesDestructions.some((effet) => effet.bruleeParBraise)
          ? 'flame_gust'
          : 'destruction_hit');
      }
    }
    prevDestructionCountRef.current = cartesEnDestruction.length;
  }, [cartesEnDestruction]);
  useEffect(() => {
    if (impactEcran && impactEcran.mode !== 'combat') {
      jouerSfx(impactEcran.mode === 'received' ? 'degats' : 'degats_sorcier');
      jouerSfx('impact', 0.08);
    }
  }, [impactEcran?.token]);
  return null;
}

// ── Horloge PvP isolée : son tick à la seconde ne redessine que le badge ⏱,
//    jamais les 10 000 lignes du plateau ni les cartes sur table. ──────────
const HorlogePvp = memo(function HorlogePvp({ echeance, statut, vainqueur, pvpRef, pvpHorlogeExpireeRef }) {
  const [maintenantPvp, setMaintenantPvp] = useState(() => Date.now());
  useEffect(() => {
    if (!echeance || statut !== 'en_cours') return undefined;
    setMaintenantPvp(Date.now());
    const id = window.setInterval(() => {
      const t = Date.now();
      setMaintenantPvp(t);
      if (t >= Date.parse(echeance) && pvpHorlogeExpireeRef.current !== echeance) {
        pvpHorlogeExpireeRef.current = echeance;
        pvpRef.current?.onRafraichir?.();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [echeance, statut]);
  if (!echeance || vainqueur) return null;
  const msRestantesPvp = Math.max(0, Date.parse(echeance) - maintenantPvp);
  const chronoPvp = tempsRestant(echeance, maintenantPvp);
  if (!chronoPvp) return null;
  return (
    <span
      className={`rpg-duel-nav__pvp-clock${msRestantesPvp <= 15000 ? ' is-urgent' : ''}`}
      title="Temps restant pour ce coup"
    >
      ⏱ {chronoPvp}
    </span>
  );
});

// The MOBA reuses the same card and detail rendering as the classic table.
export const RPG_RENDU_MOBA = Object.freeze({ AnnonceTour, HoverCardPreview, dureeAnnonceTour: RPG_ANNONCE_TOUR_DUREE, TableCard, ManaCost, CardStatIcon, CarteMulligan, ApercuCarteAppuiLong, SpellAnnouncement, FantomeCarteDetruite, CercleMagique, FaceDownHand, CardPile, CimetiereCarousel, RoueDeFeu, TempeteSable, FluxManaTrack, FullscreenIcon, BlockerArrows, ChoixManaEssai, VolumesDuel, PhaseTrack, CombatFeedEvent });

// Un coup peut être entièrement absorbé sans faire baisser les points de vie.
function campTouche(avant, apres) {
  return rpgCampTouche(avant, apres);
}

export default function RpgDuelPage({ joueurDeck, sorcierDeck, sorcierPuissance = 2, rng = Math.random, variantesPlateaux = false, pvp = null } = {}) {
  const modePvp = Boolean(pvp);
  const pvpRef = useRef(pvp);
  pvpRef.current = pvp;
  const pvpEnVolCountRef = useRef(0);
  // La dernière créature adverse qui a eu son vol, et la relance qui la pose.
  const pvpVolVuRef = useRef(null);
  const [pvpRelance, setPvpRelance] = useState(0);
  const pvpSeqAppliqueRef = useRef(null);
  const pvpHorlogeExpireeRef = useRef(null);
  const [confirmerAbandonPvp, setConfirmerAbandonPvp] = useState(false);
  const [ecran, setEcranBrut] = useState(() => (pvp ? 'partie' : 'jouer'));
  const setEcran = useCallback((destination) => setEcranBrut((courant) => (
    normaliserEcranJeu(typeof destination === 'function' ? destination(courant) : destination)
  )), []);
  const selectionAscension = useReserveAscension();
  const reserveAscensionOuverte = selectionAscension.cote;
  const ouvrirReserveAscension = (cote, bouton) => selectionAscension.ouvrir(duelRef.current, cote, bouton);
  useEffect(() => { selectionAscension.fermer(); }, [ecran, selectionAscension.fermer]);
  const ecranPrecedentRef = useRef(ecran);
  const historiqueEcransRef = useRef([]);
  const retourEnCoursRef = useRef(false);
  const retourMobaRef = useRef(null);
  useEffect(() => {
    if (ecran === ecranPrecedentRef.current) return;
    if (retourEnCoursRef.current) retourEnCoursRef.current = false;
    else historiqueEcransRef.current = avancerEcranJeu(historiqueEcransRef.current, ecranPrecedentRef.current, ecran);
    ecranPrecedentRef.current = ecran;
  }, [ecran]);
  const duelRef = useRef(null);
  const evolutionPreloadImagesRef = useRef(new Map());
  // Seul le guide porte encore du foil : pas de suivi global dans les menus
  // et catalogues lorsque leurs aperçus statiques sont ouverts.
  useLumiereCartes(ecran === 'guide');
  const authContext = useContext(AuthContext);
  const authUser = authContext?.user ?? null;
  const desktopMode = typeof window !== 'undefined' && Boolean(window.letsPlayDesktop);
  const desktopAccount = authContext?.session?.user ?? null;
  const onSignOut = authContext?.signOut;
  // Présent pour un visiteur sans compte, sur la route solo seulement.
  const invite = useInviteSablier();
  const [nomProfilJoueur, setNomProfilJoueur] = useState(() => profileNameFallback(authUser));
  useEffect(() => {
    let vivant = true;
    setNomProfilJoueur(profileNameFallback(authUser));
    if (!authUser?.id || authContext?.isDemo || !supabase) return undefined;
    supabase.from('profiles').select('display_name, username').eq('id', authUser.id).maybeSingle()
      .then(({ data, error }) => {
        if (!vivant || error) return;
        const name = [data?.display_name, data?.username, String(authUser.id).slice(0, 8)]
          .find((value) => typeof value === 'string' && value.trim())?.trim();
        if (name) setNomProfilJoueur(name);
      })
      .catch(() => {});
    return () => { vivant = false; };
  }, [authUser, authContext?.isDemo]);
  const [tutorielActif, setTutorielActif] = useState(false);
  // Terminer sans modifier les combats PvP déjà annoncés avant la mise à jour.
  const combatAncienPvp = Boolean(modePvp && duelRef.current?.phase === 'blocage'
    && duelRef.current?.combatDeclare && !duelRef.current.combatDeclare.cibleIndividuelle);
  const combatCollectif = combatAncienPvp;
  const [tutorielId, setTutorielId] = useState(null);
  const [etapeTutorielId, setEtapeTutorielId] = useState(null);
  // La récompense affichée après la dernière étape (le temps d'un toast).
  const [recompenseTutoriel, setRecompenseTutoriel] = useState(null);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.LetsPlayAndroid) return undefined;
    const retourJeu = () => {
      if (reserveAscensionOuverte) return selectionAscension.retour();
      if (ecran === 'moba' && retourMobaRef.current) return retourMobaRef.current();
      if (ecran === 'jouer') return true; // Le bouton physique ne quitte jamais le jeu.
      if (modePvp) { pvpRef.current?.onQuitter?.(); return true; }
      const precedent = reculerEcranJeu(historiqueEcransRef.current, ecran);
      historiqueEcransRef.current = precedent.historique;
      retourEnCoursRef.current = true;
      setEcran(precedent.ecran);
      return true;
    };
    window.letsPlayGameBack = retourJeu;
    return () => { if (window.letsPlayGameBack === retourJeu) delete window.letsPlayGameBack; };
  }, [ecran, modePvp, reserveAscensionOuverte]);
  // La coque du jeu (`.rpg-battle`) : menu, catalogues et duel partagent le même
  // élément — React garde le nœud d'un écran à l'autre —, donc le plein écran
  // survit au lancement d'une partie comme au retour au menu.
  const shellRef = useRef(null);
  // La couche immersive reste active sur tous les écrans du Sablier. Le natif
  // du navigateur peut se fermer (Échap), mais jamais celui de la coque du jeu.
  const rentrerPleinEcranRef = useRef(null);
  const { active: pleinEcran, enter: entrerPleinEcran } = useGameFullscreen(shellRef, {
    onNativeExit: () => rentrerPleinEcranRef.current?.(),
    // Dans un navigateur mobile, le verrou Screen Orientation exige d'abord
    // le plein écran natif. Android natif reçoit déjà le verrou via MainActivity.
    onNativeEnter: () => {
      try {
        const verrou = window.screen?.orientation?.lock?.('landscape');
        verrou?.catch?.(() => {});
      } catch { /* navigateur sans verrou d'orientation */ }
    },
  });
  // `survol` : la souris sait-elle survoler ?
  const [viewport, setViewport] = useState({ mobile: false, survol: true });
  useEffect(() => {
    const update = () => {
      // Une fenêtre PC étroite reste pilotée à la souris : la classer tactile
      // désactive notamment l’ancrage de la main à gauche. La largeur seule
      // ne sert de repli que lorsqu’aucune souris avec survol n’est annoncée.
      const souris = Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);
      const mobile = Boolean(window.LetsPlayAndroid)
        || Boolean(window.matchMedia?.('(pointer: coarse)').matches)
        || (!souris && Boolean(window.matchMedia?.('(max-width: 1100px)').matches));
      // Le survol n'existe pas au doigt : là, l'aperçu rapide passe par l'appui
      // long d'une seconde. `matchMedia` absent (WebView ancienne) : on suppose
      // la souris, et l'appui long reste armé de toute façon.
      const survol = typeof window.matchMedia === 'function' ? window.matchMedia('(hover: hover)').matches : true;
      setViewport({ mobile, survol });
    };
    update();
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('resize', update); };
  }, []);

  // Aucun mode fenêtré : la couche couvre l'écran dès le montage, sans geste.
  // Dans l'APK, Android masque lui-même les barres système : ne PAS appeler la
  // Fullscreen API de la WebView, qui consomme le premier Retour pour la fermer.
  // Dans un navigateur, seul un geste peut demander le natif ; la couche fixe
  // reste en place même après Échap ou un refus du navigateur.
  useEffect(() => {
    rentrerPleinEcranRef.current = () => entrerPleinEcran({ pinned: true, native: false });
    rentrerPleinEcranRef.current();
    if (window.LetsPlayAndroid) return undefined;
    const demanderNatif = (event) => {
      if (gesteSurMiseAJourDesktop(event)) return;
      entrerPleinEcran({ pinned: true });
    };
    window.addEventListener('pointerdown', demanderNatif, true);
    window.addEventListener('keydown', demanderNatif, true);
    return () => {
      window.removeEventListener('pointerdown', demanderNatif, true);
      window.removeEventListener('keydown', demanderNatif, true);
    };
  }, [entrerPleinEcran]);

  // ── Synchronisation temps réel d'un duel PvP (toujours avant tout return conditionnel) ──
  useEffect(() => {
    if (!modePvp || !pvp?.vue) return;
    // Les plateaux du duel en ligne se résolvent dans leur propre effet, plus
    // bas : il lit le profil déballé après cet effet-ci, et le choix de table
    // du joueur avec lui.

    const entrant = structuredClone(pvp.vue);
    if (entrant.phase === 'blocage' && entrant.combatDeclare?.cote === 'sorcier') {
      entrant.fenetreReponse = true;
    }

    // Premier montage (ou reconnexion en cours de duel) : pose l'état tel quel.
    if (!duelRef.current) {
      duelRef.current = entrant;
      pvpSeqAppliqueRef.current = pvp.seq ?? null;
      instantanePiocheRef.current = {
        joueur: { deck: entrant.joueur.deckCount ?? entrant.joueur.deck.length, main: entrant.joueur.mainCount ?? entrant.joueur.main.length },
        sorcier: { deck: entrant.sorcier.deckCount ?? entrant.sorcier.deck.length, main: entrant.sorcier.mainCount ?? entrant.sorcier.main.length },
      };
      if (entrant.phase === 'blocage' && entrant.combatDeclare?.cote === 'sorcier') {
        const ids = entrant.combatDeclare.attaquants ?? [];
        setCombatEntrant({
          coteAttaquant: 'sorcier',
          attaquants: ids,
          blocages: Object.fromEntries(ids.map((id) => [id, entrant.combatDeclare.blocages?.[id] ?? []])),
          repartitions: {},
          ciblesAttaque: entrant.combatDeclare.ciblesAttaque ?? {},
          bannieresAppliquees: Boolean(entrant.combatDeclare.bannieresAppliquees),
          cibleIndividuelle: entrant.combatDeclare.cibleIndividuelle,
        });
      }
      if (entrant.arriveeEnAttente?.cote === 'joueur' && entrant.arriveeEnAttente.interceptionAttaque) setCibleEnCours(entrant.arriveeEnAttente.carteId);
      jouerSfx('apparition');
      force();
      return;
    }

    if (pvpEnVolCountRef.current > 0) return;
    if (pvp.seq !== undefined && pvp.seq === pvpSeqAppliqueRef.current && entrant.fin?.gagnant === duelRef.current.fin?.gagnant) {
      return;
    }

    const avant = duelRef.current;
    // La carte adverse vole d'abord jusqu'à sa case ; l'état reçu s'applique à
    // la pose. Un état plus récent arrivé entre-temps attend la même pose.
    if (actionVolRef.current?.cote === 'sorcier') return;
    const poseAdverse = cartePoseeParAdversaire(avant, entrant);
    if (poseAdverse && pvpVolVuRef.current !== poseAdverse.id) {
      pvpVolVuRef.current = poseAdverse.id;
      if (demarrerVolAdverse(poseAdverse.carteId, () => setPvpRelance((n) => n + 1))) return;
    }
    const champAvant = prendreInstantaneChamp();
    duelRef.current = entrant;
    if (entrant.arriveeEnAttente?.cote === 'joueur' && entrant.arriveeEnAttente.interceptionAttaque) setCibleEnCours(entrant.arriveeEnAttente.carteId);
    pvpSeqAppliqueRef.current = pvp.seq ?? pvpSeqAppliqueRef.current;

    animerModificationsChamp(champAvant, entrant.combatDeclare?.attaquants ?? [], 0);
    // En PvP la résolution est faite par l'arbitre : seul le journal reçu
    // contient le raté, pas le résumé local d'une résolution de combat.
    for (const son of rpgSonsAttaquesRateesAnimations(entrant.combatAnimations, champAvant.combatAnimationIds)) jouerSfx(son.nom, son.delai);
    const direct = avant.combatDeclare?.cibleIndividuelle?.cibleId === null && !entrant.combatDeclare;
    const vaincuPvp = direct && !avant.fin?.gagnant ? campDuCoupFinal(entrant.fin?.gagnant, 1) : null;
    if (vaincuPvp && !animationsReduites()) setCoupFinal({ token: `pvp-${pvp.seq}`, camp: vaincuPvp });
    if (campTouche(avant.joueur, entrant.joueur)) declencherImpactEcran('received', { attaqueDirecte: direct });
    if (campTouche(avant.sorcier, entrant.sorcier)) declencherImpactEcran('dealt', { attaqueDirecte: direct });

    const retoursTenacite = rpgRetoursTenaciteEntreEtats(avant, entrant);
    jouerVoixArrivees(retoursTenacite.filter((entree) => entree.cote === 'joueur'));
    const idsAvantAdverse = new Set((avant.sorcier?.creatures ?? []).map((e) => e.id));
    const nouvellesCreaturesAdverses = (entrant.sorcier?.creatures ?? []).filter((e) => !idsAvantAdverse.has(e.id));
    // Une arrivée adverse qui désigne encore sa cible ne sonne pas à la pose :
    // son souffle part quand l'adversaire désigne sa victime, et seulement si
    // la victime encaisse (`arriveeAdverseClose`). Même règle que pour le
    // joueur (`finaliserPoseCreature` / `resoudreCible`).
    const arriveeAdverseEnAttente = entrant.arriveeEnAttente?.cote === 'sorcier'
      ? entrant.arriveeEnAttente.carteId : null;
    const arriveeAdverseClose = avant.arriveeEnAttente?.cote === 'sorcier'
      && avant.arriveeEnAttente.carteId !== arriveeAdverseEnAttente
      ? avant.arriveeEnAttente.carteId : null;
    // Les PV des créatures du joueur : une arrivée « renoncée » ne blesse rien
    // et ne fait donc pas de flamme.
    const pvCreaturesJoueur = (etat) => (etat?.joueur?.creatures ?? [])
      .reduce((total, entite) => total + (entite.pv ?? 0), 0);
    const degatsChezJoueur = pvCreaturesJoueur(entrant) < pvCreaturesJoueur(avant);
    if (nouvellesCreaturesAdverses.length) {
      // Plus de bruit de pose : une créature entre en jeu avec sa voix
      // (`rpgArrivalVoices.js`) ou l'accueil de son élément, jamais avec un
      // claquement de carte.
      const sonFoudre = nouvellesCreaturesAdverses
        .map((entite) => rpgFoudreSoundFor(cardById(entite.carteId), 'arrival'))
        .find(Boolean);
      const sonFeu = rpgFireSoundFor(cardById(nouvellesCreaturesAdverses[0].carteId), 'arrival');
      // Le souffle d'une arrivée encore en attente de cible est tu : il sonne
      // au clic de désignation, comme côté joueur.
      const souffleDiffere = Boolean(arriveeAdverseEnAttente)
        && nouvellesCreaturesAdverses.some((entite) => entite.carteId === arriveeAdverseEnAttente);
      if (!souffleDiffere) {
        if (sonFoudre) jouerSfx(sonFoudre);
        else if (sonFeu) jouerSfx(sonFeu);
      }
      // Les journaux WeakMap du moteur ne traversent pas l'instantané PvP :
      // l'arrivée d'une créature adverse s'y constate par différence de champ.
      // La voix propre à la carte tient l'accueil ; le quai, le cri pirate et
      // la réplique naine ne restent que pour les créatures sans voix.
      jouerVoixArrivees(nouvellesCreaturesAdverses.map((entite) => (
        retoursTenacite.find((entree) => entree.entityId === entite.id) ?? { carteId: entite.carteId }
      )));
      for (const entite of nouvellesCreaturesAdverses) {
        if (rpgACarteUneVoix(entite.carteId)) continue;
        const carteNouvelle = cardById(entite.carteId);
        if (cardHasPrintedType(carteNouvelle, 'Navire')) jouerSfx(RPG_NAVIRE_ARRIVEE_SFX);
        else if (rpgEstCartePirate(carteNouvelle)) jouerArriveePirate();
        else if (rpgDwarfSoundFor(carteNouvelle, 'arrival')) jouerSfx(RPG_DWARF_DIALOGUE_SFX);
      }
    }

    if (arriveeAdverseClose && degatsChezJoueur) {
      jouerSfx(sonArriveeALaDesignation(cardById(arriveeAdverseClose)));
    }

    const cimetiereAvantLen = avant.sorcier?.cimetiere?.length ?? 0;
    const nouvellesCimetiere = (entrant.sorcier?.cimetiere ?? []).slice(cimetiereAvantLen);
    const magieAdverse = nouvellesCimetiere.map((id) => cardById(id)).find((c) => c?.kind === 'magie');
    if (magieAdverse) {
      annoncerMagieSorcier(magieAdverse, {
        nom: magieAdverse.effet?.cible === 'sorcier' ? (nomProfilJoueur || 'Vous') : 'Le champ de bataille',
        targetPlate: magieAdverse.effet?.cible === 'sorcier' ? 'joueur' : null,
        targetIds: [],
      });
    }

    if (entrant.phase === 'blocage' && entrant.combatDeclare?.cote === 'sorcier') {
      const ids = entrant.combatDeclare.attaquants ?? [];
      setCombatEntrant((courant) => {
        if (courant?.coteAttaquant === 'sorcier') {
          const vivants = new Set(ids);
          return {
            ...courant,
            attaquants: ids,
            ciblesAttaque: { ...(entrant.combatDeclare.ciblesAttaque ?? {}) },
            cibleIndividuelle: entrant.combatDeclare.cibleIndividuelle,
            blocages: Object.fromEntries(ids.map((id) => [id, courant.blocages?.[id] ?? []]).filter(([id]) => vivants.has(id))),
          };
        }
        // L'acier ne s'annonce que s'il va frapper : une vague de flèches se
        // tait jusqu'à la résolution (`rpgAttackAudio.js`).
        if (rpgVagueAnnonceAcier(ids, entrant.combatDeclare.ciblesAttaque)) jouerSfx('attackers_confirm');
        animerEntites(ids, 'attack', 650);
        return {
          coteAttaquant: 'sorcier',
          attaquants: ids,
          blocages: Object.fromEntries(ids.map((id) => [id, entrant.combatDeclare.blocages?.[id] ?? []])),
          repartitions: {},
          ciblesAttaque: entrant.combatDeclare.ciblesAttaque ?? {},
          bannieresAppliquees: Boolean(entrant.combatDeclare.bannieresAppliquees),
          cibleIndividuelle: entrant.combatDeclare.cibleIndividuelle,
        };
      });
    } else if (avant.phase === 'blocage' && entrant.phase !== 'blocage') {
      setCombatEntrant(null);
      setBloqueurSelectionne(null);
    }

    force();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modePvp, pvp?.seq, pvp?.statut, pvp?.vue, pvpRelance]);

  // Une victoire d'étage est traitée UNE fois par session. Les étages sont
  // sauvegardés avant l'après-duel ; la chronique reste une lecture séparée dans
  // l'Atlas et ne s'avance jamais au simple résultat d'un combat.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (!duelCourant || !histoireEtageId || rpgVainqueur(duelCourant) !== 'joueur') return;
    const session = sessionDuelRef.current;
    if (histoireVictoireMarqueeRef.current === session) return;
    histoireVictoireMarqueeRef.current = session;
    // La Tour de la semaine : la victoire vit dans le portefeuille avec son
    // gain, jamais dans la progression de la Conquête.
    if (etageSemaineParId(histoireEtageId)) {
      const paiement = noterEvenementDuel({ type: 'duel-gagne', mode: 'semaine', etageId: histoireEtageId });
      setAnnonceGain({
        session,
        gain: paiement?.gain ?? 0,
        butin: paiement?.butin ?? 0,
        xp: paiement?.xp ?? 0,
        niveaux: paiement?.niveaux ?? 0,
        premiere: Boolean(paiement?.premiere),
        libre: false,
      });
      if (paiement?.premiere) noterEvenementDuel({ type: 'etage-deblaye', etageId: histoireEtageId, premiere: true });
      return;
    }
    // Le premier déblayage est celui qui paie : l'état de la tour est lu AVANT
    // `enregistrerVictoire`, sinon tout étage paraîtrait déjà conquis.
    const premiere = !etageEstVaincu(progressionHistoireRef.current, histoireEtageId);
    const tourId = etageHistoireParId(histoireEtageId)?.tour?.id ?? null;
    const maj = enregistrerVictoire(histoireEtageId);
    // Depuis le Souk (dossier 13), une victoire ne donne plus de cartes : elle
    // **ouvre** celles de l'étage au Souk — et elle paie (50 ◈ au premier
    // déblayage, 10 ◈ au rejeu). Les deux événements du contrat font avancer
    // les quêtes du jour ; `etage-deblaye` porte la garde « premier déblayage »
    // de la quête du palier suivant, et c'est `duel-gagne` qui paie.
    // La victoire raconte aussi l'état de la tour APRÈS le déblayage : si plus
    // aucun étage ne résiste, le butin de la tour (+200 ◈) tombe avec le gain
    // du duel — une fois par tour, la garde vit dans le portefeuille.
    const sommet = tourId ? resumeTourHistoire(tourId, maj) : null;
    const tourComplete = Boolean(sommet && sommet.total > 0 && sommet.vaincus >= sommet.total);
    noterVictoireEtage(histoireEtageId, maj);
    const paiement = noterEvenementDuel({ type: 'duel-gagne', mode: 'tours', etageId: histoireEtageId, tourId, premiere, tourComplete });
    if (paiement?.gain || paiement?.xp) {
      setAnnonceGain({
        session,
        gain: paiement.gain ?? 0,
        butin: paiement.butin ?? 0,
        xp: paiement.xp ?? 0,
        niveaux: paiement.niveaux ?? 0,
        premiere,
        libre: false,
      });
    }
    if (premiere) noterEvenementDuel({ type: 'etage-deblaye', etageId: histoireEtageId, tourId, premiere: true });
  });
  // Un **duel libre** gagné paie 8 ◈ — une fois par session, comme les étages :
  // « Nouvelle partie » incrémente la session, et le duel suivant sera compté.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (!duelCourant || histoireEtageId || tutorielActif || rpgVainqueur(duelCourant) !== 'joueur') return;
    const session = sessionDuelRef.current;
    if (libreVictoireMarqueeRef.current === session) return;
    libreVictoireMarqueeRef.current = session;
    const paiement = noterEvenementDuel({ type: 'duel-gagne', mode: 'libre', premiere: false });
    if (paiement?.gain || paiement?.xp) {
      setAnnonceGain({
        session,
        gain: paiement.gain ?? 0,
        butin: 0,
        xp: paiement.xp ?? 0,
        niveaux: paiement.niveaux ?? 0,
        premiere: false,
        libre: true,
      });
    }
  });

  // « Le sorcier saigne » se compte sur les **PV du sorcier**, pas au point
  // d'appel : toutes les sources y passent — attaques directes, sorts,
  // capacités d'arrivée, échos différés de la Braise — et une action annulée
  // puis rejouée ne compte pas deux fois, puisque l'on émet l'écart entre les
  // dégâts cumulés et ceux déjà annoncés. Un duel neuf remet le compteur à son
  // état de départ sans rien annoncer.
  // Le compteur vient du moteur (`degatsRecus`) : la vie peut dépasser 25 et
  // le maximum suit le gain, l'écart au maximum ne dirait plus rien — seul le
  // cumul des dégâts réellement encaisés compte.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (!duelCourant) return;
    const cumules = Math.max(0, duelCourant.sorcier.degatsRecus ?? 0);
    const memo = degatsSorcierRef.current;
    if (memo.duel !== duelCourant) {
      degatsSorcierRef.current = { duel: duelCourant, annonces: cumules };
      return;
    }
    if (cumules > memo.annonces) {
      const montant = cumules - memo.annonces;
      memo.annonces = cumules;
      noterEvenementDuel({ type: 'degats-infliges', montant });
    }
  });

  // Le plein écran du navigateur exige un geste : on le demande ici. Le hook
  // verrouille ensuite le paysage quand le plein écran natif est confirmé.
  // Dans l'APK, ne jamais ouvrir sa Fullscreen API WebView, sinon Retour
  // fermerait d'abord le plein écran au lieu de naviguer.
  const demanderPleinEcran = () => {
    if (!window.LetsPlayAndroid && window.matchMedia?.('(pointer: coarse)').matches) entrerPleinEcran();
  };
  const reprendrePartie = () => {
    musiqueThemeRef.current?.stop();
    demanderPleinEcran();
    setEcran('partie');
  };
  // Decks maison et collection : l'atelier écrit dans le casier local, le compte
  // connecté synchronise le tout en tâche de fond (`useDecksSablier.js`).
  const {
    decksMaison,
    collection,
    exemplaires,
    statutSync,
    rafraichirCollection,
    enregistrerDeckMaison,
    supprimerDeckMaison,
    noterVictoireEtage,
  } = useDecksSablier();
  const decksTous = [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS, ...decksMaison];
  // Le deck de jeu : celui que le joueur a sélectionné lors d'un lancement précédent
  // (mémorisé sur l'appareil), sinon le premier deck jouable de son étagère.
  const [deckSelectionneId, setDeckSelectionneId] = useState(() => chargerDeckChoisi(decksMaison, collection, exemplaires) ?? deckParDefaut(decksMaison, collection, exemplaires)?.id ?? '');
  // Le deck du duel en cours : changer de sélection dans le menu ne change pas un duel déjà lancé.
  const [deckDuelId, setDeckDuelId] = useState(null);
  // Le deck du sorcier en duel libre (null : celui par défaut, ou un étage du mode Histoire).
  const [deckAdverseId, setDeckAdverseId] = useState(null);
  const choisirDeck = (deckId) => {
    const deck = decksTous.find((candidat) => candidat.id === deckId);
    if (!deckSeJoue(deck, collection, exemplaires)) return false;
    setDeckSelectionneId(deck.id);
    return sauverDeckChoisi(deck.id, decksMaison, collection, exemplaires);
  };
  // En duel classique et en récit, chaque camp garde son terrain ; en
  // Conquête, les deux identifiants désignent celui de l'adversaire pour
  // former une table continue. Avant la première partie, la table d'origine
  // de Bab El sert de décor aux deux.
  const [plateauId, setPlateauId] = useState(PLATEAU_PAR_DEFAUT.id);
  const [plateauAdverseId, setPlateauAdverseId] = useState(PLATEAU_PAR_DEFAUT.id);
  // Mode Histoire : l'étage en cours (null = duel libre).
  const [histoireEtageId, setHistoireEtageId] = useState(null);
  const [preparationEtage, setPreparationEtage] = useState(null);
  const preparationEtageRef = useRef(null);
  // La fin du face à face : sa peinture plonge et s'efface sur la vraie table.
  const [plongee, setPlongee] = useState(null);
  const finirPlongee = useCallback(() => setPlongee(null), []);
  const annulerPreparationEtage = () => { preparationEtageRef.current = null; setPreparationEtage(null); };
  // Le gardien parle une fois avant son premier duel ; ensuite, on combat.
  const [dialogueGardien, setDialogueGardien] = useState(null);
  // Une tour à énigme vient de tomber : le retour s'ouvre sur sa vérité.
  const [tourARouvrirId, setTourARouvrirId] = useState(null);
  useEffect(() => {
    setDialogueGardien(null);
    if (preparationEtageRef.current && preparationEtageRef.current.ecran !== ecran) annulerPreparationEtage();
  }, [ecran]);
  const {
    progression: progressionHistoire, progressionRef: progressionHistoireRef,
    sauvegardeOk: sauvegardeHistoireOk, statutSync: statutSyncHistoire,
    enregistrerVictoire, enregistrerFragmentConquete, enregistrerChoixTour, enregistrerGardienEntendu, effacerProgression,
  } = useRpgStory();
  // La bourse du Souk (dossier 13, lot 2) : les gestes du duel l'alimentent par
  // `noterEvenementDuel`, le solde et les quêtes du jour en sortent. Aucun écran
  // du Souk n'existe encore — l'onglet et la pastille viennent au lot 3 —, mais
  // la boucle tourne déjà : jouer paie, et les quêtes du jour avancent.
  //
  // Elle est branchée APRÈS `useRpgStory` : ses quêtes du jour lisent la
  // progression, pour ne pas proposer « ouvrir le comptoir » tant que le Souk
  // est fermé — y compris au tout premier rendu.
  // Une partie est en cours tant que la table est à l'écran et que le duel
  // (ou la leçon de tutoriel) n'est pas terminé : l'XP gagnée en jouant des
  // cartes y monte en silence, et l'ouverture du paquet de niveau attend la
  // fin de la partie (victoire, défaite ou sortie) pour ne jamais couper un tour.
  const duelPvpEnCours = Boolean(
    (pvp || duelRef.current)
    && pvp?.statut !== 'terminee'
    && !duelRef.current?.fin?.gagnant,
  );
  const duelSoloEnCours = Boolean(
    tutorielActif || (duelRef.current && !rpgVainqueur(duelRef.current)),
  );
  const partieEnCours = ecran === 'partie' && (modePvp ? duelPvpEnCours : duelSoloEnCours);
  const {
    credits, aReclamer: soukAReclamer, quetes: quetesSouk, bourse: portefeuilleSouk,
    statutSync: statutSyncBourse, pousser: pousserBourse,
    noterEvenementDuel: noterEvenementDuelReel, reclamerUneQuete, remplacerUneQuete, reclamerTutoriel,
    reclamerLeCachet, reclamerLeCachetDeLaSemaine,
    acheterBooster, acheterCoffret, rangerCoffret, fermerOuverture, ouverture: ouvertureSouk,
    ouvrirPaquetCoffre, reclamerLancement,
    acheterCarteDirecte, acheterCarteCatalogue, rafraichirEtal,
    acheterIllustration, basculerIllustration,
    // Le profil du joueur (dossier 20) : la barre d'XP, le niveau, et le paquet
    // que chaque palier franchi fait ouvrir au hasard.
    profil: profilJoueur, barreXp, boostersEnAttente: paquetsDePalierEnAttente,
    monteeNiveau, fermerMonteeNiveau, renommerLeProfil,
    // Renommés : la page parle des gestes du **profil**, le hook rend des gestes
    // plus généraux. Sans le renommage ici, le prop vaut `undefined` et le clic
    // ne fait rien — l'emblème semblait impossible à choisir.
    choisirUnEmbleme: choisirUnEmblemeProfil,
    choisirUnAvatar: choisirUnAvatarProfil, choisirUnPlateau: choisirUnPlateauProfil,
    // Les gains de la piste : un cadre de médaillon, un titre sous le pseudo.
    choisirUnCadre: choisirUnCadreProfil, choisirUnTitre: choisirUnTitreProfil,
  } = useSablierBourse({
    progression: progressionHistoireRef.current,
    // Un achat range ses cartes dans la collection : l'atelier de decks doit
    // les voir tout de suite, sans qu'on recharge la page. Un paquet offert par
    // un palier passe par le même chemin.
    onCartesRangees: rafraichirCollection,
    partieEnCours,
  });
  // L'accueil attend les trois lectures du compte : les decks, la bourse ET
  // l'histoire se synchronisent séparément et peuvent arriver dans tout ordre.
  const accueilPret = accueilSablierPret(authContext, statutSync, statutSyncBourse, statutSyncHistoire);
  const [bienvenueActive, setBienvenueActive] = useState(true);
  // La carte de profil peut imposer la moitié basse de la table (dossier 20 §6) :
  // le choix vit dans le profil, validé par le catalogue — un identifiant inconnu
  // (plateau retiré d'une version à l'autre) rend la main au deck, sans planter.
  const plateauChoisiDuProfil = plateauParId(profilJoueur?.plateau)?.id ?? null;

  // ── Les plateaux d'un duel en ligne : les decks publics, et le choix du joueur ──
  // Découpé de l'effet de synchronisation PvP : celui-ci doit lire le profil,
  // déballé ci-dessus, et il n'a rien à voir avec l'état du duel entrant — il ne
  // fait que peindre la table. Chaque camp garde son terrain ; la moitié basse
  // obéit au joueur qui a choisi une table chez lui.
  useEffect(() => {
    if (!modePvp || !pvp?.vue) return;
    const deckJ = (pvp.decks?.joueur?.id ? [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_ARCHETYPES].find((d) => d.id === pvp.decks.joueur.id) : null)
      ?? (pvp.decks?.joueur?.cardIds?.length ? { id: pvp.decks.joueur.id ?? 'pvp-joueur', elements: pvp.vue.joueur?.couleurs, cardIds: pvp.decks.joueur.cardIds } : null)
      ?? (pvp.vue.joueur?.couleurs?.length ? { id: 'pvp-joueur', elements: pvp.vue.joueur.couleurs, cardIds: [] } : null);
    const deckS = (pvp.decks?.sorcier?.id ? [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_ARCHETYPES].find((d) => d.id === pvp.decks.sorcier.id) : null)
      ?? (pvp.decks?.sorcier?.cardIds?.length ? { id: pvp.decks.sorcier.id ?? 'pvp-sorcier', elements: pvp.vue.sorcier?.couleurs, cardIds: pvp.decks.sorcier.cardIds } : null)
      ?? (pvp.vue.sorcier?.couleurs?.length ? { id: 'pvp-sorcier', elements: pvp.vue.sorcier.couleurs, cardIds: [] } : null);
    const plateaux = resoudrePlateauxDuDuel({
      deckJoueur: deckJ,
      deckAdverse: deckS,
      variantesFantaisistes: variantesPlateaux,
      plateauChoisi: plateauChoisiDuProfil,
    });
    const prochainPlateauJoueurId = plateaux?.joueur?.plateau?.id;
    const prochainPlateauAdverseId = plateaux?.adversaire?.plateau?.id;
    if (prochainPlateauJoueurId) setPlateauId((actuel) => (actuel === prochainPlateauJoueurId ? actuel : prochainPlateauJoueurId));
    if (prochainPlateauAdverseId) setPlateauAdverseId((actuel) => (actuel === prochainPlateauAdverseId ? actuel : prochainPlateauAdverseId));
  }, [modePvp, pvp, plateauChoisiDuProfil, variantesPlateaux]);
  // Le mana sans terrain est commun à tous les duels : les récompenses
  // et les quêtes ne sont plus exclues sur le seul critère du format.
  // Le rendu du duel-gagne (gain de l'étage, butin de la tour) remonte à
  // l'écran : l'overlay de victoire l'annonce, session par session.
  const noterEvenementDuel = (evenement) => {
    if (modePvp) return null;
    return noterEvenementDuelReel(evenement);
  };
  // Ce que la dernière victoire vient de payer — `{ session, gain, butin, xp,
  // niveaux, premiere, libre }`. Elle ne s'affiche que sur la session qui l'a
  // produite : « Rejouer » ou « Étage suivant » incrémente la session et
  // l'annonce tombe.
  const [annonceGain, setAnnonceGain] = useState(null);
  const histoireVictoireMarqueeRef = useRef(null);
  // Un duel libre ne passe pas par la session du récit : il a son propre témoin.
  const libreVictoireMarqueeRef = useRef(null);
  // Dégâts cumulés annoncés au Souk pour le duel en cours (voir l'effet dédié).
  const degatsSorcierRef = useRef({ duel: null, annonces: 0 });
  // Son du jeu : la musique vient de la table (`rpgPlateauMusic.js` /
  // `rpgConqueteMusic.js`) et les bruitages tactiles de `rpgAudio.js`. Les
  // deux lecteurs partagent le même réglage et sont libérés au démontage.
  const musiqueThemeRef = useRef(null);
  const musiquePlateauRef = useRef(null);
  const sfxRef = useRef(null);
  const [sonActif, setSonActif] = useState(readRpgSoundPref);
  const [volumeSfx, setVolumeSfx] = useState(() => readRpgVolumePref(RPG_SFX_VOLUME_KEY, 1));
  const [volumeVoix, setVolumeVoix] = useState(() => readRpgVolumePref(RPG_VOICE_VOLUME_KEY, readRpgVolumePref(RPG_SFX_VOLUME_KEY, 1)));
  const [volumeMusique, setVolumeMusique] = useState(() => readRpgVolumePref(RPG_MUSIC_VOLUME_KEY, 1));
  const dernierVolumeSfxRef = useRef(volumeSfx > 0 ? volumeSfx : 1);
  const dernierVolumeVoixRef = useRef(volumeVoix > 0 ? volumeVoix : 1);
  const dernierVolumeMusiqueRef = useRef(volumeMusique > 0 ? volumeMusique : 1);
  // Le décor 3D de la table (relief, lumière, particules) : mémorisé sur l'appareil.
  const [decor3dActif, setDecor3dActif] = useState(readRpgTable3dPref);
  // Le moteur 3D est pris dès le menu : une mise en ligne entre l'ouverture de
  // la page et le duel ferait disparaître son fichier du serveur.
  useEffect(() => { if (decor3dActif) prechargerScenes3D(); }, [decor3dActif]);
  const basculerDecor3d = () => setDecor3dActif((actif) => { writeRpgTable3dPref(!actif); return !actif; });
  // Les gestes de la table : mode réduit forcé (indépendant du système) et
  // vitesse de lecture (×0,5 · ×1 · ×2), mémorisés sur l'appareil.
  const [animReduite, setAnimReduite] = useState(readRpgReducedPref);
  const [vitesseAnim, setVitesseAnim] = useState(readRpgVitessePref);
  const basculerAnimReduite = () => setAnimReduite((actif) => {
    const suivant = !actif;
    writeRpgReducedPref(suivant);
    return suivant;
  });
  const choisirVitesseAnim = (facteur) => setVitesseAnim(() => {
    writeRpgVitessePref(facteur);
    return facteur;
  });
  useEffect(() => { writeRpgSoundPref(sonActif); }, [sonActif]);
  useEffect(() => {
    writeRpgVolumePref(RPG_SFX_VOLUME_KEY, volumeSfx);
    if (volumeSfx > 0) dernierVolumeSfxRef.current = volumeSfx;
    sfxRef.current?.setVolume(volumeSfx);
  }, [volumeSfx]);
  useEffect(() => {
    writeRpgVolumePref(RPG_VOICE_VOLUME_KEY, volumeVoix);
    if (volumeVoix > 0) dernierVolumeVoixRef.current = volumeVoix;
    sfxRef.current?.setVolumeVoix(volumeVoix);
  }, [volumeVoix]);
  useEffect(() => {
    writeRpgVolumePref(RPG_MUSIC_VOLUME_KEY, volumeMusique);
    if (volumeMusique > 0) dernierVolumeMusiqueRef.current = volumeMusique;
    musiqueThemeRef.current?.setVolume(volumeMusique);
    musiquePlateauRef.current?.setVolume(volumeMusique);
  }, [volumeMusique]);
  useEffect(() => {
    musiqueThemeRef.current = reprendreThemePrincipal() ?? new RpgMainThemeMusic();
    musiqueThemeRef.current.setVolume(volumeMusique);
    musiqueThemeRef.current.setMuted(!sonActif);
    musiquePlateauRef.current = new RpgConqueteMusic();
    musiquePlateauRef.current.setVolume(volumeMusique);
    musiquePlateauRef.current.setMuted(!sonActif);
    sfxRef.current = new RpgAudioPlayer();
    sfxRef.current.setVolume(volumeSfx);
    sfxRef.current.setVolumeVoix(volumeVoix);
    sfxRef.current.setMuted(!sonActif);
    return () => {
      musiqueThemeRef.current?.destroy();
      musiqueThemeRef.current = null;
      musiquePlateauRef.current?.destroy();
      musiquePlateauRef.current = null;
      sfxRef.current?.destroy();
      sfxRef.current = null;
    };
  }, []);
  useEffect(() => {
    sfxRef.current?.setMuted(!sonActif);
    musiqueThemeRef.current?.setMuted(!sonActif);
    musiquePlateauRef.current?.setMuted(!sonActif);
  }, [sonActif]);
  const changerVolumeSfx = (valeur) => {
    const prochain = clampRpgVolume(valeur);
    setVolumeSfx(prochain);
    if (prochain > 0 && !sonActif) setSonActif(true);
  };
  const changerVolumeVoix = (valeur) => {
    const prochain = clampRpgVolume(valeur);
    setVolumeVoix(prochain);
    if (prochain > 0 && !sonActif) setSonActif(true);
  };
  const changerVolumeMusique = (valeur) => {
    const prochain = clampRpgVolume(valeur);
    setVolumeMusique(prochain);
    if (prochain > 0 && !sonActif) setSonActif(true);
  };
  const basculerVolumeSfx = () => {
    if (!sonActif) {
      setSonActif(true);
      if (volumeSfx <= 0) setVolumeSfx(dernierVolumeSfxRef.current || 1);
      return;
    }
    setVolumeSfx((actuel) => (actuel > 0 ? 0 : (dernierVolumeSfxRef.current || 1)));
  };
  const basculerVolumeVoix = () => {
    if (!sonActif) {
      setSonActif(true);
      if (volumeVoix <= 0) setVolumeVoix(dernierVolumeVoixRef.current || 1);
      return;
    }
    setVolumeVoix((actuel) => (actuel > 0 ? 0 : (dernierVolumeVoixRef.current || 1)));
  };
  const basculerVolumeMusique = () => {
    if (!sonActif) {
      setSonActif(true);
      if (volumeMusique <= 0) setVolumeMusique(dernierVolumeMusiqueRef.current || 1);
      return;
    }
    setVolumeMusique((actuel) => (actuel > 0 ? 0 : (dernierVolumeMusiqueRef.current || 1)));
  };
  // La tour de l'étage en cours commande la boucle (null : duel libre).
  useEffect(() => {
    const musiqueTheme = musiqueThemeRef.current;
    if (!musiqueTheme) return;
    if (ecran !== 'partie' && ecran !== 'moba' && sonActif) void musiqueTheme.start();
    else musiqueTheme.stop();
  }, [ecran, sonActif]);
  // Un seul bruit de feu par geste : un sort ou un effet de Braise qui blesse
  // puis tue sa cible ne joue pas `flame_gust` deux fois (le lancement, puis
  // la destruction). Le souffle n'appartient d'ailleurs qu'aux blessures —
  // les attaques de créatures partagent toutes `player_attack_hit`.
  const dernierSonFeuRef = useRef(0);
  // Même garde pour le tonnerre du marteau : le lancement du sort et son
  // impact peuvent être relevés par le même geste, sans double lecture.
  const dernierSonFoudreRef = useRef(0);
  const dernierSonRenvoiRef = useRef(0);
  const dernierSonFroidRef = useRef(0);
  // La position du journal des blessures déjà animée : une brûlure ancienne ne
  // rallume jamais la roue de feu sur une action qui ne la concerne pas.
  const journalBlessuresRef = useRef({ duel: null, position: 0 });
  const jouerSfx = (nom, delai = 0) => {
    if (nom === 'flame_gust') {
      const maintenant = Date.now();
      if (maintenant - dernierSonFeuRef.current < 700) return;
      dernierSonFeuRef.current = maintenant;
    }
    if (nom === 'foudre_marteau') {
      const maintenant = Date.now();
      if (maintenant - dernierSonFoudreRef.current < 700) return;
      dernierSonFoudreRef.current = maintenant;
    }
    if (nom === 'creature_return') {
      const maintenant = Date.now();
      if (maintenant - dernierSonRenvoiRef.current < 700) return;
      dernierSonRenvoiRef.current = maintenant;
    }
    if (nom === 'cold_wind') {
      const maintenant = Date.now();
      if (maintenant - dernierSonFroidRef.current < 900) return;
      dernierSonFroidRef.current = maintenant;
    }
    try {
      const p = sfxRef.current;
      if (!p) return;
      p.unlock();
      p.play(nom, delai);
    } catch { /* audio indisponible */ }
  };
  // L'accueil des cartes pirates alterne d'une arrivée sur l'autre entre le cri
  // « Ahoy ! » (`RPG_PIRATE_ARRIVEE_SFX`) et le dialogue « Alright »
  // (`RPG_PIRATE_DIALOGUE_SFX`) : le compteur vit le temps de la partie et sert
  // les deux camps comme les deux modes (solo et PvP). Un navire, même pirate,
  // reste accueilli par l'ambiance de quai seule — jamais par ce cycle.
  const arriveesPiratesJoueesRef = useRef(0);
  const jouerArriveePirate = (nombre = 1) => {
    const demandees = Math.trunc(Number(nombre));
    const fois = Number.isFinite(demandees) && demandees > 0 ? demandees : 1;
    for (let index = 0; index < fois; index += 1) {
      jouerSfx(rpgSonArriveePirate(arriveesPiratesJoueesRef.current));
      arriveesPiratesJoueesRef.current += 1;
    }
  };
  // ── Voix d'arrivée des créatures ──
  // Chaque carte du lot « Game voices » a son échantillon (`rpgArrivalVoices.js`).
  // La voix remplace l'accueil générique — « Ahoy ! », le quai, la réplique
  // naine — et non s'y ajoute. Une seule voix à la fois, trois au plus par
  // relevé, décalées de 140 ms : deux créatures posées d'un même geste ne se
  // coupent pas la parole au même instant.
  const VOIX_ARRIVEE_MAX = 3;
  const jouerVoixArrivee = (carteId, rang = 0) => {
    const url = rpgArrivalVoiceUrl(carteId);
    if (!url) return false;
    try {
      sfxRef.current?.unlock();
      return sfxRef.current?.playCardVoice(url, rang * 0.14) ?? false;
    } catch {
      return false;
    }
  };
  // ── La voix précède le plateau ──
  // Une créature ne parle plus **après** son atterrissage : sa voix part quand
  // sa carte quitte la main — pendant le vol, donc avant qu'elle ne touche sa
  // rangée — ou, chez l'adversaire, dès que la carte annoncée se résout, avant
  // que la créature ne soit peinte. `voixAvanceesRef` retient les cartes déjà
  // annoncées pour que le relevé des arrivées, un rendu plus tard, ne les fasse
  // pas parler une seconde fois.
  const voixAvanceesRef = useRef([]);
  // Une annonce jamais confirmée (pose refusée, carte contrée) n'attend pas
  // indéfiniment : elle expire, sinon elle avalerait la voix d'un homonyme.
  const VOIX_AVANCEE_TTL = 8000;
  const retirerVoixAvancee = (carteId) => {
    const rang = voixAvanceesRef.current.findIndex((entree) => entree.carteId === carteId);
    if (rang < 0) return false;
    voixAvanceesRef.current.splice(rang, 1);
    return true;
  };
  /** La voix est-elle déjà partie avec le geste ? (l'annonce est consommée) */
  const voixAvanceeConsommee = (carteId) => {
    const maintenant = Date.now();
    voixAvanceesRef.current = voixAvanceesRef.current
      .filter((entree) => maintenant - entree.at <= VOIX_AVANCEE_TTL);
    return retirerVoixAvancee(carteId);
  };
  /**
   * Annonce une créature par sa voix, **avant** qu'elle n'entre en jeu. Les
   * cartes sans échantillon (terrains, magies, armes, lot silencieux) ne font
   * rien ici : leur accueil générique reste au relevé d'arrivée.
   */
  const annoncerVoixArrivee = (carteId) => {
    if (!carteId || !rpgACarteUneVoix(carteId)) return false;
    if (voixAvanceesRef.current.some((entree) => entree.carteId === carteId)) return false;
    if (!jouerVoixArrivee(carteId)) return false;
    voixAvanceesRef.current.push({ carteId, at: Date.now() });
    return true;
  };
  /** La créature n'entre pas (contrée) : la voix déjà partie se tait. */
  const retirerVoixArrivee = (carteId) => {
    if (!retirerVoixAvancee(carteId)) return false;
    try { sfxRef.current?.couperVoix(); } catch { /* audio indisponible */ }
    return true;
  };
  // Le fichier d'une voix est préchargé dès que la carte est en main — et pour
  // la carte annoncée par l'adversaire, qui peut tomber au clic suivant. Sans
  // cela, le premier geste téléchargerait le MP3 et la réplique n'arriverait
  // qu'une fois la créature posée. Rien ne joue : l'élément reste muet.
  const voixPrechargeesRef = useRef(new Set());
  const prechargerVoixCarte = (carteId) => {
    const url = rpgArrivalVoiceUrl(carteId);
    if (!url || voixPrechargeesRef.current.has(url)) return;
    voixPrechargeesRef.current.add(url);
    try { sfxRef.current?.prechargerVoix(url); } catch { /* audio indisponible */ }
  };
  const jouerVoixArrivees = (entrees) => {
    const cartes = (entrees ?? []).filter((entree) => rpgACarteUneVoix(entree?.carteId));
    // Une voix déjà partie avec le geste ne se rejoue pas à l'atterrissage.
    const restantes = cartes.filter((entree) => entree.origine === 'tenacite' || !voixAvanceeConsommee(entree.carteId));
    restantes.slice(0, VOIX_ARRIVEE_MAX).forEach((entree, rang) => jouerVoixArrivee(entree.carteId, rang));
    return cartes.length;
  };
  // Le MOBA lit son propre journal, sans les annonces anticipées du duel classique.
  const jouerArriveesMoba = ({ arrivees, navires, pirates, nains }) => {
    arrivees.filter((entree) => rpgACarteUneVoix(entree.carteId)).slice(0, VOIX_ARRIVEE_MAX)
      .forEach((entree, rang) => jouerVoixArrivee(entree.carteId, rang));
    if (rpgArriveesSansVoix(navires).length) jouerSfx(RPG_NAVIRE_ARRIVEE_SFX);
    const piratesSansVoix = rpgArriveesSansVoix(pirates);
    if (piratesSansVoix.length) jouerArriveePirate(piratesSansVoix.length);
    if (rpgArriveesSansVoix(nains).length) jouerSfx(RPG_DWARF_DIALOGUE_SFX);
  };
  // Les fiches hors duel permettent d'écouter la voix de la carte. Sur la
  // table, consulter une carte ne doit pas interrompre une arrivée en cours.
  // Les cartes sans voix gardent l'effleurement de confirmation.
  const jouerSonFiche = (carte) => {
    if (ecran !== 'partie' && carte && jouerVoixArrivee(carte.id)) return;
    jouerSfx('hover');
  };
  const unlockSfx = () => {
    try { sfxRef.current?.unlock(); } catch { /* ignore */ }
    if (ecran === 'partie' && sonActif && !document.hidden) void musiquePlateauRef.current?.start();
  };
  const tableRef = useRef(null);
  const reagencementCreaturesEnAttenteRef = useRef(null);
  const glissementsCreaturesRef = useRef([]);
  // L'instant où les adieux en cours se terminent : jusque-là, les survivantes
  // gardent leur place au lieu de glisser sur des mortes encore visibles.
  const finAdieuxRef = useRef(0);
  const retenirReagencement = (duree) => {
    finAdieuxRef.current = Math.max(finAdieuxRef.current, performance.now() + duree);
  };
  // Le relevé avant action sert de première image du FLIP. Après le commit,
  // toute carte déjà présente qui a réellement changé de place (arrivée,
  // départ, déplacement ou dépliage d'une pile) glisse vers sa nouvelle case.
  // Les décalages `left`/`top` n'empruntent pas les transforms ni les propriétés
  // individuelles utilisées par le survol et les cinématiques de combat.
  useLayoutEffect(() => {
    const attente = reagencementCreaturesEnAttenteRef.current;
    if (!attente) return;
    reagencementCreaturesEnAttenteRef.current = null;
    if (!tableRef.current || rpgAnimationsReduites(animReduite)) return;

    // Un glissement en cours fausserait la mesure (`offsetLeft` l'inclut) : on le
    // retire, et le nouveau repart de la place où la carte se voyait.
    glissementsCreaturesRef.current.forEach((animation) => animation.cancel());
    const positionsApres = positionsReagencementCreatures(tableRef.current);
    const mouvements = deplacementsReagencementCreatures(attente.avant, positionsApres);
    glissementsCreaturesRef.current = animerDeplacementsCreatures(mouvements,
      dureeAnimation(DUREE_REAGENCEMENT_CREATURE_MS), finAdieuxRef.current - performance.now());
  });
  const touchDragRef = useRef(null);
  // Les gestes d'attaque du dernier rendu : un glisser dure plusieurs rendus.
  const gestesAttaqueRef = useRef(null);
  const [cibleVisee, setCibleVisee] = useState(null);
  const issuesAttaqueRef = useRef({ cle: null, duel: null, issues: new Map() });
  // Aperçu au doigt : sur écran tactile le survol n'existe pas, un appui long
  // d'une seconde sur une carte ouvre donc le même aperçu (voir
  // `rpgLongPress.js`). C'est une consultation : la carte n'est jamais jouée.
  const [apercuAppui, setApercuAppui] = useState(null);
  // Armes portées par la créature pressée (vides pour toute autre carte).
  const [apercuAppuiArmes, setApercuAppuiArmes] = useState([]);
  // La Furie déclenchée de la créature pressée, avec ses statistiques du
  // moment (`null` partout ailleurs) : sa preview montre sa peinture furie.
  const [apercuAppuiFurie, setApercuAppuiFurie] = useState(null);
  const [apercuAppuiEntite, setApercuAppuiEntite] = useState(null);
  // Tenacité/Bouclier déjà dépensés par la créature pressée : sa preview les grise.
  const [apercuAppuiEffetsEpuises, setApercuAppuiEffetsEpuises] = useState([]);
  // La fiche : là où le doigt tient une seconde, la souris **clique** — au
  // catalogue depuis toujours, et par un clic droit partout ailleurs dans le
  // jeu : la carte s'ouvre en grand, illustration et effets, sans être jouée.
  // Le niveau courant du joueur : il décide de ce que l'échelle a déjà offert,
  // dans le catalogue comme dans la barre d'XP.
  const niveauDuJoueur = niveauDeXp(profilJoueur?.xp ?? 0);
  // Les peintures que le joueur a choisies d'afficher sur ses cartes. On ne
  // pose que celles qui sont **vraiment siennes** : gagnées à l'échelle à son
  // niveau, ou achetées — une entrée restée dans la sauvegarde d'un autre
  // temps ne doit pas repeindre une carte qu'il n'a pas.
  useEffect(() => {
    const achetees = portefeuilleSouk?.illustrations?.achetees ?? [];
    const choisies = illustrationsAfficheesDuPortefeuille(portefeuilleSouk).filter((carteId) => {
      const alternative = alternativeDeCarte(carteId);
      return Boolean(alternative) && alternativeOuverte(alternative, niveauDuJoueur, achetees);
    });
    definirIllustrationsAffichees(choisies);
  }, [portefeuilleSouk, niveauDuJoueur]);
  const [apercuCatalogue, setApercuCatalogue] = useState(null);
  // Les armes portées par la créature ouverte (vides partout ailleurs que sur
  // la table du duel) et le mot du sur-titre : l'écran qui a ouvert la fiche.
  const [apercuCatalogueArmes, setApercuCatalogueArmes] = useState([]);
  // La carte détenue en cale par la créature ouverte (Abordage) : la fiche
  // l'empile derrière son capteur, en perspective.
  const [apercuCataloguePrisonniere, setApercuCataloguePrisonniere] = useState(null);
  const [apercuCatalogueSurface, setApercuCatalogueSurface] = useState('CATALOGUE');
  const [apercuCatalogueClicDroit, setApercuCatalogueClicDroit] = useState(null);
  // Même état Furie pour la fiche ouverte d'un clic droit sur la table.
  const [apercuCatalogueFurie, setApercuCatalogueFurie] = useState(null);
  const [apercuCatalogueEntite, setApercuCatalogueEntite] = useState(null);
  // Même grisaille des effets dépensés pour cette fiche.
  const [apercuCatalogueEffetsEpuises, setApercuCatalogueEffetsEpuises] = useState([]);
  const [cimetiereOuvert, setCimetiereOuvert] = useState(null);
  // La carte consultée (appui long ou fiche) garde le focus pendant que le
  // plateau passe au flou derrière elle : on retient l'élément sur lequel le
  // geste a été fait, et un effet y pose `data-apercu-source`, que la feuille
  // de style exclut du flou. Un simple attribut du DOM plutôt qu'une prop : la
  // carte peut être en main, sur la table, dans un rail de terrains ou sur le
  // dessus d'une pile — la marquer par l'état obligerait à la faire descendre
  // dans chacun de ces composants.
  const appuiLongRef = useRef(null);
  const carteSourceApercuRef = useRef(null);
  useEffect(() => {
    // Changer d'écran (menu, deck, catalogue, duel) referme l'aperçu au doigt
    // comme la fiche ouverte d'un clic, et désarme les gestes en cours.
    setApercuAppui(null);
    setApercuAppuiFurie(null);
    setApercuAppuiEffetsEpuises([]);
    setApercuCatalogue(null);
    setApercuCatalogueClicDroit(null);
    setApercuCatalogueFurie(null);
    setApercuCatalogueEffetsEpuises([]);
    setApercuCataloguePrisonniere(null);
    setCimetiereOuvert(null);
    if (ecran !== 'partie' && tutorielActif) {
      etapeTutorielIdRef.current = null;
      setEtapeTutorielId(null);
      libererDuelPourLecture();
    }
    return () => {
      touchDragRef.current?.();
      touchDragRef.current = null;
      appuiLongRef.current?.();
      appuiLongRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ecran]);
  const clicApresGlisserBloqueurRef = useRef(null);
  const animationsVisuellesTimersRef = useRef([]);
  const sequenceAnimationRef = useRef(0);
  const [, setVersion] = useState(0);
  const journalFurieTraiteRef = useRef({ duel: null, lignes: [] });
  const force = () => {
    const duelCourant = duelRef.current;
    const lignes = Array.isArray(duelCourant?.log) ? duelCourant.log : [];
    const suivi = journalFurieTraiteRef.current;
    let nouvellesLignes = [];
    if (duelCourant && suivi.duel) {
      let prefixeCommun = 0;
      while (
        prefixeCommun < suivi.lignes.length
        && prefixeCommun < lignes.length
        && suivi.lignes[prefixeCommun] === lignes[prefixeCommun]
      ) prefixeCommun += 1;
      nouvellesLignes = lignes.slice(prefixeCommun);
    }
    journalFurieTraiteRef.current = { duel: duelCourant, lignes: [...lignes] };
    const activationsFurie = rpgActivationsFurieDepuisJournal(nouvellesLignes);
    rpgSonsFurie(activationsFurie).forEach((nom) => jouerSfx(nom));
    setVersion((v) => v + 1);
  };

  // Une destruction ciblée qui n'a plus de cible légale — le champ adverse
  // s'est vidé ou s'est entièrement protégé entre la mort et le clic — se
  // dissipe d'elle-même : la partie ne reste jamais suspendue sur un choix
  // impossible, et le tour du sorcier mis en pause reprend son cours.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (!duelCourant) return;
    // Le contresort de Boualem sans cible légale se dissipe : la partie ne
    // reste jamais suspendue sur un choix impossible.
    if (rpgDissiperContresortBoualem(duelCourant)) {
      force();
      reprendreSorcier();
      return;
    }
    if (!duelCourant.destructionsEnAttente?.length) return;
    if (!rpgDissiperDestructionsSansCible(duelCourant)) return;
    force();
    reprendreSorcier();
  });
  // Hors tutoriel, le catalogue ne doit pas fournir d'étapes : le voile et
  // les signaux de progression resteraient branchés sur la leçon 1.
  const tutorielCourant = tutorielActif ? tutorielParId(tutorielId) : null;
  const etapesTutoriel = tutorielCourant?.steps ?? [];
  // Les minuteries du tour adverse rappellent des fonctions créées au rendu
  // précédent : elles liraient un `etapeTutorielId` périmé et manqueraient
  // l'étape qui vient d'être affichée. Le ref donne toujours l'étape courante.
  const etapeTutorielIdRef = useRef(etapeTutorielId);
  useLayoutEffect(() => { etapeTutorielIdRef.current = etapeTutorielId; }, [etapeTutorielId]);
  /** Change d'étape en gardant le ref synchrone : les minuteries du tour
   *  adverse lisent toujours l'étape affichée. */
  const allerEtapeTutoriel = (id) => {
    etapeTutorielIdRef.current = id;
    setEtapeTutorielId(id);
  };
  /** Fait avancer l'étape courante si elle écoute cet événement de jeu. */
  const signalerTutoriel = (evenement, details = {}) => {
    const etapeCourante = etapeTutorielIdRef.current;
    if (!tutorielActif || !etapeCourante) return;
    const index = etapesTutoriel.findIndex((step) => step.id === etapeCourante);
    if (index < 0) return;
    const etape = etapesTutoriel[index];
    const evenements = Array.isArray(etape.on) ? etape.on : etape.on ? [etape.on] : [];
    if (!evenements.includes(evenement)) return;
    if (etape.cardId && etape.cardId !== details.cardId) return;
    if (index < etapesTutoriel.length - 1) allerEtapeTutoriel(etapesTutoriel[index + 1].id);
  };
  const continuerTutoriel = () => {
    const index = etapesTutoriel.findIndex((step) => step.id === etapeTutorielIdRef.current);
    if (index >= 0 && index < etapesTutoriel.length - 1) {
      allerEtapeTutoriel(etapesTutoriel[index + 1].id);
    }
  };
  const fermerTutoriel = () => {
    etapeTutorielIdRef.current = null;
    setEtapeTutorielId(null);
    libererDuelPourLecture();
    setEcran('tutoriels');
  };
  const terminerTutoriel = () => {
    if (tutorielActif && tutorielCourant) {
      mesurer('tutoriel_fin');
      const gain = reclamerTutoriel(tutorielCourant.id, tutorielCourant.reward);
      if (gain > 0) setRecompenseTutoriel({ gain, token: Date.now() });
    }
    etapeTutorielIdRef.current = null;
    setEtapeTutorielId(null);
    libererDuelPourLecture();
    setEcran('tutoriels');
  };
  useEffect(() => {
    if (!recompenseTutoriel) return undefined;
    const timer = window.setTimeout(() => setRecompenseTutoriel(null), 4200);
    return () => window.clearTimeout(timer);
  }, [recompenseTutoriel?.token]);
  // Un palier sonne : le son de montée de niveau fourni par le joueur le dit à
  // l'oreille, avec ou sans cérémonie du paquet (qui garde ensuite ses propres
  // sons : sceau, retournements).
  useEffect(() => {
    if (!monteeNiveau) return;
    jouerSfx('montee_niveau_joueur');
  }, [monteeNiveau?.token]);
  // L'annonce sans paquet s'efface seule (comme le toast d'une leçon) ; la
  // cérémonie, elle, attend le geste du joueur — on ne lui vole pas ses cartes.
  useEffect(() => {
    if (!monteeNiveau || monteeNiveau.ouverture) return undefined;
    const timer = window.setTimeout(() => fermerMonteeNiveau(), 6000);
    return () => window.clearTimeout(timer);
  }, [monteeNiveau?.token, monteeNiveau?.ouverture, fermerMonteeNiveau]);
  const [animationsEntites, setAnimationsEntites] = useState({});
  const [slashesContreAttaque, setSlashesContreAttaque] = useState([]);
  const sequenceSlashContreAttaqueRef = useRef(0);
  const [missVisibles, setMissVisibles] = useState({});
  const sequenceMissRef = useRef(0);
  // Un jeton et une position par coup, même si sa créature quitte le plateau.
  const [critiquesVisibles, setCritiquesVisibles] = useState({});
  const sequenceCritiqueRef = useRef(0);
  // Les chocs de bouclier en cours : `{ [entityId]: { montant, restant,
  // lumiere, token } }` le temps d'`ImpactBouclier` — assez longtemps pour
  // voir l'égide encaisser (et, à zéro, se briser) avant de s'effacer.
  const [boucliersVisibles, setBoucliersVisibles] = useState({});
  const sequenceBouclierRef = useRef(0);
  const [cartesEnDestruction, setCartesEnDestruction] = useState([]);
  // Les tourbillons de sortie : `{ entityId, cardId, left, top, width, height,
  // angle, variante: 'eau' | 'exil', effectId, expireA }`. Même file et même
  // ménage pour le renvoi bleu et l'exil blanc.
  const [tourbillonsEau, setTourbillonsEau] = useState([]);
  // Les roues de feu des créatures brûlées par la Braise : `{ entityId, cardId,
  // left, top, width, height, angle, effectId, expireA }`, le temps de l'effet
  // seulement : la roue brûle l'emplacement, pas la carte.
  const [rouesFeu, setRouesFeu] = useState([]);
  // Le tonnerre de toutes les cartes de foudre : un calque par action.
  const [tonnerres, setTonnerres] = useState([]);
  // Les tempêtes de sable des sorts Sable : une par créature frappée, sur la
  // relève d'emplacement de la roue de feu. La lame descend, les grains
  // retombent au sol.
  const [tempetesSable, setTempetesSable] = useState([]);
  // Les tempêtes de zone : un calque par côté de plateau balayé par un sort
  // Sable (`{ camp, carteId, token, effectId, expireA }`), le temps que le
  // mur de poussière traverse la moitié de table.
  const [tempetesSableZone, setTempetesSableZone] = useState([]);
  // Les balances des Heures des transferts Ténèbres (Tribut, pesée) : un
  // calque central par événement, le temps que le fléau s'incline.
  const [balancesTenebres, setBalancesTenebres] = useState([]);
  const sequenceBalanceRef = useRef(0);
  const balanceTimersRef = useRef([]);
  const transfertsDuelRef = useRef({ duel: null, position: 0 });
  // Tribut : un fil de sable par créature qui a touché le sorcier (les pesées
  // sans créature source n'alimentent pas ce journal, seulement la balance).
  const [filsTribut, setFilsTribut] = useState([]);
  const sequenceTributRef = useRef(0);
  const tributTimersRef = useRef([]);
  const tributsDuelRef = useRef({ duel: null, position: 0 });
  // Ligne de charge : un trait de sable par attaquant, tracé juste avant le
  // bond. Effet purement visuel, déclenché par les deux résolutions de combat.
  const [lignesCharge, setLignesCharge] = useState([]);
  const [impactsCombatClassique, setImpactsCombatClassique] = useState([]);
  const [poidsVisibles, setPoidsVisibles] = useState([]);
  // Le camp que l'attaque gagnante vient d'abattre, jusqu'au prochain duel.
  const [coupFinal, setCoupFinal] = useState(null);
  // Le paquet d'un niveau gagné attend que le vaincu ait éclaté : sa cérémonie
  // plein écran couvrirait le coup final.
  const [finEnScene, setFinEnScene] = useState(false);
  useEffect(() => {
    setFinEnScene(Boolean(coupFinal));
    if (!coupFinal) return undefined;
    const timer = window.setTimeout(() => setFinEnScene(false), dureeAnimation(ATTENTE_COUP_FINAL + DUREE_REPLIQUE + DUREE_ECLATEMENT_MAX + (coupFinal.camp === 'ennemi' ? DUREE_RECOLTE : 0)));
    return () => window.clearTimeout(timer);
  }, [coupFinal]);
  const sequenceImpactClassiqueRef = useRef(0);
  const sequenceChargeRef = useRef(0);
  // Vecteur du bond d'attaque de chaque attaquant (vers sa cible, ou vers la
  // plaque du sorcier adverse), relevé avec la ligne de charge et consommé
  // par `animerEntites` au départ du bond.
  const vecteursBondRef = useRef({});
  const chargeTimersRef = useRef([]);
  // Le retournement 3D du bouton « Fin du tour » à chaque nouveau tour du
  // joueur. Le geste le plus répété du jeu doit avoir un retour net ; la classe
  // ne vit que le temps du flip et ne touche jamais l'état du duel.
  const [flipTourNeuf, setFlipTourNeuf] = useState(false);
  const tourPrecedentFlipRef = useRef(null);
  const timerFlipRef = useRef(null);
  const [carteEnVol, setCarteEnVol] = useState(null);
  const [impactEcran, setImpactEcran] = useState(null);
  const [projectilesVisibles, setProjectilesVisibles] = useState([]);
  const [coupsVisibles, setCoupsVisibles] = useState([]);
  const [mortsVisibles, setMortsVisibles] = useState([]);
  const [sortsZoneVisibles, setSortsZoneVisibles] = useState([]);
  const positionsProjectilesRef = useRef({ duel: null, positions: new Map() });
  useEffect(() => {
    setProjectilesVisibles([]);
    setCoupsVisibles([]);
    setMortsVisibles([]);
    setSortsZoneVisibles([]);
    setImpactsCombatClassique([]);
    setPoidsVisibles([]);
    setCoupFinal(null);
    positionsProjectilesRef.current = { duel: null, positions: new Map() };
  }, [ecran]);
  const [gelMasseFx, setGelMasseFx] = useState(null);
  const sequenceGelMasseRef = useRef(0);
  const timerGelMasseRef = useRef(null);
  const [animationsPioche, setAnimationsPioche] = useState([]);
  const [rechercheVisuelle, setRechercheVisuelle] = useState(null);
  const sequenceRechercheVisuelle = useRef(0);
  const instantanePiocheRef = useRef(null);
  const presentationDuelRef = useRef(null);
  const transitionTourRef = useRef(false);
  // Pas d'aperçu automatique : seul le trajet d'une recherche effectivement
  // résolue est signalé, sans révéler la main adverse ni modifier le moteur.
  useEffect(() => {
    const duelCourant = duelRef.current;
    const nouvellePartie = presentationDuelRef.current !== duelCourant || ecran !== 'partie';
    if (nouvellePartie) {
      presentationDuelRef.current = duelCourant;
      transitionTourRef.current = false;
      if (rechercheVisuelle) setRechercheVisuelle(null);
    }
    const evenements = duelCourant ? rpgConsommerPresentations(duelCourant) : [];
    if (nouvellePartie) return;
    const recherche = evenements.filter((event) => event.type === 'recherche' && event.cote === 'joueur').at(-1);
    const index = recherche ? duelCourant.joueur.main.lastIndexOf(recherche.carteId) : -1;
    if (index >= 0) setRechercheVisuelle({ carteId: recherche.carteId, index, token: ++sequenceRechercheVisuelle.current });
  });
  useEffect(() => {
    if (!rechercheVisuelle) return undefined;
    const timer = window.setTimeout(() => setRechercheVisuelle(null), dureeAnimation(1100));
    return () => window.clearTimeout(timer);
  }, [rechercheVisuelle]);

  // ── Soins : chaque gain de vie se voit et s'entend ────────────────────────
  // Le moteur note chaque gain de vie réel (`rpgConsommerSoins`) — magie,
  // arrivée, destruction, arme, Tribut ou transfert, des deux camps. Après
  // chaque rendu, la page relève ce journal : la plaque du sorcier soigné ou la
  // créature soignée s'illumine (`EclatSoin`) avec son « +N », et le soin se
  // fait entendre — un seul bruitage par lot. `soinsVisibles` :
  // `{ [cle]: { montant, token } }`, la clé étant 'joueur', 'sorcier' ou l'id
  // de la créature. Un duel neuf ou restauré (annulation) repart d'un journal
  // vide ; hors de la table, le journal est vidé sans rien montrer.
  const [soinsVisibles, setSoinsVisibles] = useState({});
  const sequenceSoinRef = useRef(0);
  const soinsTimersRef = useRef([]);
  const soinsDuelRef = useRef(null);
  useEffect(() => {
    const duelCourant = duelRef.current;
    const soins = rpgConsommerSoins(duelCourant);
    if (soinsDuelRef.current !== duelCourant || ecran !== 'partie') {
      soinsDuelRef.current = duelCourant;
      return;
    }
    const cibles = regrouperSoins(soins);
    if (!cibles.length) return;
    sequenceSoinRef.current += 1;
    const token = sequenceSoinRef.current;
    setSoinsVisibles((courant) => {
      const suivant = { ...courant };
      for (const { cle, montant } of cibles) suivant[cle] = { montant, token };
      return suivant;
    });
    const son = sonDuSoin(soins);
    if (son) jouerSfx(son);
    const timer = window.setTimeout(() => {
      soinsTimersRef.current = soinsTimersRef.current.filter((id) => id !== timer);
      // Seul l'éclat de CE soin s'éteint : un soin plus récent sur la même
      // cible garde le sien jusqu'au bout.
      setSoinsVisibles((courant) => {
        const restants = Object.fromEntries(Object.entries(courant).filter(([, soin]) => soin.token !== token));
        return Object.keys(restants).length === Object.keys(courant).length ? courant : restants;
      });
    }, RPG_SOIN_DUREE);
    soinsTimersRef.current.push(timer);
  });
  const effacerSoinsVisibles = () => {
    soinsTimersRef.current.forEach((id) => window.clearTimeout(id));
    soinsTimersRef.current = [];
    setSoinsVisibles((courant) => (Object.keys(courant).length ? {} : courant));
  };
  useEffect(() => () => soinsTimersRef.current.forEach((id) => window.clearTimeout(id)), []);

  // ── Ténèbres : la balance des Heures d'un transfert de vie (Tribut, pesée) ──
  // Le moteur journalise chaque transfert hors de l'état JSON. Après chaque
  // rendu, la page relève les nouveaux événements et incline le fléau du côté
  // qui perd des PV. Un lot de transferts simultanés ne donne qu'UNE seule
  // balance centrée. En mouvement réduit, la position de lecture avance sans
  // rien afficher : la perte et le gain de vie gardent leurs propres retours,
  // et le son reste joué par ailleurs.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (transfertsDuelRef.current.duel !== duelCourant) {
      transfertsDuelRef.current = { duel: duelCourant, position: rpgNombreTransferts(duelCourant) };
      return;
    }
    if (ecran !== 'partie') return;
    const position = transfertsDuelRef.current.position;
    const frais = rpgTransfertsDepuis(duelCourant, position);
    transfertsDuelRef.current = { duel: duelCourant, position: rpgNombreTransferts(duelCourant) };
    if (!frais.length || animationsReduites()) return;
    const token = ++sequenceBalanceRef.current;
    const effet = {
      coteSource: frais[0].coteSource,
      montant: frais.reduce((total, evenement) => total + (Number(evenement.montant) || 0), 0),
      sourceCarteId: frais.find((evenement) => evenement.sourceCarteId)?.sourceCarteId ?? null,
      token,
      effectId: `balance-${token}`,
      expireA: Date.now() + dureeAnimation(DUREE_BALANCE_TENEBRES) + 400,
    };
    setBalancesTenebres((current) => [...nettoyerFantomes(current), effet]);
    const timer = window.setTimeout(() => {
      balanceTimersRef.current = balanceTimersRef.current.filter((id) => id !== timer);
      setBalancesTenebres((current) => current.filter((autre) => autre.effectId !== effet.effectId));
    }, dureeAnimation(DUREE_BALANCE_TENEBRES));
    balanceTimersRef.current.push(timer);
  });

  // ── Ténèbres : le fil de sable du Tribut, de la créature à la plaque payeuse ──
  // Journal jumeau de celui des transferts : chaque événement nomme la créature
  // qui a touché le sorcier. Un fil par créature (jamais fusionné), dont la
  // géométrie est figée tout de suite : la créature est encore sur la table au
  // moment où le journal se relève. Le mouvement réduit avance la position de
  // lecture sans rien tracer ; la perte et le gain de vie gardent leurs autres
  // retours (balance, compteurs, choc d'écran, sons).
  const geometrieFilTribut = (entiteId, cote) => {
    const table = tableRef.current;
    const tableRect = table?.getBoundingClientRect()
      ?? { left: 0, top: 0, width: 0, height: 0 };
    const source = prendreInstantaneChamp()
      .find((carte) => carte.entityId === entiteId && !carte.isTerrain);
    const x1 = source ? source.left + source.width / 2 : tableRect.width / 2;
    const y1 = source ? source.top + source.height / 2 : tableRect.height / 2;
    const plaqueRect = elementVieSorcier(table, cote === 'joueur' ? 'ennemi' : 'joueur')?.getBoundingClientRect();
    const x2 = plaqueRect
      ? plaqueRect.left + plaqueRect.width / 2 - tableRect.left
      : tableRect.width / 2;
    const y2 = plaqueRect
      ? plaqueRect.top + plaqueRect.height / 2 - tableRect.top
      : 0;
    const longueur = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    return { x1, y1, x2, y2, longueur, angle };
  };

  useEffect(() => {
    const duelCourant = duelRef.current;
    if (tributsDuelRef.current.duel !== duelCourant) {
      tributsDuelRef.current = { duel: duelCourant, position: rpgNombreTributs(duelCourant) };
      return;
    }
    if (ecran !== 'partie') return;
    const position = tributsDuelRef.current.position;
    const frais = rpgTributsDepuis(duelCourant, position);
    tributsDuelRef.current = { duel: duelCourant, position: rpgNombreTributs(duelCourant) };
    if (!frais.length || animationsReduites()) return;
    const nouveauxEffets = frais.map((evenement) => {
      const token = ++sequenceTributRef.current;
      const entite = duelCourant[evenement.cote]?.creatures
        .find((candidate) => candidate.id === evenement.entityId);
      return {
        effectId: `tribut-fil-${token}`,
        token,
        entityId: evenement.entityId,
        nom: entite?.name ?? null,
        cote: evenement.cote,
        montant: evenement.montant,
        expireA: Date.now() + dureeAnimation(DUREE_TRIBUT_FIL) + 400,
        ...geometrieFilTribut(evenement.entityId, evenement.cote),
      };
    });
    setFilsTribut((current) => [...nettoyerFantomes(current), ...nouveauxEffets]);
    nouveauxEffets.forEach((effet) => {
      const timer = window.setTimeout(() => {
        tributTimersRef.current = tributTimersRef.current.filter((id) => id !== timer);
        setFilsTribut((current) => current.filter((autre) => autre.effectId !== effet.effectId));
      }, dureeAnimation(DUREE_TRIBUT_FIL));
      tributTimersRef.current.push(timer);
    });
  });
  useEffect(() => () => {
    tributTimersRef.current.forEach((id) => window.clearTimeout(id));
    tributTimersRef.current = [];
  }, []);
  useEffect(() => {
    if (!filsTribut.length) return undefined;
    const derniere = Math.max(...filsTribut.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setFilsTribut((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [filsTribut]);

  // ── Ligne de charge : le trait de sable annonçant chaque attaque ──
  // Géométrie figée sur l'instantané d'AVANT la résolution : les créatures
  // sont encore à leur place, le bond n'a pas commencé. Une cible est un
  // identifiant de créature (frappe ciblée ou bloquée). Les attaques directes
  // gardent leurs impacts et leurs dégâts, sans flèche vers l’avatar.
  const geometrieLigneCharge = (attaquantId, cible, cote, instantane) => {
    const table = tableRef.current;
    const tableRect = table?.getBoundingClientRect()
      ?? { left: 0, top: 0, width: 0, height: 0 };
    const centreCarte = (entiteId) => {
      const carte = instantane.find((entite) => entite.entityId === entiteId && !entite.isTerrain);
      if (!carte) return null;
      return { x: carte.left + carte.width / 2, y: carte.top + carte.height / 2 };
    };
    const depart = centreCarte(attaquantId)
      ?? { x: tableRect.width / 2, y: tableRect.height / 2 };
    const arrivee = centreCarte(cible)
      ?? { x: tableRect.width / 2, y: cote === 'joueur' ? 0 : tableRect.height };
    const longueur = Math.max(1, Math.hypot(arrivee.x - depart.x, arrivee.y - depart.y));
    const angle = Math.atan2(arrivee.y - depart.y, arrivee.x - depart.x) * 180 / Math.PI;
    return { x1: depart.x, y1: depart.y, longueur, angle };
  };

  // Le bond part vers la cible réelle : une créature (frappe ciblée ou
  // bloquée) ou les points de vie du sorcier adverse en attaque directe. La course
  // reste un geste à peine visible : 8 à 12 px, seule la direction change.
  const releverVecteursBond = (cote, attaquantsIds, ciblesParId, instantane) => {
    const table = tableRef.current;
    if (!table) return;
    const tableRect = table.getBoundingClientRect();
    const centreCarte = (entiteId) => {
      const carte = instantane?.find((entite) => entite.entityId === entiteId && !entite.isTerrain);
      return carte ? { x: carte.left + carte.width / 2, y: carte.top + carte.height / 2 } : null;
    };
    const plaqueRect = elementVieSorcier(table, cote === 'joueur' ? 'ennemi' : 'joueur')?.getBoundingClientRect();
    const centrePlaque = plaqueRect?.width
      ? { x: plaqueRect.left - tableRect.left + plaqueRect.width / 2, y: plaqueRect.top - tableRect.top + plaqueRect.height / 2 }
      : null;
    const vecteurs = {};
    for (const attaquantId of attaquantsIds) {
      const depart = centreCarte(attaquantId);
      const cible = ciblesParId?.[attaquantId] ?? 'sorcier';
      const arrivee = cible === 'sorcier' ? centrePlaque : centreCarte(cible);
      if (!depart || !arrivee) continue;
      const dx = arrivee.x - depart.x;
      const dy = arrivee.y - depart.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) continue;
      const course = Math.min(12, Math.max(8, distance * 0.04));
      vecteurs[attaquantId] = {
        bondX: Math.round(dx / distance * course),
        bondY: Math.round(dy / distance * course),
        expireA: Date.now() + 2000,
      };
    }
    vecteursBondRef.current = { ...vecteursBondRef.current, ...vecteurs };
  };

  // Trace une ligne par attaquant, juste avant que `animerModificationsChamp`
  // ne lance le bond. Ne bloque aucune action : la ligne se contente de rendre
  // l'intention lisible, et sa minuterie est toujours annulable.
  const declencherLignesCharge = (cote, attaquantsIds, ciblesParId, instantane) => {
    if (animationsReduites() || !Array.isArray(attaquantsIds) || !attaquantsIds.length) return;
    releverVecteursBond(cote, attaquantsIds, ciblesParId, instantane);
    const nouveauxEffets = attaquantsIds.flatMap((attaquantId) => {
      const cible = ciblesParId?.[attaquantId] ?? 'sorcier';
      if (cible === 'sorcier') return [];
      const token = ++sequenceChargeRef.current;
      return [{
        effectId: `ligne-charge-${token}`,
        token,
        cote,
        cibleType: 'creature',
        expireA: Date.now() + dureeAnimation(DUREE_LIGNE_CHARGE) + 400,
        ...geometrieLigneCharge(attaquantId, cible, cote, instantane),
      }];
    });
    setLignesCharge((current) => [...nettoyerFantomes(current), ...nouveauxEffets]);
    nouveauxEffets.forEach((effet) => {
      const timer = window.setTimeout(() => {
        chargeTimersRef.current = chargeTimersRef.current.filter((id) => id !== timer);
        setLignesCharge((current) => current.filter((autre) => autre.effectId !== effet.effectId));
      }, dureeAnimation(DUREE_LIGNE_CHARGE));
      chargeTimersRef.current.push(timer);
    });
  };
  useEffect(() => () => {
    chargeTimersRef.current.forEach((id) => window.clearTimeout(id));
    chargeTimersRef.current = [];
  }, []);
  useEffect(() => {
    if (!lignesCharge.length) return undefined;
    const derniere = Math.max(...lignesCharge.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setLignesCharge((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [lignesCharge]);

  // ── Le bouton « Fin du tour » se retourne à chaque nouveau tour du joueur ──
  // Pur retour de geste : aucun état du duel n'en dépend. Lu à chaque rendu via
  // `duelRef` (comme les journaux de soins et de transferts), donc sans
  // dépendre de la constante `duel` encore dans sa zone morte temporelle. Le
  // premier rendu (réf. nulle) et les duels neufs (réf. réarmée au reset) ne
  // jouent rien ; le mouvement réduit supprime le flip, la décision reste libre.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (!duelCourant) return;
    const tour = duelCourant.tour;
    if (tourPrecedentFlipRef.current === null) {
      tourPrecedentFlipRef.current = tour;
      return;
    }
    if (tourPrecedentFlipRef.current === tour) return;
    tourPrecedentFlipRef.current = tour;
    if (tour !== 'joueur' || animationsReduites()) return;
    setFlipTourNeuf(true);
    if (timerFlipRef.current) window.clearTimeout(timerFlipRef.current);
    timerFlipRef.current = window.setTimeout(() => setFlipTourNeuf(false), dureeAnimation(DUREE_FLIP_TOUR));
  });
  useEffect(() => () => {
    if (timerFlipRef.current) window.clearTimeout(timerFlipRef.current);
  }, []);

  // ── Abordage : chaque créature kidnappée en cale déclenche le cliquetis de chaînes ───
  const prisesDuelRef = useRef(null);
  const prisesPvpIdsRef = useRef({ code: null, ids: new Set() });
  useEffect(() => {
    const duelCourant = duelRef.current;
    const prisesLocales = rpgConsommerPrisesEnCale(duelCourant);
    if (modePvp) {
      const codePvp = pvp?.code ?? '';
      const prisesFeed = (Array.isArray(duelCourant?.combatFeed) ? duelCourant.combatFeed : [])
        .filter((evenement) => evenement?.type === 'prise' && evenement.id);
      if (prisesPvpIdsRef.current.code !== codePvp || ecran !== 'partie') {
        prisesPvpIdsRef.current = { code: codePvp, ids: new Set(prisesFeed.map((e) => e.id)) };
        return;
      }
      const nouvelles = prisesFeed.filter((e) => !prisesPvpIdsRef.current.ids.has(e.id));
      for (const e of nouvelles) prisesPvpIdsRef.current.ids.add(e.id);
      if (nouvelles.length || prisesLocales.length) jouerSfx(RPG_ABORDAGE_SFX);
      return;
    }
    if (prisesDuelRef.current !== duelCourant || ecran !== 'partie') {
      prisesDuelRef.current = duelCourant;
      return;
    }
    if (prisesLocales.length) jouerSfx(RPG_ABORDAGE_SFX);
  });

  // ── Arrivées en jeu : la voix propre de la carte d'abord ; à défaut, l'accueil
  //    alterné des pirates, le quai des navires et la réplique naine ──
  const arriveesDuelRef = useRef(null);
  useEffect(() => {
    const duelCourant = duelRef.current;
    // Les journaux se vident à chaque relevé, y compris au premier rendu :
    // aucune arrivée survenue avant le montage ne doit sonner en différé.
    const arrivees = rpgConsommerArriveesCreature(duelCourant);
    const navires = rpgConsommerArriveesNavire(duelCourant);
    const pirates = rpgConsommerArriveesPirate(duelCourant);
    const nains = rpgConsommerArriveesDwarf(duelCourant);
    if (arriveesDuelRef.current !== duelCourant || ecran !== 'partie') {
      arriveesDuelRef.current = duelCourant;
      return;
    }
    // Les voix propres d'abord ; les accueils génériques ne servent plus que
    // les cartes qui n'en ont pas (le jeton et les cartes du lot silencieux).
    jouerVoixArrivees(arrivees);
    const naviresSansVoix = rpgArriveesSansVoix(navires);
    const piratesSansVoix = rpgArriveesSansVoix(pirates);
    const nainsSansVoix = rpgArriveesSansVoix(nains);
    if (naviresSansVoix.length) jouerSfx(RPG_NAVIRE_ARRIVEE_SFX);
    if (piratesSansVoix.length) jouerArriveePirate(piratesSansVoix.length);
    if (nainsSansVoix.length) jouerSfx(RPG_DWARF_DIALOGUE_SFX);
  });

  // ── Les voix de la main se préparent en silence ──
  // Une voix ne peut précéder sa créature que si son fichier est déjà là : au
  // premier geste, le navigateur téléchargerait le MP3, et la réplique
  // n'arriverait qu'une fois la carte posée. On prépare les voix de la main et
  // celle de la carte annoncée par l'adversaire — jamais plus d'une fois par
  // fichier, et sans rien jouer.
  useEffect(() => {
    const duelCourant = duelRef.current;
    if (ecran !== 'partie' || !duelCourant) return;
    for (const carteId of duelCourant.joueur?.main ?? []) prechargerVoixCarte(carteId);
    if (duelCourant.annonce?.carteId) prechargerVoixCarte(duelCourant.annonce.carteId);
  });

  // Compteur de séquence pour les animations de pioche.
  const sequencePiocheRef = useRef(0);
  const carteOrigineVolRef = useRef(null);
  const actionVolRef = useRef(null);
  const sequenceVolRef = useRef(0);
  const dernierVolRef = useRef(null);
  const carteCibleeHandIndexRef = useRef(null);
  const timerVolRef = useRef(null);
  const sequenceImpactRef = useRef(0);
  const timerImpactRef = useRef(null);
  const [phase, setPhase] = useState(false);
  const [carteExpliquee, expliquerCarte] = useCarteExpliquee();
  const [creatureExpliquee, expliquerCreature] = useCarteExpliquee();
  // Début de tour : la phase s'allume le temps de la pioche, avant la phase principale.
  const [debutVisible, setDebutVisible] = useState(false);
  // Le sorcier est en deuxième phase principale (après son combat).
  const sorcierApresCombatRef = useRef(false);
  // Le tour du sorcier s'arrête net quand le joueur doit désigner la créature
  // frappée par son Ghul des cendres : la suite reprend après son clic.
  const repriseSorcierRef = useRef(null);
  const [attaquants, setAttaquants] = useState([]);
  // File d'attente de « Attaquer avec tous » en combat individuel : les
  // créatures attaquent leurs cibles légales l’une après l’autre.
  const fileAttaqueTousRef = useRef([]);
  const tourAttaqueTousRef = useRef(null);
  // Enchaîneur de la vague, posé pendant le rendu de l'écran « partie » : les
  // écrans qui sortent plus tôt ne l'instancient pas, l'effet ci-dessous reste
  // donc muet chez eux (aucune lecture d'une liaison encore non initialisée).
  const poursuiteVagueRef = useRef(null);
  const [ciblesAttaque, setCiblesAttaque] = useState({});
  // Chaque rendu tente d'enchaîner la vague : file vide, rien ne se
  // passe ; file pleine, la frappe suivante part dès que la table est au repos.
  useEffect(() => {
    poursuiteVagueRef.current?.();
  });
  const [combatEntrant, setCombatEntrant] = useState(null);
  const [bloqueurGlisse, setBloqueurGlisse] = useState(null);
  const [bloqueurSelectionne, setBloqueurSelectionne] = useState(null);
  const [cibleEnCours, setCibleEnCours] = useState(null);
  // **La zone d'un sort de masse.** Un sort qui frappe une rangée ou un carré ne se lance plus depuis la main : il pose d'abord son ancre sur
  // le champ. `zoneSortEnCours` garde la carte, `zoneAncre` la zone choisie —
  // les cases qu'elle couvre s'allument en bleu, en relief, et le re-clic
  // déplace l'ancre jusqu'à la validation.
  const [zoneSortEnCours, setZoneSortEnCours] = useState(null);
  // Renouvellement de l'étal ouvert : `{ reserve }`, l'indice de la carte gardée.
  const [activationZoneSource, setActivationZoneSource] = useState(null);
  const [zoneAncre, setZoneAncre] = useState(null);
  // Une arrivée qui vise une rangée la demande avant d'entrer en jeu : la suite
  // de la pose attend ici, puis la rangée choisie suit la carte au moteur.
  const suitePoseZoneRef = useRef(null);
  const zoneArriveeRef = useRef(null);
  // Quand Bimini retire sa dernière Heure, la cible se choisit directement
  // sur les créatures alliées du champ, comme une arrivée différée.
  useEffect(() => {
    if (duelRef.current?.siteEnAttente?.cote !== 'joueur') return;
    setCibleEnCours((courante) => courante ?? 'source-de-bimini');
  }, [duelRef.current?.siteEnAttente, duelRef.current?.tour]);
  // Le Défi du Jarl : après avoir désigné votre champion, il reste la créature
  // adverse à choisir — ce champ garde le champion entre les deux clics.
  const [cibleAllieeMagie, setCibleAllieeMagie] = useState(null);
  const [activationEnCours, setActivationEnCours] = useState(null);
  const [championActivationId, setChampionActivationId] = useState(null);
  const [menuEffetEntiteId, setMenuEffetEntiteId] = useState(null);
  // Une commande choisie dans le menu d'une créature (⚔ ⚡ 🛡 👁 ☠) consomme ce
  // menu : il se referme en s'animant, puis recliquer sur la créature ne le
  // rouvre plus avant son prochain tour — le clic redevient un clic de jeu
  // ordinaire (déclarer l'attaque, bloquer, désigner une cible…).
  const [menusActionsConsommes, setMenusActionsConsommes] = useState(() => new Set());
  // Le lot du Sable : un mode d'arme qui désigne une proie (le Trait de sable
  // de la Jitte) se joue en deux clics — le bouton, puis la créature adverse.
  const [cibleArmeEnCours, setCibleArmeEnCours] = useState(null);
  // Invocation : la carte attend le choix d’une ou deux victimes — Échap ou « Renoncer » rend la carte à la main.
  const [sacrificeEnCours, setSacrificeEnCours] = useState(null);
  const [sacrificesChoisis, setSacrificesChoisis] = useState([]);
  const [choixCoutDemande, setChoixCoutDemande] = useState(null);
  const choixCoutRef = useRef(null);
  // La créature cliquée attend sa CASE : `{ carteId, handIndex }` tant que le
  // joueur n'a pas cliqué une des cases libres de sa rangée (les boutons de
  // `CreatureSlots`). Rien n'est encore payé — recliquer la carte ou Échap
  // renonce. `emplacementSurvole` : la case libre sous le glisser en cours.
  const [poseEnCours, setPoseEnCours] = useState(null);
  const [emplacementSurvole, setEmplacementSurvole] = useState(null);
  // Au doigt, la barre de navigation du duel se replie dans un bouton hamburger.
  const [navMenuOuvert, setNavMenuOuvert] = useState(false);
  const [navParametresOuvert, setNavParametresOuvert] = useState(false);
  // La messagerie, en pleine partie : un voile au-dessus de la table — un défi
  // du Sablier reçu pendant un duel se lit sans quitter la table, et le duel
  // reprend où il en était à la fermeture (voir `RpgMessageriePanel.jsx`).
  const [messagerieVoletOuvert, setMessagerieVoletOuvert] = useState(false);

  // La foudre activée se désigne avec Échap, comme les autres ciblages ; la
  // proie d'un mode d'arme aussi ; le sacrifice en attente, enfin, se renonce.
  useEffect(() => {
    if (!choixCoutDemande && !activationEnCours && !sacrificeEnCours && !poseEnCours && !zoneSortEnCours && !navMenuOuvert && !navParametresOuvert && !messagerieVoletOuvert) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      setActivationEnCours(null);
      setChampionActivationId(null);
      setSacrificeEnCours(null);
      setSacrificesChoisis([]);
      setPoseEnCours(null);
      setZoneSortEnCours(null);
      setActivationZoneSource(null);
      setZoneAncre(null);
      setChoixCoutDemande(null);
      choixCoutRef.current = null;
      setNavMenuOuvert(false);
      setNavParametresOuvert(false);
      setMessagerieVoletOuvert(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [choixCoutDemande, activationEnCours, sacrificeEnCours, poseEnCours, zoneSortEnCours, navMenuOuvert, navParametresOuvert, messagerieVoletOuvert]);
  // Le menu hamburger et son onglet Paramètres se referment au premier geste hors de la barre du duel.
  useEffect(() => {
    if (!navMenuOuvert && !navParametresOuvert) return undefined;
    const onDown = (event) => {
      if (!event.target?.closest?.('.rpg-duel-nav')) {
        setNavMenuOuvert(false);
        setNavParametresOuvert(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, [navMenuOuvert, navParametresOuvert]);
  const [terrainManaChoix, setTerrainManaChoix] = useState(null);
  // Invocation : `sacrificeEnCours`/`sacrificeFx` ne servent plus qu'aux
  // matériaux d'une Ascension et au rituel du sorcier (IA).
  // Le prix d'invocation se choisit **dans la main** : plus de fenêtre, plus de
  // victime sur le plateau. `retourDeckEnCours` porte la carte à invoquer,
  // `retourDeckChoisis` les cartes de la main qui repartiront dans le deck.
  const [retourDeckEnCours, setRetourDeckEnCours] = useState(null);
  const [retourDeckChoisis, setRetourDeckChoisis] = useState([]);
  const [sacrificeFx, setSacrificeFx] = useState(null);
  const sacrificeEnCoursRef = useRef(null);
  // Fin de tour suspendue à la défausse de fin de tour (main > 5, mode essai) :
  // le tour ne se ferme qu'une fois les cartes choisies défaussées.
  const finTourApresDefausseRef = useRef(false);
  // Durée des montées de niveau lancées au changement de tour (ms) : le tour
  // de l'adversaire ne commence qu'après elles.
  const dureeEvolutionsRef = useRef(0);
  // La carte annoncée par l'adversaire ne s'ouvre plus en grand : « Voir
  // l'aperçu » la montre à la demande. Les leçons gardent la fiche ouverte,
  // leurs consignes la désignent.
  const [apercuAnnonceDemande, setApercuAnnonceDemande] = useState(null);
  const retourFocusAnnonceRef = useRef(false);
  const [apercuSurvol, setApercuSurvol] = useState(null);
  const [survolEntiteId, setSurvolEntiteId] = useState(null);
  // Le panneau de l'aperçu au survol — sa boîte réelle
  // sert à le coller à la carte survolée, reposé
  // avant peinture par `placerApercuSurvol`.
  const panelRef = useRef(null);
  // L'aperçu au survol devient **lisible à la souris** quand on s'attarde sur
  // une carte : ses pastilles d'effets s'ouvrent alors au survol.
  // - Balayer la main reste fluide : tant que l'aperçu n'est pas lisible, il
  //   ne capte rien et la carte suivante prend aussitôt la main.
  // - Une fois lisible, seule sa colonne d'infos capte la souris (la face
  //   reste transparente aux cartes qu'elle recouvre). Quitter la carte en
  //   direction de cette colonne ouvre un court **couloir** : pendant ce
  //   trajet, survoler d'autres cartes ne remplace pas l'aperçu. Repartir dans
  //   l'autre sens, ou traîner hors du panneau, rend le survol aux cartes.
  const apercuSurvolRef = useRef(null);
  const minuteursSurvolRef = useRef({ lisible: 0, masquer: 0, couloir: 0 });
  const couloirSurvolRef = useRef(null);
  const dansApercuRef = useRef(false);
  const pointeurRef = useRef({ x: -1, y: -1 });
  useEffect(() => { apercuSurvolRef.current = apercuSurvol; }, [apercuSurvol]);
  useEffect(() => () => {
    window.clearTimeout(minuteursSurvolRef.current.lisible);
    window.clearTimeout(minuteursSurvolRef.current.masquer);
    window.clearTimeout(minuteursSurvolRef.current.couloir);
  }, []);
  const [carteGlissee, setCarteGlissee] = useState(null);
  const [surZoneDepot, setSurZoneDepot] = useState(false);
  const [annulationDisponible, setAnnulationDisponible] = useState(false);
  const [sortJoue, setSortJoue] = useState(null);
  const prochainTokenSortRef = useRef(0);
  // Le sort du sorcier : même fiche au milieu du plateau, bordée de rouge.
  // Même vie que celle du joueur, mais son propre minuteur — les deux camps
  // peuvent lancer un sort dans la même seconde, les deux fiches s'empilent
  // alors au centre au lieu de se recouvrir.
  const [sortJoueSorcier, setSortJoueSorcier] = useState(null);
  // Piles de cartes homonymes (tactile) : les groupes que le joueur a dépliés.
  const [pilesDeployees, setPilesDeployees] = useState(() => new Set());
  // Bandeau d'ouverture de tour : `{ camp, token }` tant qu'il est affiché,
  // `null` le reste du temps. Il ne dure que `RPG_ANNONCE_TOUR_DUREE`.
  const [annonceTour, setAnnonceTour] = useState(null);
  // Le camp déjà annoncé, et pour quelle session de duel : une partie neuve se
  // signale même si elle s'ouvre sur le camp de la précédente.
  const annonceTourRef = useRef({ session: 0, camp: null });
  const sequenceAnnonceTourRef = useRef(0);
  const carteGlisseeRef = useRef(null);
  const clicApresGlisserRef = useRef(false);
  const annulationRef = useRef(null);
  const timerSortRef = useRef(null);
  const timerSortSorcierRef = useRef(null);
  const timersRef = useRef([]);
  const iaWorkerRef = useRef(null);
  const calculSorcierRef = useRef(null);
  if (!iaWorkerRef.current) iaWorkerRef.current = creerClientIAWorker();
  const minuteriesJeuRef = useRef(null);
  if (!minuteriesJeuRef.current) minuteriesJeuRef.current = creerMinuteriesPause();
  // Un seul enchaînement de pas du sorcier peut courir à la fois : deux files
  // entrelacées déplaceraient deux créatures dans le même battement.
  const filePasSorcierRef = useRef(false);
  // Chaque partie a son numéro. Les minuteries du tour du sorcier (annonces,
  // attaque, animations) le portent : une partie relancée — ou quittée puis
  // reprise ailleurs — ne peut donc plus recevoir le tour de la précédente,
  // qui laissait un combat fantôme sur la table et figeait les cartes dans
  // leur dernier état (créatures mortes comprises).
  const sessionDuelRef = useRef(0);
  // Le total d'XP **avant la partie** : l'écran de fin fait monter la barre de
  // ce total-là jusqu'à celui du moment — les cartes posées pendant le duel,
  // la victoire, le butin de tour. Le témoin porte la session : « Rejouer » et
  // « Étage suivant » repartent d'un total neuf, et un duel repris au
  // chargement part de l'XP déjà acquis (aucune barre à faire monter).
  const xpProfilRef = useRef(profilJoueur?.xp ?? 0);
  xpProfilRef.current = profilJoueur?.xp ?? 0;
  const xpAvantDuelRef = useRef({ session: sessionDuelRef.current, xp: profilJoueur?.xp ?? 0 });
  const later = (fn, ms) => {
    const session = sessionDuelRef.current;
    minuteriesJeuRef.current.ajouter(() => {
      if (sessionDuelRef.current === session) fn();
    }, ms);
  };
  const annulerMinuteriesDuTour = () => {
    calculSorcierRef.current?.abort();
    calculSorcierRef.current = null;
    iaWorkerRef.current.annuler();
    minuteriesJeuRef.current.vider();
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    // Une file de pas coupée ne doit pas laisser son verrou fermé : le
    // prochain tour du sorcier doit pouvoir rouvrir la sienne.
    filePasSorcierRef.current = false;
  };
  useEffect(() => () => {
    calculSorcierRef.current?.abort();
    calculSorcierRef.current = null;
    iaWorkerRef.current.detruire();
    minuteriesJeuRef.current.vider();
    timersRef.current.forEach((id) => window.clearTimeout(id));
    animationsVisuellesTimersRef.current.forEach((id) => window.clearTimeout(id));
    if (timerSortRef.current) window.clearTimeout(timerSortRef.current);
    if (timerSortSorcierRef.current) window.clearTimeout(timerSortSorcierRef.current);
    if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
    if (timerImpactRef.current) window.clearTimeout(timerImpactRef.current);
    if (timerGelMasseRef.current) window.clearTimeout(timerGelMasseRef.current);
  }, []);

  // Chien de garde des images d'adieu : réarmé par React à chaque changement de
  // la liste, il retire les fantômes périmés même si la minuterie d'animation
  // qui devait s'en charger a été perdue en route.
  useEffect(() => {
    if (!cartesEnDestruction.length) return undefined;
    const derniere = Math.max(...cartesEnDestruction.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setCartesEnDestruction((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [cartesEnDestruction]);

  // Même chien de garde pour les tourbillons d'eau : un renvoi en main ne
  // laisse jamais sa spirale figée sur la table si la minuterie se perd.
  useEffect(() => {
    if (!tourbillonsEau.length) return undefined;
    const derniere = Math.max(...tourbillonsEau.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setTourbillonsEau((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [tourbillonsEau]);

  // Et pour les roues de feu : une flamme ne reste pas allumée sur une carte
  // qui n'est plus là si la minuterie se perd.
  useEffect(() => {
    if (!rouesFeu.length) return undefined;
    const derniere = Math.max(...rouesFeu.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setRouesFeu((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [rouesFeu]);

  // Les tempêtes de sable ne restent pas figées sur une créature partie si la
  // minuterie qui les retire se fait avaler par une mise en veille.
  useEffect(() => {
    if (!tempetesSable.length) return undefined;
    const derniere = Math.max(...tempetesSable.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setTempetesSable((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [tempetesSable]);

  // Même chien de garde pour la vague de zone : un côté de plateau ne reste
  // jamais couvert de poussière si la minuterie se perd.
  useEffect(() => {
    if (!tempetesSableZone.length) return undefined;
    const derniere = Math.max(...tempetesSableZone.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setTempetesSableZone((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [tempetesSableZone]);

  // La balance des Heures non plus : son fléau ne reste pas incliné hors de son
  // transfert si la minuterie se perd.
  useEffect(() => {
    if (!balancesTenebres.length) return undefined;
    const derniere = Math.max(...balancesTenebres.map((effet) => effet.expireA ?? 0));
    const delai = Math.max(80, derniere - Date.now() + 80);
    const id = window.setTimeout(() => setBalancesTenebres((current) => nettoyerFantomes(current)), delai);
    return () => window.clearTimeout(id);
  }, [balancesTenebres]);

  // Retour d'arrière-plan : un téléphone qui met l'onglet en veille peut avaler
  // les minuteries d'animation. On rattrape alors à la main tout ce qui serait
  // resté figé — image de carte détruite, carte en vol, halos de combat — pour
  // que la table retrouve exactement l'état du duel.
  useEffect(() => {
    const rattraperAnimations = () => {
      if (document.visibilityState !== 'visible') return;
      setCartesEnDestruction((current) => {
        const restants = nettoyerFantomes(current);
        return restants.length === current.length ? current : restants;
      });
      setTourbillonsEau((current) => {
        const restants = nettoyerFantomes(current);
        return restants.length === current.length ? current : restants;
      });
      setRouesFeu((current) => {
        const restants = nettoyerFantomes(current);
        return restants.length === current.length ? current : restants;
      });
      setTonnerres((current) => (current.length ? [] : current));
      setTempetesSable((current) => {
        const restants = nettoyerFantomes(current);
        return restants.length === current.length ? current : restants;
      });
      setTempetesSableZone((current) => {
        const restants = nettoyerFantomes(current);
        return restants.length === current.length ? current : restants;
      });
      setBalancesTenebres((current) => {
        const restants = nettoyerFantomes(current);
        return restants.length === current.length ? current : restants;
      });
      setAnimationsEntites((current) => (Object.keys(current).length ? {} : current));
      setMissVisibles((current) => (Object.keys(current).length ? {} : current));
      setSoinsVisibles((current) => (Object.keys(current).length ? {} : current));
      const action = actionVolRef.current;
      if (action) {
        if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
        timerVolRef.current = null;
        actionVolRef.current = null;
        setCarteEnVol(null);
        action.resoudre();
      }
    };
    document.addEventListener('visibilitychange', rattraperAnimations);
    window.addEventListener('pageshow', rattraperAnimations);
    return () => {
      document.removeEventListener('visibilitychange', rattraperAnimations);
      window.removeEventListener('pageshow', rattraperAnimations);
    };
  }, []);

  useEffect(() => {
    if (!terrainManaChoix) return undefined;
    const fermerAvecEchap = (event) => {
      if (event.key === 'Escape') setTerrainManaChoix(null);
    };
    window.addEventListener('keydown', fermerAvecEchap);
    return () => window.removeEventListener('keydown', fermerAvecEchap);
  }, [terrainManaChoix]);

  // Sécurité : si un glisser-déposer échoue, l'état ne reste jamais figé
  // (le cadre jaune a été retiré, mais on purge aussi l'état pour éviter un
  // écran qui semble bloqué).
  useEffect(() => {
    if (!carteGlissee) return undefined;
    const purgeGlisser = () => {
      // Le glisser-déposer tactile lui aussi se range de force : son fantôme et
      // ses écouteurs ne survivent jamais à une purge (nettoyage idempotent).
      touchDragRef.current?.();
      touchDragRef.current = null;
      carteGlisseeRef.current = null;
      setCarteGlissee(null);
      setSurZoneDepot(false);
      if (carteOrigineVolRef.current?.carteId === carteGlissee) carteOrigineVolRef.current = null;
      clicApresGlisserRef.current = false;
    };
    const onKey = (event) => { if (event.key === 'Escape') purgeGlisser(); };
    window.addEventListener('pointerup', purgeGlisser);
    window.addEventListener('pointercancel', purgeGlisser);
    window.addEventListener('dragend', purgeGlisser);
    window.addEventListener('blur', purgeGlisser);
    window.addEventListener('keydown', onKey);
    // Sur certains WebView le dragend ne part pas : purge automatique après 3 s
    const safety = window.setTimeout(purgeGlisser, 3000);
    return () => {
      window.removeEventListener('pointerup', purgeGlisser);
      window.removeEventListener('pointercancel', purgeGlisser);
      window.removeEventListener('dragend', purgeGlisser);
      window.removeEventListener('blur', purgeGlisser);
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(safety);
    };
  }, [carteGlissee]);

  // Chien de garde du vol de carte : sa minuterie de 720 ms résout l'action et
  // range la carte en vol, mais une minuterie avalée (WebView mise en arrière-
  // plan, onglet réveillé en route) laisserait la table `is-card-flight-active`
  // — donc totalement muette (`pointer-events: none`) : plus un geste ne passe,
  // ni carte, ni commande, ni appui long. Au bout de 2,5 s, le vol se résout
  // de force, exactement comme `purgeGlisser` purge un glisser figé.
  useEffect(() => {
    if (!carteEnVol) return undefined;
    const secours = window.setTimeout(() => {
      if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
      timerVolRef.current = null;
      const action = actionVolRef.current;
      if (!action) return;
      later(() => {
        if (actionVolRef.current !== action) return;
        actionVolRef.current = null;
        setCarteEnVol((current) => (current ? null : current));
        action.resoudre();
      }, 0);
    }, 2500);
    return () => window.clearTimeout(secours);
  }, [carteEnVol?.token]);

  useLayoutEffect(() => {
    if (carteEnVol?.phase !== 'pending') return;
    const table = tableRef.current;
    if (!table) return;
    if (carteEnVol.cote === 'sorcier') {
      const to = mesurerRectangle(table.querySelector('[data-pose-visee]'));
      const from = to && mesurerDepartVolAdverse(table, to);
      setCarteEnVol((current) => current?.token !== carteEnVol.token || current.phase !== 'pending' ? current
        : from ? { ...current, from, to, phase: 'flying' } : null);
      return;
    }
    const source = [...table.querySelectorAll('.rpg-hand__card')].find((element) => (
      element.dataset.cardId === carteEnVol.carteId
      && element.dataset.handIndex === String(carteEnVol.handIndex)
    ));
    if (!source) {
      setCarteEnVol((current) => current?.token === carteEnVol.token ? null : current);
      return;
    }
    const from = mesurerBoiteCarteMain(source, 128, 160);
    const to = mesurerDestinationVol(table, carteEnVol.kind, from, carteEnVol.carteId, carteEnVol.emplacement ?? null);
    const slotWidth = source.offsetWidth || from.width;
    const slotHeight = source.offsetHeight || from.height;
    setCarteEnVol((current) => current?.token === carteEnVol.token && current.phase === 'pending'
      ? { ...current, from, to, origine: origineFixe(source), slotWidth, slotHeight, phase: 'flying' }
      : current);
  }, [carteEnVol?.token]);

  const nouvellePartie = (options = {}) => {
    // Nouvelle partie : la précédente perd la parole. Sans ça, une annonce ou
    // une attaque du sorcier encore en vol atterrissait sur la table neuve.
    sessionDuelRef.current += 1;
    annulerMinuteriesDuTour();
    sorcierApresCombatRef.current = false;
    repriseSorcierRef.current = null;
    // La barre de fin de duel part d'ici : c'est l'XP du joueur au moment où
    // la table se met en place, avant la première carte posée.
    xpAvantDuelRef.current = { session: sessionDuelRef.current, xp: xpProfilRef.current };
    const tutoriel = options.tutoriel === true ? tutorielParId(options.tutorielId) : null;
    const modeTutoriel = Boolean(tutoriel);
    // Un duel gardé sur l'appareil reprend sur une table remise à neuf : même
    // préparation, mais l'état du moteur et les plateaux viennent de la copie.
    const reprise = options.reprise ?? null;
    // Une leçon laisse la copie intacte ; tout autre duel la remplace.
    if (!reprise && !modeTutoriel) effacerDuelSauve();
    const deckEssai = deckManaEssaiParId(options.essaiManaId);
    const adversaireEssai = deckEssai ? adversaireManaEssai(deckEssai) : null;
    const etageId = deckEssai ? null : options.etageId !== undefined ? options.etageId : histoireEtageId;
    const ficheCourante = etageId ? etageJouableParId(etageId) : null;
    const etageCourant = ficheCourante?.etage ?? null;
    const deckChoisiId = modeTutoriel ? tutoriel.deckId : options.deckId ?? deckSelectionneId;
    // Les leçons prêtent leur deck : il ne dépend pas de la collection du
    // joueur. Le plateau et les couleurs se lisent donc dans le catalogue.
    const deckTutorielJoueur = modeTutoriel ? RPG_DECKS_ARCHETYPES.find((deck) => deck.id === tutoriel.deckId) ?? null : null;
    const deckTutorielAdverse = modeTutoriel ? RPG_DECKS_ARCHETYPES.find((deck) => deck.id === tutoriel.opponentDeckId) ?? null : null;
    // Sans sélection explicite — premier lancement, deck du coffret ouvert dans
    // la foulée — le premier deck jouable de la maison prend la main. Plus aucun
    // deck de base n'existe : le paquet de secours ci-dessous n'est qu'un
    // garde-fou d'ingénierie, jamais un deck offert au joueur.
    const deckJoueurSelectionne = modeTutoriel
      ? deckTutorielJoueur
      : decksTous.find((deck) => deck.id === deckChoisiId && deckSeJoue(deck, collection, exemplaires))
        ?? deckParDefaut(decksMaison, collection, exemplaires);
    // Duel libre : le sorcier joue la Cour des Djinns, ou un autre deck si le joueur joue déjà la Cour.
    // Dans le tutoriel, son paquet de Montagnes est volontairement passif.
    const deckAdverse = modeTutoriel || etageCourant || sorcierDeck || deckEssai ? null : deckAdversePour(deckJoueurSelectionne);
    setTutorielActif(modeTutoriel);
    setTutorielId(modeTutoriel ? tutoriel.id : null);
    allerEtapeTutoriel(modeTutoriel ? tutoriel.steps[0]?.id ?? null : null);
    setDeckDuelId(reprise ? reprise.deckId : deckEssai?.id ?? (modeTutoriel ? deckTutorielJoueur?.id ?? null : joueurDeck ? null : deckJoueurSelectionne?.id ?? null));
    setDeckAdverseId(adversaireEssai?.id ?? deckAdverse?.id ?? deckTutorielAdverse?.id ?? null);
    // En Conquête (les étages des Tours), tout le champ utilise le décor de
    // l'adversaire : aucune frontière entre deux peintures, même si le joueur
    // a choisi un plateau dans son profil (sauf la galaxie panoramique,
    // qui remplace déjà les deux terrains dans la résolution). Les autres modes gardent leur
    // répartition existante. Les variantes éventuelles sont tirées une seule
    // fois et le décor 3D ainsi que la musique suivent la même table.
    const resolutionPlateaux = resoudrePlateauxDuDuel({
      deckJoueur: deckEssai ?? (modeTutoriel ? deckJoueurSelectionne : joueurDeck ?? deckJoueurSelectionne),
      deckAdverse: adversaireEssai ?? (modeTutoriel
        ? deckTutorielAdverse
        : etageCourant ? etageCourant.deck : sorcierDeck ?? deckAdverse),
      rng,
      variantesFantaisistes: variantesPlateaux,
      plateauChoisi: modeTutoriel ? null : plateauChoisiDuProfil,
    });
    const plateau = (reprise && plateauParId(reprise.plateauId))
      ?? (etageCourant ? resolutionPlateaux.adversaire.plateau : resolutionPlateaux.joueur.plateau);
    setPlateauId(plateau.id);
    setPlateauAdverseId(((reprise && plateauParId(reprise.plateauAdverseId)) ?? resolutionPlateaux.adversaire.plateau).id);
    // `play()` doit partir directement du geste qui lance le duel : un effet
    // React différé peut être refusé par la politique d'autoplay du navigateur.
    // Toutes les tables ont leur piste — plus d'ambiance de tour pour démarrer
    // à la place —, donc le duel de Conquête comme le duel libre lance sa musique ici.
    const musiquePlateau = musiquePlateauRef.current;
    musiquePlateau?.setPlateau(plateau.id, { reroll: true });
    if (sonActif && RPG_PLATEAUX_MUSICAUX.has(plateau.id)) {
      void musiquePlateau?.start();
    }
    const cartesDeckJoueur = convertirDeckSansTerrain(deckEssai?.cardIds ?? (modeTutoriel
      ? paquetDeLaLecon(tutoriel) ?? RPG_TUTORIAL_PLAYER_DECK
      : joueurDeck ?? deckJoueurSelectionne?.cardIds ?? RPG_DECKS_ARCHETYPES[0].cardIds));
    const cartesDeckSorcier = preparerDeckSorcierSansTerrain(adversaireEssai?.cardIds ?? (modeTutoriel
      ? deckTutorielAdverse?.cardIds ?? RPG_TUTORIAL_OPPONENT_DECK
      : etageCourant ? deckHistoire(etageCourant.deck) : sorcierDeck ?? deckAdverse?.cardIds ?? RPG_DECKS_ARCHETYPES[1].cardIds));

    // Les faces des évolutions présentes dans les deux decks commencent à
    // charger dès l'initialisation du duel, avant la première montée de niveau.
    if (typeof Image !== 'undefined') {
      const cartesEvolution = new Set([...cartesDeckJoueur, ...cartesDeckSorcier]
        .filter((id) => cardById(id)?.evolution?.niveaux?.length));
      cartesEvolution.forEach((id) => {
        const definition = cardById(id);
        for (let niveau = 2; niveau <= definition.evolution.niveaux.length; niveau += 1) {
          const src = cardArtEntite({ carteId: id, niveauEvolution: niveau, furieDeclenchee: false });
          if (!src) continue;
          const image = new Image();
          image.decoding = 'async';
          image.src = src;
          evolutionPreloadImagesRef.current.set(src, image);
          if (typeof image.decode === 'function') image.decode().catch(() => {});
        }
      });
    }

    duelRef.current = reprise ? preparerRepriseDuel(reprise) : rpgNouveauDuel({
      joueurDeck: cartesDeckJoueur,
      sorcierDeck: cartesDeckSorcier,
      // La Structure du deck joué ; sans choix, celle de son élément principal.
      joueurStructure: modeTutoriel ? tutoriel.structureId ?? null : joueurDeck || deckEssai ? null : deckJoueurSelectionne?.structureId ?? null,
      sorcierEtageId: modeTutoriel ? null : etageCourant?.id ?? null,
      sorcierPuissance: modeTutoriel ? 0 : etageCourant ? etageCourant.puissance : sorcierPuissance,
      // En duel libre, le sorcier joue désormais au niveau Veilleur : il
      // anticipe plusieurs coups au lieu de s'arrêter au meilleur score local.
      // Les étages gardent leur profil progressif ; le tutoriel conserve son
      // profil par défaut et n'est pas forcé au niveau Veilleur.
      sorcierIA: etageCourant ? etageCourant.ia : modeTutoriel ? undefined : { niveau: 'veilleur', style: 'equilibre' },
      // Le pacte de la Tour Oubliée : PV, mana, main et bouclier de départ.
      // Les autres étages n'en déclarent pas — `rpgAtoutsSorcier` les ramène à zéro.
      sorcierAtouts: modeTutoriel ? null : etageCourant?.atouts ?? null,
      // Le dernier étage d'une tour : son boss attend dans sa propre réserve.
      sorcierBoss: modeTutoriel ? null : etageCourant?.boss ?? null,
      // La règle spéciale de la Tour de la semaine, valable pour les deux camps.
      regle: modeTutoriel ? null : ficheCourante?.tour?.regle?.id ?? null,
      modeMana: RPG_MODE_MANA_ESSAI,
      // Les deux lignes du champ (`rpgLignes.js`) : huit cases, une ligne de
      // front et une ligne du fond, dessinées l'une devant l'autre.
      lignes: true,
      etal: true,
      // Les leçons règlent elles-mêmes leur or et leur table, sauf celle qui
      // enseigne justement cette économie.
      structuresEvolutives: !modeTutoriel || Boolean(tutoriel.economie),
      joueurCouleurs: deckEssai?.elements,
      sorcierCouleurs: adversaireEssai?.elements,
      rng,
    });
    if (deckEssai) duelRef.current.essaiDeckId = deckEssai.id;
    if (!reprise && !modeTutoriel && estPremierDuel(etageCourant?.id, progressionHistoireRef.current)) {
      preparerPremierDuel(duelRef.current);
      mesurer('premier_duel_debut');
    }
    if (modeTutoriel) {
      mesurer('tutoriel_debut');
      preparerDuelTutoriel(duelRef.current, tutoriel);
      appliquerManaInitialTutoriel(duelRef.current, tutoriel);
    }
    histoireVictoireMarqueeRef.current = null;
    // Un duel repris n'a rien pioché : aucune carte ne vole à l'ouverture.
    instantanePiocheRef.current = reprise ? null : {
      joueur: { deck: duelRef.current.joueur.deck.length + duelRef.current.joueur.main.length, main: 0 },
      sorcier: { deck: duelRef.current.sorcier.deck.length + duelRef.current.sorcier.main.length, main: 0 },
    };
    setAnimationsPioche([]);
    setPhase(false);
    setAttaquants([]);
    setCiblesAttaque({});
    setCombatEntrant(null);
    setBloqueurGlisse(null);
    setBloqueurSelectionne(null);
    clicApresGlisserBloqueurRef.current = null;
    setCibleEnCours(null);
    setPoseEnCours(null);
    setChoixCoutDemande(null);
    choixCoutRef.current = null;
    setEmplacementSurvole(null);
    setRetourDeckEnCours(null);
    setSacrificeFx(null);
    sacrificeEnCoursRef.current = null;
    finTourApresDefausseRef.current = false;
    setApercuSurvol(null);
    appuiLongRef.current?.();
    appuiLongRef.current = null;
    setApercuAppui(null);
    setCarteGlissee(null);
    setSurZoneDepot(false);
    setAnnulationDisponible(false);
    setSortJoue(null);
    setSortJoueSorcier(null);
    setAnimationsEntites({});
    setCartesEnDestruction([]);
    setTourbillonsEau([]);
    setRouesFeu([]);
    setTonnerres([]);
    setTempetesSable([]);
    setTempetesSableZone([]);
    setBalancesTenebres([]);
    balanceTimersRef.current.forEach((id) => window.clearTimeout(id));
    balanceTimersRef.current = [];
    setFilsTribut([]);
    tributTimersRef.current.forEach((id) => window.clearTimeout(id));
    tributTimersRef.current = [];
    tributsDuelRef.current = { duel: null, position: 0 };
    setLignesCharge([]);
    setImpactsCombatClassique([]);
    setPoidsVisibles([]);
    setCoupFinal(null);
    chargeTimersRef.current.forEach((id) => window.clearTimeout(id));
    chargeTimersRef.current = [];
    if (timerFlipRef.current) window.clearTimeout(timerFlipRef.current);
    timerFlipRef.current = null;
    setFlipTourNeuf(false);
    tourPrecedentFlipRef.current = duelRef.current?.tour ?? null;
    setCarteEnVol(null);
    setImpactEcran(null);
    setProjectilesVisibles([]);
    setCoupsVisibles([]);
    setMortsVisibles([]);
    setSortsZoneVisibles([]);
    positionsProjectilesRef.current.positions.clear();
    setGelMasseFx(null);
    if (timerGelMasseRef.current) window.clearTimeout(timerGelMasseRef.current);
    timerGelMasseRef.current = null;
    effacerSoinsVisibles();
    carteOrigineVolRef.current = null;
    carteCibleeHandIndexRef.current = null;
    actionVolRef.current = null;
    if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
    if (timerImpactRef.current) window.clearTimeout(timerImpactRef.current);
    timerVolRef.current = null;
    timerImpactRef.current = null;
    animationsVisuellesTimersRef.current.forEach((id) => window.clearTimeout(id));
    animationsVisuellesTimersRef.current = [];
    annulationRef.current = null;
    if (timerSortRef.current) window.clearTimeout(timerSortRef.current);
    if (timerSortSorcierRef.current) window.clearTimeout(timerSortSorcierRef.current);
    carteGlisseeRef.current = null;
    clicApresGlisserRef.current = false;
    jouerSfx('apparition');
    force();
  };

  const envoyerIntentionPvp = (intention) => {
    if (!modePvp) return Promise.resolve(null);
    pvpEnVolCountRef.current += 1;
    return Promise.resolve(pvpRef.current?.onIntention?.(intention))
      .then((reponse) => {
        if (reponse?.etat && pvpEnVolCountRef.current <= 1) {
          const prochain = structuredClone(reponse.etat);
          if (prochain.phase === 'blocage' && prochain.combatDeclare?.cote === 'sorcier') {
            prochain.fenetreReponse = true;
          }
          const avant = duelRef.current;
          // La réponse à notre intention peut elle aussi résoudre le combat :
          // elle est appliquée avant la notification de synchronisation PvP.
          const animationsDejaVues = new Set((avant?.combatAnimations ?? []).map((animation) => animation.id));
          for (const son of rpgSonsAttaquesRateesAnimations(prochain.combatAnimations, animationsDejaVues)) jouerSfx(son.nom, son.delai);
          jouerVoixArrivees(rpgRetoursTenaciteEntreEtats(avant, prochain));
          if (intention.type === 'bloquer' && avant?.combatDeclare) {
            const direct = avant.combatDeclare.cibleIndividuelle?.cibleId === null && !prochain.combatDeclare;
            if (campTouche(avant.joueur, prochain.joueur)) declencherImpactEcran('received', { attaqueDirecte: direct });
            if (campTouche(avant.sorcier, prochain.sorcier)) declencherImpactEcran('dealt', { attaqueDirecte: direct });
          }
          duelRef.current = prochain;
          if (reponse.seq !== undefined) pvpSeqAppliqueRef.current = reponse.seq;
        }
        return reponse;
      })
      .finally(() => {
        pvpEnVolCountRef.current = Math.max(0, pvpEnVolCountRef.current - 1);
        force();
      });
  };
  const choisirNouveauManaEssai = (couleur) => {
    if (!duelRef.current?.manaEssaiDemarre) return;
    const resultat = rpgChoisirCouleurMana(duelRef.current, 'joueur', couleur);
    if (!resultat.ok) { jouerSfx('erreur'); return; }
    if (modePvp) void envoyerIntentionPvp({ type: 'choix-mana', couleur });
    jouerSfx('select');
    force();
  };

  const duel = duelRef.current;
  // La montée d'une Structure s'entend comme celle d'une créature, des deux
  // camps, qu'elle vienne d'un clic, du sorcier ou de l'adversaire en ligne.
  // L'état reçu en ligne est un nouvel objet : on suit l'identité des Structures.
  const structuresEntenduesRef = useRef(null);
  const niveauxStructures = ['joueur', 'sorcier'].map((cote) => duel?.[cote].structure)
    .map((entite) => (entite ? `${entite.id}:${rpgNiveauStructure(entite)}` : '')).join('|');
  useEffect(() => {
    const avant = (structuresEntenduesRef.current ?? '').split('|');
    structuresEntenduesRef.current = niveauxStructures;
    const montee = niveauxStructures.split('|').some((actuelle, i) => {
      const [id, niveau] = actuelle.split(':');
      const [idAvant, niveauAvant] = (avant[i] ?? '').split(':');
      return id && id === idAvant && Number(niveau) > Number(niveauAvant);
    });
    if (montee) jouerSfx('montee_niveau_creature');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [niveauxStructures]);
  // Les menus consommés se vident au changement de tour : chaque créature
  // retrouve ses commandes quand son tour revient. `duel` peut encore être
  // vide ici — les écrans d'avant-partie rendent la page sans duel.
  useEffect(() => {
    setMenusActionsConsommes((precedent) => (precedent.size ? new Set() : precedent));
  }, [duel?.tour, duel?.numeroTour]);
  const piecesOr = useRpgGainsOr({ duel, session: modePvp ? `pvp:${pvp?.code ?? ''}` : duel,
    actif: ecran === 'partie', rootRef: tableRef, jouerSfx });
  const activationDiffereeRef = useRef(null);
  const flashCarte = useFlashCartes(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel, ecran === 'partie');
  const effetsNefastes = useEffetsNefastes(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel, flashCarte, ecran === 'partie');
  const impactOrbe = useImpactOrbe(modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  useBloquerInteractionsFlash(Boolean(flashCarte) || impactOrbe.actif);
  useLayoutEffect(() => { minuteriesJeuRef.current.suspendre(Boolean(flashCarte) || impactOrbe.actif); }, [flashCarte, impactOrbe.actif]);
  // Une créature qui utilise son effet activé ou son effet réponse reprend sa
  // voix d'arrivée au moment où sa carte s'affiche en grand, dans les deux
  // camps et en ligne. Les cartes sans échantillon (et les armes) restent muettes.
  useEffect(() => {
    if (!['activation', 'reponse'].includes(flashCarte?.type)) return;
    jouerVoixArrivee(flashCarte.carteId);
  }, [flashCarte?.id]);
  useEffect(() => {
    const attente = activationDiffereeRef.current;
    if (!attente) return;
    if (attente.duel !== duel || ecran !== 'partie') { activationDiffereeRef.current = null; return; }
    if (flashCarte?.id === attente.flashId) { attente.vu = true; return; }
    if (!attente.vu || flashCarte) return;
    activationDiffereeRef.current = null;
    const res = rpgReprendreActivationApresFlash(duel);
    if (!res.ok) { jouerSfx('erreur'); force(); return; }
    animerModificationsChamp(attente.avant, [], attente.debut);
    if (attente.son) jouerSfx(attente.son);
    if (attente.reprendre) {
      if (duel.effetCreatureEnAttente) repriseSorcierRef.current = attente.reprendre;
      else later(attente.reprendre, delaiReflexionSorcier());
    }
    force();
  }, [flashCarte, duel, ecran]);
  const armesAjoutees = useArmesAjoutees(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  const armesRetirees = useArmesRetirees(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  const effetsEnvol = useEnvolTransitions(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  const ticsAfflictions = useTicsAfflictions(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  const defenseVisuelle = useRpgDefenseVisuelle(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel, ecran === 'partie', jouerSfx);
  const prixPvFlash = useRpgPrixPv(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel, ecran === 'partie', jouerSfx);
  const retoursTenaciteFx = useRetoursTenacite(duel, modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  const volsCimetiere = useCimetiereVols({ duel, session: modePvp ? `pvp:${pvp?.code ?? ''}` : duel,
    rootRef: tableRef, actif: ecran === 'partie', pvp: modePvp });
  const vainqueurPvp = modePvp && (pvp?.statut === 'terminee' || duel?.fin?.gagnant)
    ? ((pvp?.resultat === 'gagne' || pvp?.resultat === 'victoire' || (!pvp?.resultat && duel?.fin?.gagnant === 'joueur'))
      ? 'joueur'
      : (pvp?.resultat === 'perdu' || pvp?.resultat === 'defaite' || (!pvp?.resultat && duel?.fin?.gagnant === 'sorcier'))
        ? 'sorcier'
        : 'egalite')
    : null;
  const vainqueur = vainqueurPvp ?? (duel ? rpgVainqueur(duel) : null);
  useEffect(() => {
    if (!vainqueur || modePvp || tutorielActif) return;
    mesurer('duel_fini');
    if (duelRef.current?.premierDuel) mesurer(vainqueur === 'joueur' ? 'premier_duel_gagne' : 'premier_duel_perdu');
  }, [vainqueur, modePvp, tutorielActif]);
  const duelSauve = useDuelSauve({
    duel, vainqueur, ecran, suivi: !modePvp && !tutorielActif, repos: !phase && !cibleEnCours && !combatEntrant,
    etageId: histoireEtageId, deckId: deckDuelId, plateauId, plateauAdverseId,
  });
  // Fin de duel : SEUL l'avatar du camp perdant éclate en morceaux. Le
  // gagnant reste intact ; en cas d'égalité les deux éclatent. Mouvement réduit
  // (réglage joueur ou système) : aucun éclat et l'écran de fin arrive de suite.
  const eclatementActif = Boolean(vainqueur) && !rpgAnimationsReduites(animReduite);
  const attenteCoupFinal = eclatementActif && coupFinal ? ATTENTE_COUP_FINAL : 0;
  const eclatementPlateauEnnemi = eclatementActif && vainqueur !== 'sorcier';
  const eclatementPlateauJoueur = eclatementActif && vainqueur !== 'joueur';
  // L'XP de la partie qui vient de se terminer : la barre de fin monte du
  // total d'avant le duel à celui du moment. Elle vaut pour la victoire comme
  // pour la défaite — perdre ne remet pas l'XP des cartes posées —, et jamais
  // en ligne : un duel en réseau ne verse rien.
  const xpAvantDuel = xpAvantDuelRef.current;
  const xpFinDeDuel = !modePvp && vainqueur && xpAvantDuel?.session === sessionDuelRef.current
    ? {
      depart: xpAvantDuel.xp,
      arrivee: Math.max(xpAvantDuel.xp, Math.floor(Number(profilJoueur?.xp) || 0)),
    }
    : null;
  // Les illustrations alternatives tombées pendant la partie : on compare le
  // niveau d'avant le duel à celui du moment. L'écran de fin les **montre** —
  // une récompense qu'on ne voit pas n'existe pas.
  const illustrationsGagnees = xpFinDeDuel && xpFinDeDuel.arrivee > xpFinDeDuel.depart
    ? alternativesGagneesEntre(niveauDeXp(xpFinDeDuel.depart), niveauDeXp(xpFinDeDuel.arrivee))
    : [];
  const territoire = territoireDuDuel(duel, vainqueur);
  // Un nouveau duel repart avec la musique du joueur. Dans la bande neutre,
  // le dernier camp ayant franchi 60/40 conserve la main (hystérésis).
  const [memoireMusicale, setMemoireMusicale] = useState({ session: null, camp: 'joueur' });
  const sessionMusicale = sessionDuelRef.current;
  const campMusical = ecran === 'partie'
    ? campMusicalDuTerritoire(territoire.partJoueur,
      memoireMusicale.session === sessionMusicale ? memoireMusicale.camp : 'joueur')
    : 'joueur';
  useEffect(() => {
    setMemoireMusicale((avant) => avant.session === sessionMusicale && avant.camp === campMusical
      ? avant : { session: sessionMusicale, camp: campMusical });
  }, [sessionMusicale, campMusical]);
  const plateauMusiqueId = plateauMusicalDuCamp(campMusical, plateauId, plateauAdverseId);
  useEffect(() => {
    const musique = musiquePlateauRef.current;
    if (!musique || (ecran === 'partie' && !duel)) return;
    musique.setPlateau(plateauMusiqueId);
    if (ecran === 'partie' && sonActif && !document.hidden) void musique.start();
    else if (ecran === 'partie') musique.pause();
    else musique.stop();
  }, [plateauMusiqueId, ecran, sonActif, Boolean(duel)]);
  // Un onglet mis de côté ne laisse pas la boucle tourner dans le vide ;
  // au retour, elle reprend où le duel en est.
  useEffect(() => {
    const surVisibilite = () => {
      const musiqueTheme = musiqueThemeRef.current;
      if (musiqueTheme) {
        if (document.hidden) musiqueTheme.pause();
        else if (ecran !== 'partie' && ecran !== 'moba' && sonActif) musiqueTheme.resume();
      }
      const musiquePlateau = musiquePlateauRef.current;
      if (musiquePlateau) {
        if (document.hidden) musiquePlateau.pause();
        else if (ecran === 'partie' && sonActif) void musiquePlateau.start();
      }
    };
    document.addEventListener('visibilitychange', surVisibilite);
    return () => document.removeEventListener('visibilitychange', surVisibilite);
  }, [ecran, sonActif]);
  const basculerSon = () => setSonActif((actif) => {
    const prochain = !actif;
    if (prochain) {
      if (ecran === 'partie') {
        void musiquePlateauRef.current?.start();
      } else if (ecran !== 'moba') {
        void musiqueThemeRef.current?.start();
      }
    }
    return prochain;
  });
  const delaiReflexionSorcier = () => rpgDelaiReflexionIA(duel, 'sorcier');
  useRpgMythicImpact(duel, ecran, tableRef, cardById, jouerSfx);
  useRpgTracesDragon(duel, ecran === 'partie', tableRef, modePvp ? `pvp:${pvp?.code ?? ''}` : duel);
  const glitchsArrivee = useRpgGlitchArrivee(duel, ecran === 'partie', tableRef, jouerSfx,
    modePvp ? `pvp:${pvp?.code ?? ''}` : duel, sacrificeFx?.entiteArriveeId ? [sacrificeFx.entiteArriveeId] : []);
  const plateau = plateauParId(plateauId) ?? PLATEAU_PAR_DEFAUT;
  // La moitié haute de la table : le terrain du deck adverse. Chaque moitié
  // possède son propre rendu 3D quand les deux terrains diffèrent.
  const plateauAdverse = plateauParId(plateauAdverseId) ?? plateau;
  const plateauDecoupe = plateauAdverse.id !== plateau.id;
  const decor3dVisible = decor3dActif;
  // Un effet qui couvre la table a besoin de toute la machine : le décor animé
  // se fige le temps de l'effet, puis reprend là où il en était.
  const effetDeZoneEnCours = Boolean(sortsZoneVisibles.length || tonnerres.length || coupsVisibles.length || mortsVisibles.length || tempetesSableZone.length || gelMasseFx
    || projectilesVisibles.some(estTraitFeu));
  useDecorFige(tableRef, effetDeZoneEnCours);
  useModeFluide(ecran === 'partie' || ecran === 'moba');
  // Bandeau d'ouverture de tour : chaque bascule de `duel.tour` — le tour du
  // joueur rendu, celui du sorcier rendu, une partie neuve, une reprise —
  // annonce 1,5 s en grand le camp qui prend la main, puis s'efface.
  //
  // Trois silences possibles : pas de duel, écran autre que la table (menu,
  // atelier, récit) et duel terminé, où il n'y a plus de tour à annoncer. Le témoin
  // garde la **session** et le camp déjà annoncés : une partie relancée se
  // signale même si elle s'ouvre sur le camp de la précédente, tandis qu'un
  // aller-retour par le menu ne rejoue pas le bandeau du tour en cours.
  const campDuTour = duel?.tour ?? null;
  const numeroTourActuel = rpgNumeroTour(duel);
  const duelTermine = duel ? Boolean(rpgVainqueur(duel)) : false;
  useEffect(() => {
    if (!campDuTour || ecran !== 'partie' || duelTermine) {
      setAnnonceTour(null);
      return undefined;
    }
    const session = sessionDuelRef.current;
    const dejaAnnonce = annonceTourRef.current;
    if (dejaAnnonce.session === session && dejaAnnonce.camp === campDuTour) return undefined;
    annonceTourRef.current = { session, camp: campDuTour };
    const token = ++sequenceAnnonceTourRef.current;
    setAnnonceTour({ camp: campDuTour, numeroTour: numeroTourActuel, token });
    const minuterie = window.setTimeout(() => {
      // Seul le dernier bandeau se retire : un tour qui bascule pendant les
      // 1,5 s de l'autre ne laisse pas la minuterie précédente effacer le sien.
      setAnnonceTour((courant) => (courant?.token === token ? null : courant));
    }, RPG_ANNONCE_TOUR_DUREE);
    return () => window.clearTimeout(minuterie);
  }, [campDuTour, numeroTourActuel, ecran, duelTermine]);

  // Chaque nouveau tour d'un deck bicolore demande une couleur. Dans une
  // leçon guidée ce choix n'est pas une étape : le faire avant de reprendre
  // le parcours évite de bloquer les attaques et les cartes derrière le voile.
  useEffect(() => {
    if (!flashCarte && tutorielActif && tutorielCourant && choisirManaTutoriel(duel, tutorielCourant)) force();
  }, [flashCarte, tutorielActif, tutorielCourant, duel?.tour, duel?.joueur?.manaChoixEnAttente]);

  // Une étape d'attente se referme toute seule quand la table offre ce qu'elle
  // attend : le tour revient au joueur, l'assaut adverse est déclaré. Aucune
  // étape ne doit rester bloquée sur un état déjà passé (le joueur ne pourrait
  // plus avancer). « Le tour revient » suppose d'avoir vu celui du sorcier :
  // au moment où l'étape s'affiche, le clic de fin de tour n'a pas encore
  // basculé le camp.
  const observationTutorielRef = useRef({ id: null, tourSorcier: false });
  useEffect(() => {
    if (!tutorielActif || !duel) return;
    const index = etapesTutoriel.findIndex((step) => step.id === etapeTutorielId);
    const etape = index >= 0 ? etapesTutoriel[index] : null;
    if (!etape || etape.kind !== 'waiting') return;
    const observation = observationTutorielRef.current;
    if (observation.id !== etapeTutorielId) {
      observation.id = etapeTutorielId;
      observation.tourSorcier = false;
    }
    if (duel.tour === 'sorcier') observation.tourSorcier = true;
    const condition = etape.waitFor === 'tour-joueur'
      ? duel.tour === 'joueur' && observation.tourSorcier && !duel.annonce && !combatEntrant
      : etape.waitFor === 'annonce'
        ? Boolean(duel.annonce)
        : etape.waitFor === 'combat-adverse'
          ? combatEntrant?.coteAttaquant === 'sorcier'
          : etape.waitFor === 'combat-joueur'
            ? combatEntrant?.coteAttaquant === 'joueur'
            : false;
    if (condition && index < etapesTutoriel.length - 1) allerEtapeTutoriel(etapesTutoriel[index + 1].id);
  }, [tutorielActif, etapeTutorielId, duel?.tour, duel?.annonce, combatEntrant]);
  // Certaines étapes préparent leur scène en arrivant (la créature que le
  // sorcier envoie pour la leçon de blocage). L'appel est idempotent.
  useEffect(() => {
    if (!tutorielActif || !duelRef.current) return;
    const etape = etapesTutoriel.find((step) => step.id === etapeTutorielId);
    if (!etape?.prepare) return;
    const creees = preparerEtapeTutoriel(duelRef.current, etape);
    if (creees.length) force();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tutorielActif, etapeTutorielId, duel?.tour]);
  useLayoutEffect(() => {
    if (!duel) return;
    const instantaneActuel = {
      joueur: { deck: duel.joueur.deckCount ?? duel.joueur.deck.length, main: duel.joueur.mainCount ?? duel.joueur.main.length },
      sorcier: { deck: duel.sorcier.deckCount ?? duel.sorcier.deck.length, main: duel.sorcier.mainCount ?? duel.sorcier.main.length },
    };
    const instantanePrecedent = instantanePiocheRef.current;
    instantanePiocheRef.current = instantaneActuel;
    if (!instantanePrecedent) return;

    const animations = [];
    for (const side of ['joueur', 'sorcier']) {
      const nbDeck = instantaneActuel[side].deck;
      const nbMain = instantaneActuel[side].main;
      const nombrePioches = Math.min(8, Math.max(0, instantanePrecedent[side].deck - nbDeck));
      if (!nombrePioches) continue;
      const indexPremierePioche = Math.max(0, nbMain - nombrePioches);
      for (let index = 0; index < nombrePioches; index += 1) {
        animations.push({
          token: ++sequencePiocheRef.current,
          side,
          handIndex: indexPremierePioche + index,
          delay: index * 110,
        });
      }
    }
    if (!animations.length) return;
    animations.forEach((a, idx) => { jouerSfx('card_draw', idx * 0.08); });
    // Mesure dans le même repère écran : le départ suit le vrai paquet,
    // y compris après rotation ou changement de taille de la table.
    const table = tableRef.current;
    const decks = table?.querySelectorAll('.rpg-card-pile--deck');
    for (const side of ['joueur', 'sorcier']) {
      const main = table?.querySelector(side === 'joueur' ? '.rpg-hand' : '.rpg-hidden-hand');
      const deck = decks?.[side === 'joueur' ? 1 : 0];
      if (!main || !deck) continue;
      const depart = deck.getBoundingClientRect();
      const arrivee = main.getBoundingClientRect();
      main.style.setProperty('--rpg-draw-x', `${depart.left + depart.width / 2 - arrivee.left - arrivee.width / 2}px`);
      main.style.setProperty('--rpg-draw-y', `${depart.top + depart.height / 2 - arrivee.top - arrivee.height / 2}px`);
    }
    setAnimationsPioche((current) => [...current, ...animations].slice(-12));
    animations.forEach((animation) => {
      const timer = window.setTimeout(() => {
        setAnimationsPioche((current) => current.filter((active) => active.token !== animation.token));
      }, 1050 + animation.delay);
      timersRef.current.push(timer);
    });
  }, [
    duel,
    duel?.joueur.deckCount ?? duel?.joueur.deck.length,
    duel?.joueur.mainCount ?? duel?.joueur.main.length,
    duel?.sorcier.deckCount ?? duel?.sorcier.deck.length,
    duel?.sorcier.mainCount ?? duel?.sorcier.main.length,
  ]);
  // Mobile, table d'essai : chaque plaque ouvre la colonne de gauche, sa jauge
  // de mana se range derrière elle, dans la même rangée de grille. Publier la
  // hauteur réelle mesurée des deux — la plaque (`--rpg-plaque-*-h`) et la
  // place qui reste pour la jauge (`--rpg-jauge-*-h`) — laisse la colonne
  // s'ajuster d'elle-même : une plaque plus haute parce que les zones de
  // cartes passent sur deux lignes rétrécit sa jauge au lieu de la faire
  // déborder sur le camp d'en face.
  // Table d'essai (PC et mobile) : chaque plaque ouvre la colonne de gauche et
  // sa jauge de mana se pose juste dessous (PC) ou dans la cellule voisine
  // (mobile). Publier la hauteur réelle mesurée de chaque plaque
  // (`--rpg-plaque-*-h`) empêche la jauge de recouvrir les PV ou l'avatar
  // quand un nom long passe sur deux lignes ; sur mobile, `--rpg-jauge-*-h`
  // borne aussi la hauteur disponible dans la rangée du camp.
  const modeManaEssai = Boolean(duel && duel.modeMana === RPG_MODE_MANA_ESSAI);
  const essaiTactile = Boolean(modeManaEssai && viewport.mobile);
  useLayoutEffect(() => {
    const table = tableRef.current;
    if (!modeManaEssai || !table) return undefined;
    const camps = [
      { plaque: table.querySelector('.rpg-wizard-plate--ennemi'), rangee: table.querySelector('.card-row--ennemi'), suffixe: 'ennemi' },
      { plaque: table.querySelector('.rpg-wizard-plate--joueur'), rangee: table.querySelector('.card-row--equipe'), suffixe: 'joueur' },
    ].filter(({ plaque }) => plaque);
    if (!camps.length) return undefined;
    const publier = () => {
      // Le bord droit des plaques : au doigt, la barre de réponse du sorcier s'y
      // accroche au lieu de les recouvrir (elle occupe toute la largeur
      // restante, au-dessus de la main).
      if (essaiTactile) {
        const joueur = camps.find(({ suffixe }) => suffixe === 'joueur') ?? camps[0];
        table.style.setProperty('--rpg-plaque-droite', `${Math.round(joueur.plaque.getBoundingClientRect().right)}px`);
      } else {
        table.style.removeProperty('--rpg-plaque-droite');
      }
      for (const { plaque, rangee, suffixe } of camps) {
        const hauteurPlaque = plaque.offsetHeight;
        if (hauteurPlaque > 0) {
          table.style.setProperty(`--rpg-plaque-${suffixe}-h`, `${hauteurPlaque}px`);
        } else {
          table.style.removeProperty(`--rpg-plaque-${suffixe}-h`);
        }
        // Sur mobile, la rangée de jeu du camp donne la hauteur de la cellule :
        // ce qui reste sous (ou au-dessus de) la plaque revient à la jauge.
        if (essaiTactile && rangee) {
          const place = Math.max(0, Math.round(rangee.getBoundingClientRect().height - hauteurPlaque - 1));
          table.style.setProperty(`--rpg-jauge-${suffixe}-h`, `${place}px`);
        } else {
          table.style.removeProperty(`--rpg-jauge-${suffixe}-h`);
        }
      }
    };
    publier();
    if (typeof ResizeObserver !== 'function') return undefined;
    const observateur = new ResizeObserver(publier);
    camps.forEach(({ plaque, rangee }) => {
      observateur.observe(plaque);
      if (essaiTactile && rangee) observateur.observe(rangee);
    });
    return () => {
      observateur.disconnect();
      table.style.removeProperty('--rpg-plaque-droite');
      table.style.removeProperty('--rpg-plaque-ennemi-h');
      table.style.removeProperty('--rpg-plaque-joueur-h');
      table.style.removeProperty('--rpg-jauge-ennemi-h');
      table.style.removeProperty('--rpg-jauge-joueur-h');
    };
  }, [modeManaEssai, essaiTactile, ecran, duel]);
  // La barre de combat ferme la colonne de droite, juste au-dessus
  // de la main, et sa hauteur varie d'une à trois commandes empilées
  // (« Confirmer l'attaque », « Résoudre le combat »…).
  // Sa hauteur réelle est publiée en variable CSS : le rail du tour s'ancre
  // juste au-dessus d'elle, sans jamais la recouvrir ni passer sous la main.
  useLayoutEffect(() => {
    const table = tableRef.current;
    const controles = table?.querySelector('.rpg-bottombar');
    if (!table || !controles) return undefined;
    const publier = () => table.style.setProperty('--rpg-controles-h', `${controles.offsetHeight}px`);
    publier();
    const observateur = typeof ResizeObserver === 'function' ? new ResizeObserver(publier) : null;
    observateur?.observe(controles);
    return () => {
      observateur?.disconnect();
      table.style.removeProperty('--rpg-controles-h');
    };
  }, [viewport.mobile, ecran, duel]);
  useLayoutEffect(() => {
    if (!duel) return;
    const terrains = tableRef.current?.querySelector('.rpg-terrains--joueur');
    if (terrains) {
      terrains.scrollLeft = terrains.scrollWidth;
      terrains.scrollTop = terrains.scrollHeight;
    }
  }, [duel?.joueur.terrains.length]);

  const afficherApercuSurvol = (carte, event, armes = []) => {
    if (!carte || !event?.currentTarget) return;
    if (!apercuRapideAutorise(ecran, event.currentTarget)) {
      setSurvolEntiteId(event.currentTarget.dataset.entityId ?? null);
      return;
    }
    setSurvolEntiteId(null);
    const rectangle = event.currentTarget.getBoundingClientRect();
    const minuteurs = minuteursSurvolRef.current;
    const actuel = apercuSurvolRef.current;
    const entiteId = event.currentTarget.dataset.entityId ?? null;
    const dansMain = Boolean(event.currentTarget.classList?.contains('rpg-hand__card') || event.currentTarget.closest?.('.moba__hand-item'));
    const furie = etatFurieDepuisHote(event.currentTarget);
    const entite = entiteApercuDepuisHote(event.currentTarget);
    const effetsEpuises = effetsEpuisesDepuisHote(event.currentTarget);
    // Deux exemplaires de la même carte ne partagent pas leur preview : une
    // créature en Furie (ou équipée) n'hérite pas de l'aperçu de sa jumelle.
    const memeCarte = actuel?.carteId === carte.id && (actuel?.entiteId ?? null) === entiteId;
    // En chemin vers la colonne d'infos de l'aperçu (ou dedans), les cartes
    // traversées ne le remplacent pas.
    if (!memeCarte && (couloirSurvolRef.current || dansApercuRef.current) && actuel) return;
    window.clearTimeout(minuteurs.masquer);
    window.clearTimeout(minuteurs.couloir);
    couloirSurvolRef.current = null;
    // Retour sur la carte déjà ouverte (après un passage sur son aperçu, ou
    // parce que la carte soulevée a glissé sous la souris) : l'aperçu reste
    // lisible, sans rejouer le son ; il suit la carte si elle a bougé et
    // rafraîchit ce qu'elle porte — armes, et Furie si elle s'est enflammée.
    if (memeCarte) {
      setApercuSurvol((courant) => (courant?.carteId === carte.id && (courant.entiteId ?? null) === entiteId ? {
        ...courant,
        dansMain,
        armesIds: armes,
        furie,
        entite,
        effetsEpuises,
        rectangle: {
          left: rectangle.left,
          right: rectangle.right,
          top: rectangle.top,
          bottom: rectangle.bottom,
          width: rectangle.width,
          height: rectangle.height,
        },
      } : courant));
      return;
    }
    window.clearTimeout(minuteurs.lisible);
    minuteurs.lisible = window.setTimeout(() => {
      setApercuSurvol((courant) => (courant?.carteId === carte.id ? { ...courant, interactif: true } : courant));
    }, 450);
    // Première pose, au bord de la carte : le panneau n'existe pas encore,
    // sa taille est inconnue. L'effet de mise en page ci-dessous le repose
    // d'après sa boîte réelle, avant la première peinture.
    setApercuSurvol({
      carteId: carte.id,
      carteApercu: carte,
      entiteId,
      dansMain,
      armesIds: armes,
      furie,
      entite,
      effetsEpuises,
      rectangle: {
        left: rectangle.left,
        right: rectangle.right,
        top: rectangle.top,
        bottom: rectangle.bottom,
        width: rectangle.width,
        height: rectangle.height,
      },
      style: { left: `${rectangle.right + 12}px`, top: `${rectangle.top}px` },
    });
    if (!viewport.mobile) jouerSfx('hover');
  };
  const masquerApercuSurvol = () => {
    window.clearTimeout(minuteursSurvolRef.current.lisible);
    window.clearTimeout(minuteursSurvolRef.current.masquer);
    window.clearTimeout(minuteursSurvolRef.current.couloir);
    couloirSurvolRef.current = null;
    dansApercuRef.current = false;
    apercuSurvolRef.current = null;
    setApercuSurvol(null);
  };
  /** L'aperçu s'efface et la carte restée sous la souris reprend son survol :
   * elle n'a pas reçu d'entrée pendant que l'aperçu tenait la main. */
  const rendreSurvolAuxCartes = () => {
    masquerApercuSurvol();
    window.requestAnimationFrame(() => {
      const { x, y } = pointeurRef.current;
      if (x < 0 || apercuSurvolRef.current) return;
      const sous = document.elementFromPoint?.(x, y);
      sous?.dispatchEvent(new window.MouseEvent('mouseover', { bubbles: true, clientX: x, clientY: y }));
    });
  };
  /** La souris quitte la carte : l'aperçu lisible ouvre le couloir vers sa
   * colonne d'infos ; l'aperçu encore inerte s'efface tout de suite. */
  const quitterCarteSurvol = () => {
    setSurvolEntiteId(null);
    const actuel = apercuSurvolRef.current;
    const details = panelRef.current?.querySelector('.rpg-hover-card-preview__details');
    if (!actuel?.interactif || !details) {
      masquerApercuSurvol();
      return;
    }
    const boite = details.getBoundingClientRect();
    const depart = pointeurRef.current;
    couloirSurvolRef.current = {
      depart,
      sens: boite.left + (boite.width / 2) >= depart.x ? 1 : -1,
    };
    window.clearTimeout(minuteursSurvolRef.current.couloir);
    minuteursSurvolRef.current.couloir = window.setTimeout(() => {
      couloirSurvolRef.current = null;
      if (!dansApercuRef.current) rendreSurvolAuxCartes();
    }, 420);
  };
  const entrerApercuSurvol = () => {
    dansApercuRef.current = true;
    couloirSurvolRef.current = null;
    window.clearTimeout(minuteursSurvolRef.current.couloir);
    window.clearTimeout(minuteursSurvolRef.current.masquer);
  };
  const sortirApercuSurvol = () => {
    dansApercuRef.current = false;
    window.clearTimeout(minuteursSurvolRef.current.masquer);
    minuteursSurvolRef.current.masquer = window.setTimeout(rendreSurvolAuxCartes, 120);
  };
  // La position de la souris, et la sortie du couloir : repartir à rebours de
  // la colonne d'infos, c'est renoncer à la lire.
  useEffect(() => {
    const suivre = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointeurRef.current = { x: event.clientX, y: event.clientY };
      const couloir = couloirSurvolRef.current;
      if (couloir && (event.clientX - couloir.depart.x) * couloir.sens < -10) {
        window.clearTimeout(minuteursSurvolRef.current.couloir);
        couloirSurvolRef.current = null;
        if (!dansApercuRef.current) rendreSurvolAuxCartes();
      }
    };
    window.addEventListener('pointermove', suivre, { passive: true });
    return () => window.removeEventListener('pointermove', suivre);
  }, []);

  // Reposé avant peinture : dès que le panneau de l'aperçu est rendu, sa
  // boîte réelle remplace la première pose et le colle à la carte survolée —
  // le joueur ne voit jamais l'aperçu sauter d'une place à l'autre.
  useLayoutEffect(() => {
    if (!apercuSurvol?.rectangle || !panelRef.current) return;
    const main = apercuSurvol.dansMain ? tableRef.current?.querySelector('.rpg-hand-dock')?.getBoundingClientRect() : null;
    const bordMain = main && main.right < window.innerWidth / 2 ? main.right : 0;
    const style = placerApercuSurvol(apercuSurvol.rectangle, panelRef.current, bordMain);
    setApercuSurvol((current) => {
      if (!current?.rectangle) return current;
      if (current.style?.left === style.left && current.style?.top === style.top) return current;
      return { ...current, style };
    });
  }, [apercuSurvol]);

  // ── L'aperçu au doigt : appui long d'une seconde sur une carte ────────────
  const annulerAppuiLong = () => {
    appuiLongRef.current?.();
    appuiLongRef.current = null;
  };
  const ouvrirCimetiere = (cote) => {
    const cartes = duel?.[cote]?.cimetiere ?? [];
    masquerApercuSurvol();
    setApercuAppui(null);
    setApercuCatalogue(null);
    setApercuCatalogueClicDroit(null);
    setCimetiereOuvert({ cote });
  };
  const fermerCimetiere = () => setCimetiereOuvert(null);
  const fermerApercuAppui = () => {
    annulerAppuiLong();
    jouerSfx('annuler');
    carteSourceApercuRef.current = null;
    const cardId = apercuAppui;
    setApercuAppuiFurie(null);
    setApercuAppuiEffetsEpuises([]);
    setApercuAppui(null);
    if (cardId) signalerTutoriel('apercu-ferme', { cardId });
  };
  /** Un seul geste pour toute la page : toute carte affichée porte un
   * `data-card-id`, en main, sur la table, dans un rail de terrains, sur le
   * dessus d'un cimetière, au catalogue et dans la liste d'un deck. */
  const demarrerAppuiLongCarte = (event) => {
    const hote = event.target?.closest?.('[data-card-id]')
      ?? event.target?.closest?.('.rpg-souk__carte-place')?.querySelector?.('[data-souk-carte][data-card-id]');
    if (!hote || hote.hasAttribute('inert') || hote.getAttribute('aria-hidden') === 'true') return;
    const carte = cardById(hote?.dataset?.cardId);
    if (!carte) return;
    // Un second doigt, une souris ou un clic droit ne doit pas désarmer l'appui
    // déjà en cours du premier doigt : seul un geste qui armerait vraiment un
    // appui long reprend la main.
    if (!peutDemarrerAppuiLong(event)) return;
    annulerAppuiLong();
    const armesDeLaCarte = (hote.dataset.armes ?? '').split(' ').filter(Boolean);
    const furieDeLaCarte = etatFurieDepuisHote(hote);
    const entiteDeLaCarte = entiteApercuDepuisHote(hote);
    const effetsEpuisesDeLaCarte = effetsEpuisesDepuisHote(hote);
    appuiLongRef.current = startRpgLongPress(event, {
      source: hote,
      onTrigger: () => {
        // Le même `pointerdown` a pu armer un glisser-déposer tactile : consulter
        // une carte ne la déplace pas. Le survol éventuel s'efface aussi.
        touchDragRef.current?.();
        touchDragRef.current = null;
        masquerApercuSurvol();
        unlockSfx();
        jouerSonFiche(carte);
        // Le plateau se floute derrière la carte, pas elle : on retient l'élément.
        carteSourceApercuRef.current = hote;
        setApercuAppuiArmes(armesDeLaCarte);
        setApercuAppuiFurie(furieDeLaCarte);
        setApercuAppuiEntite(entiteDeLaCarte);
        setApercuAppuiEffetsEpuises(effetsEpuisesDeLaCarte);
        setApercuAppui(carte.id);
        signalerTutoriel('apercu-ouvert', { cardId: carte.id });
      },
    });
  };
  // ── La fiche du catalogue : la carte cliquée s'ouvre en grand ─────────────
  const fermerApercuCatalogue = () => {
    jouerSfx('annuler');
    carteSourceApercuRef.current = null;
    const cardId = apercuCatalogue;
    setApercuCatalogueFurie(null);
    setApercuCatalogueEffetsEpuises([]);
    setApercuCataloguePrisonniere(null);
    setApercuCatalogueClicDroit(null);
    setApercuCatalogue(null);
    if (cardId) signalerTutoriel('apercu-ferme', { cardId });
  };
  /** Le jeu est une surface de lecture : cliquer ou cliquer droit une carte
   * l'agrandit — illustration entière et effets — sans rien jouer ni quitter
   * l'onglet. Le survol de la souris, qui montrait déjà l'aperçu rapide,
   * s'efface : une seule lecture à la fois.
   *
   * **Une carte, une fiche** : le volet ne montre que la carte désignée — ni
   * flèches, ni compteur, ni pas de page. Pour lire une autre carte, on ouvre
   * la sienne. `armes` dit ce que porte la créature ouverte (duel), `surface`
   * le mot du sur-titre : l'écran qui a ouvert la fiche. */
  const ouvrirApercuCatalogue = (carte, { armes = [], furie = null, entite = null, effetsEpuises = [], prisonniere = null, surface = 'CATALOGUE', clicDroit = null } = {}) => {
    if (!carte) return;
    annulerAppuiLong();
    masquerApercuSurvol();
    unlockSfx();
    jouerSonFiche(carte);
    setApercuCatalogueArmes(armes);
    setApercuCatalogueFurie(furie);
    setApercuCatalogueEntite(entite);
    setApercuCatalogueEffetsEpuises(effetsEpuises);
    setApercuCataloguePrisonniere(prisonniere);
    setApercuCatalogueSurface(surface);
    setApercuCatalogueClicDroit(clicDroit);
    setApercuCatalogue(carte.id);
  };
  // Échap referme l'aperçu au doigt comme la fiche, à l'égal du volet et du
  // bouton Fermer. Il n'y a rien d'autre à faire au clavier : la fiche ne
  // montre qu'une carte, elle n'a ni flèches ni pas de page.
  useEffect(() => {
    if (!apercuAppui && !apercuCatalogue && !cimetiereOuvert) return undefined;
    const surClavier = (event) => {
      if (event.key !== 'Escape') return;
      if (apercuCatalogue) fermerApercuCatalogue();
      else if (apercuAppui) fermerApercuAppui();
      else if (cimetiereOuvert) fermerCimetiere();
    };
    window.addEventListener('keydown', surClavier);
    return () => window.removeEventListener('keydown', surClavier);
  }, [apercuAppui, apercuCatalogue, cimetiereOuvert]);
  // Le menu contextuel natif (callout iOS, « enregistrer l'image » / sélection
  // Android) n'appartient à aucun geste de la table : étouffé sur toute la
  // coque du jeu, pas seulement pendant un appui long armé. Sans ça, une seule
  // longue pression qui échappe à `rpgLongPress.js` ouvre le menu système, qui
  // casse à son tour la chaîne tactile de la WebView — le jeu devient sourd.
  const neutraliserMenuContextuel = (event) => event.preventDefault();
  // Le clic droit, lui, est un geste de **consultation** : sur une carte — tout
  // élément qui porte un `data-card-id`, en main, sur la table, dans un rail de
  // terrains, la liste d'un deck, le guide ou la grille du catalogue —, il
  // ouvre la fiche en grand sans rien jouer. **Une carte, une fiche** : ce que
  // le bouton droit montre, c'est la carte qu'il désigne, et rien d'autre —
  // pas de flèches, pas de compteur, pas de voisine. Son sur-titre dit d'où
  // elle vient : la table du duel, le catalogue, ou le jeu lui-même. Ailleurs —
  // la table nue, un bouton, une rangée vide —, il n'ouvre rien et se contente
  // d'étouffer le menu du navigateur, comme avant.
  //
  // Dans l’atelier aussi, le clic droit consulte la fiche ; seuls les boutons
  // « − » retirent un exemplaire du deck.
  const surMenuContextuel = (event) => {
    event.preventDefault();
    const cible = cibleApercuClicDroit(event.target);
    if (!cible) return;
    const { hote, carteId, arme } = cible;
    const carte = cardById(carteId);
    if (!carte) return;
    // Le porteur reste la source visuelle, mais la fiche porte sur l'arme seule.
    carteSourceApercuRef.current = hote;
    const dansCeremonieSouk = Boolean(hote.closest?.('[data-souk-ceremonie]'));
    ouvrirApercuCatalogue(carte, {
      armes: arme ? [] : (hote.dataset.armes ?? '').split(' ').filter(Boolean),
      furie: arme ? null : etatFurieDepuisHote(hote),
      entite: arme ? null : entiteApercuDepuisHote(hote),
      effetsEpuises: arme ? [] : effetsEpuisesDepuisHote(hote),
      prisonniere: arme ? null : (hote.dataset.prisonniere ?? null),
      surface: dansCeremonieSouk ? 'LE SOUK' : (SURFACE_FICHE[ecran] ?? 'LE SABLIER'),
      clicDroit: { x: Number(event.clientX) || 0, y: Number(event.clientY) || 0 },
    });
    signalerTutoriel('apercu-ouvert', { cardId: carte.id });
  };
  // Le plateau se floute derrière la carte consultée, elle seule reste nette :
  // `data-apercu-source` est posé sur l'élément qui a ouvert l'aperçu — en main,
  // sur la table, dans un rail de terrains ou sur le dessus d'une pile — et
  // retiré dès que l'aperçu se referme. La feuille de style exclut cette carte
  // du flou (`rpg-battle.css`, « Le plateau derrière une carte consultée »).
  useEffect(() => {
    const hote = carteSourceApercuRef.current;
    if (!hote || !(apercuAppui || apercuCatalogue)) return undefined;
    hote.setAttribute('data-apercu-source', '');
    return () => hote.removeAttribute('data-apercu-source');
  }, [apercuAppui, apercuCatalogue]);

  // « M » coupe ou rend la musique (en partie comme hors parties).
  useEffect(() => {
    const surTouche = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const cible = event.target?.tagName;
      if (cible === 'INPUT' || cible === 'TEXTAREA' || cible === 'SELECT' || event.target?.isContentEditable) return;
      if (event.key?.toLowerCase() !== 'm') return;
      basculerSon();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ecran, plateauId]);

  // Raccourcis clavier PC en duel (façon MTG Arena / Runeterra) :
  // - 1 / 2 / 3 (ou Digit1..3 sur AZERTY) : choisir la couleur de mana en début de tour
  // - Espace : action principale contextuelle (Fin du tour, Confirmer l'attaque, Résoudre le combat, Laisser passer)
  // - A : Attaquer avec tous
  // - Z ou Ctrl/Cmd+Z : Annuler la dernière action ou Annuler l'attaque
  useEffect(() => {
    if (ecran !== 'partie') return undefined;
    const surRaccourciDuel = (event) => {
      if (event.defaultPrevented || event.repeat || event.altKey) return;
      if (vientDunChampDeSaisie(event.target) || gesteSurMiseAJourDesktop(event)) return;
      // Dans la fiche d'annonce, Espace sert notamment à faire défiler le
      // texte : il ne doit pas laisser passer la carte à l'insu du lecteur.
      // Les autres raccourcis du plateau ne doivent pas non plus interférer.
      if (event.target?.closest?.('.rpg-annonce-sort .rpg-hover-card-preview__details')) return;
      const coque = shellRef.current;
      if (!coque || coque.getAttribute('data-scene') !== 'duel') return;
      if (apercuAppui || apercuCatalogue || reserveAscensionOuverte || navMenuOuvert || navParametresOuvert || messagerieVoletOuvert || monteeNiveau) return;

      const touche = event.key?.toLowerCase() ?? '';
      const code = event.code ?? '';

      // Ctrl+Z / Cmd+Z ou Z seul : Annuler la dernière action ou Annuler l'attaque
      if (touche === 'z') {
        if (phase) {
          event.preventDefault();
          annulerAttaque();
          return;
        }
        const btnUndo = coque.querySelector('.rpg-btn--undo:not(:disabled)');
        if (btnUndo) {
          event.preventDefault();
          btnUndo.click();
        }
        return;
      }
      if (event.ctrlKey || event.metaKey) return;

      // Choix de mana en début de tour : touches 1, 2, 3 (QWERTY & AZERTY via code)
      const optionsMana = coque.querySelectorAll('.rpg-flux-choix__option:not(:disabled)');
      const indexChiffre = (touche === '1' || code === 'Digit1' || code === 'Numpad1') ? 0
        : (touche === '2' || code === 'Digit2' || code === 'Numpad2') ? 1
          : (touche === '3' || code === 'Digit3' || code === 'Numpad3') ? 2
            : (touche === '4' || code === 'Digit4' || code === 'Numpad4') ? 3
              : (touche === '5' || code === 'Digit5' || code === 'Numpad5') ? 4
                : (touche === '6' || code === 'Digit6' || code === 'Numpad6') ? 5
                  : -1;
      if (optionsMana.length > 0) {
        if (indexChiffre >= 0 && indexChiffre < optionsMana.length) {
          event.preventDefault();
          optionsMana[indexChiffre].click();
        }
        return;
      }

      // Une créature attend sa case : les touches 1 à 4 désignent alors
      // l'emplacement numéroté (une case occupée n'a pas de bouton).
      const boutonEmplacement = indexChiffre >= 0
        ? coque.querySelector(`.rpg-creature-slot--choix[data-creature-slot-col="${indexChiffre + 1}"]`)
        : null;
      if (boutonEmplacement) {
        event.preventDefault();
        boutonEmplacement.click();
        return;
      }
      // Choix d'emplacement ouvert mais case occupée : la touche ne retombe
      // pas sur la main — elle ne fait rien, comme un clic refusé.
      if (indexChiffre >= 0 && coque.querySelector('.rpg-creature-slot--choix')) return;

      // Touches 1 à 6 hors choix de mana : jouer ou sélectionner une carte jouable de la main
      if (indexChiffre >= 0) {
        const cartesMain = coque.querySelectorAll('.rpg-hand .rpg-hand__card');
        const carteMain = cartesMain[indexChiffre];
        if (carteMain && !carteMain.disabled && carteMain.classList.contains('is-playable')) {
          event.preventDefault();
          carteMain.click();
        }
        return;
      }

      // A : Attaquer avec tous
      if (touche === 'a') {
        const btnAttaqueTous = coque.querySelector('.rpg-btn--attaque-tous:not(:disabled)');
        if (btnAttaqueTous) {
          event.preventDefault();
          btnAttaqueTous.click();
        }
        return;
      }

      // Espace : commande principale du tour (hors focus sur un bouton/lien pour ne pas doubler le clic natif)
      if (code === 'Space' || event.key === ' ') {
        if (event.target?.closest?.('button, a, [role="button"]')) return;
        // Une confirmation bloquée attend une cible : Espace ne doit pas
        // passer à une autre commande du tour à sa place.
        if (coque.querySelector('.rpg-btn--confirmer-attaque:disabled')
          || (coque.querySelector('.rpg-btn--cancel-attack') && !coque.querySelector('.rpg-btn--confirmer-attaque'))) {
          event.preventDefault();
          return;
        }
        const btnPrincipal = coque.querySelector([
          '.rpg-annonce-sort__pass:not(:disabled)',
          '.rpg-btn--confirmer-attaque:not(:disabled)',
          '.rpg-btn--resolve-combat:not(:disabled)',
          '.rpg-btn--endturn:not(:disabled)',
        ].join(', '));
        if (btnPrincipal) {
          event.preventDefault();
          btnPrincipal.click();
        }
      }
    };
    window.addEventListener('keydown', surRaccourciDuel);
    return () => window.removeEventListener('keydown', surRaccourciDuel);
  }, [ecran, apercuAppui, apercuCatalogue, reserveAscensionOuverte, navMenuOuvert, navParametresOuvert, messagerieVoletOuvert, monteeNiveau, phase]);

  const etageOuvert = (etageId) => (etageSemaineParId(etageId)
    ? etageSemaineOuvert(etageId, portefeuilleSouk?.etagesSemaine)
    : etageEstDebloque(progressionHistoireRef.current, etageId));
  const lancerEtagePrepare = (etageId) => {
    try {
      if (!etageOuvert(etageId)) {
        window.alert?.(`Étage verrouillé : ${etageId}`);
        return;
      }
      unlockSfx();
      jouerSfx('select');
      setHistoireEtageId(etageId);
      nouvellePartie({ etageId });
      reprendrePartie();
      // Le son a déjà été déverrouillé dans le geste de choix, avant le
      // chargement. On réveille ici le contexte s'il a été suspendu depuis.
      sfxRef.current?.unlock();
    } catch (err) {
      window.alert?.(`Erreur au lancement de l'étage ${etageId} : ${err?.message || err}`);
      console.error(err);
    }
  };

  // Seuls les lancements explicites passent par cette préparation. Les
  // règles de duel, de victoire et d'automatisation restent inchangées.
  const demarrerEtage = (etageId) => {
    if (preparationEtageRef.current) return; // Double clic : un seul délai/duel.
    const fiche = etageJouableParId(etageId);
    if (!fiche || !etageOuvert(etageId)) return;
    unlockSfx(); // Déverrouillage audio dans le geste utilisateur, avant le délai.
    sfxRef.current?.unlock();
    setTourARouvrirId(null);
    if (gardienDeLEnquete(etageId) && !progressionHistoireRef.current.recitConquete?.gardiensVus?.includes(etageId)) {
      jouerSfx('select');
      setDialogueGardien(fiche);
      return;
    }
    const demande = { ...fiche, ecran };
    preparationEtageRef.current = demande;
    setPreparationEtage(demande);
  };
  const combattreGardien = (fiche) => {
    enregistrerGardienEntendu(fiche.etage.id);
    setDialogueGardien(null);
    demarrerEtage(fiche.etage.id);
  };
  // Un visiteur arrive pour jouer : son premier duel s'ouvre seul, une fois,
  // sans la conversation du gardien. Une partie commencée garde l'accueil.
  const premierDuelLanceRef = useRef(false);
  useEffect(() => {
    if (!invite?.premierDuel || premierDuelLanceRef.current || modePvp || !accueilPret || bienvenueActive) return;
    premierDuelLanceRef.current = true;
    if (duelRef.current || duelSauve || !estPremierDuel(PREMIER_DUEL.etageId, progressionHistoireRef.current)) return;
    const demande = { ...etageJouableParId(PREMIER_DUEL.etageId), ecran };
    preparationEtageRef.current = demande;
    setPreparationEtage(demande);
  });
  const dialogueAvantDuel = <RpgDialogueGardien demande={dialogueGardien} onCombattre={combattreGardien}
    onAnnuler={() => setDialogueGardien(null)} onReplique={() => jouerSfx('select')} />;
  const terminerPreparationEtage = (demande) => {
    if (preparationEtageRef.current !== demande) return;
    preparationEtageRef.current = null;
    setPreparationEtage(null);
    // Le lanceur relit le verrou après les trois secondes.
    lancerEtagePrepare(demande.etage.id);
    if (!rpgAnimationsReduites(animReduite)) setPlongee(demande);
  };

  // « Reprendre » : le duel encore en mémoire, sinon celui gardé sur l'appareil.
  const reprendreDuel = () => {
    if ((duel && !vainqueur) || !duelSauve) { reprendrePartie(); return; }
    unlockSfx();
    setHistoireEtageId(duelSauve.etageId);
    nouvellePartie({ etageId: duelSauve.etageId, deckId: duelSauve.deckId ?? undefined, reprise: duelSauve });
    reprendrePartie();
    sfxRef.current?.unlock();
  };

  const demarrerPartie = (deckId) => {
    unlockSfx();
    jouerSfx('select');
    setHistoireEtageId(null);
    nouvellePartie({ etageId: null, deckId: typeof deckId === 'string' ? deckId : undefined });
    reprendrePartie();
    sfxRef.current?.unlock();
  };

  const demarrerEssaiMana = (deckId) => {
    if (!deckManaEssaiParId(deckId)) return;
    unlockSfx();
    jouerSfx('select');
    setHistoireEtageId(null);
    nouvellePartie({ etageId: null, essaiManaId: deckId });
    reprendrePartie();
    sfxRef.current?.unlock();
  };

  const demarrerTutoriel = (tutorielIdChoisi) => {
    const tutoriel = tutorielParId(tutorielIdChoisi);
    unlockSfx();
    jouerSfx('select');
    setHistoireEtageId(null);
    setTutorielId(tutoriel.id);
    nouvellePartie({ etageId: null, tutoriel: true, tutorielId: tutoriel.id, deckId: tutoriel.deckId });
    reprendrePartie();
    sfxRef.current?.unlock();
  };

  // Depuis la table : le même duel repart aussitôt, sans l'écran de préparation
  // (l'adversaire jouerait encore derrière lui). Un choix ouvert — sacrifice,
  // activation, zone — appartient à l'ancienne partie : il se referme.
  const recommencerDuel = () => {
    setNavMenuOuvert(false);
    setNavParametresOuvert(false);
    setActivationEnCours(null);
    setChampionActivationId(null);
    setSacrificeEnCours(null);
    setSacrificesChoisis([]);
    setZoneSortEnCours(null);
    setActivationZoneSource(null);
    setZoneAncre(null);
    if (histoireEtageId) { lancerEtagePrepare(histoireEtageId); return; }
    const essaiDeckId = duelRef.current?.essaiDeckId;
    nouvellePartie(essaiDeckId ? { etageId: null, essaiManaId: essaiDeckId } : { etageId: null });
  };
  // Le duel reste en mémoire : le menu propose de le reprendre.
  const revenirALaTour = () => {
    setNavMenuOuvert(false);
    setNavParametresOuvert(false);
    setTourARouvrirId(etageJouableParId(histoireEtageId)?.tour?.id ?? null);
    setEcran('tours');
  };

  // Quitter un tutoriel ne laisse ni tour adverse, ni sort en vol s'exécuter
  // derrière le menu. L'état du duel n'est pas une progression de Conquête.
  const libererDuelPourLecture = () => {
    sessionDuelRef.current += 1;
    annulerMinuteriesDuTour();
    duelRef.current = null;
    actionVolRef.current = null;
    if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
    if (timerSortRef.current) window.clearTimeout(timerSortRef.current);
    // Aucun état de geste ne survit au départ pour la lecture : un vol de carte
    // ou un glisser laissé en arrière rendrait la table `is-card-flight-active`
    // — donc muette (`pointer-events: none`) — au retour du duel.
    timerVolRef.current = null;
    timerSortRef.current = null;
    timerSortSorcierRef.current = null;
    setCarteEnVol(null);
    setSacrificeFx(null);
    sacrificeEnCoursRef.current = null;
    carteOrigineVolRef.current = null;
    setCarteGlissee(null);
    carteGlisseeRef.current = null;
    setSurZoneDepot(false);
    clicApresGlisserRef.current = false;
    clicApresGlisserBloqueurRef.current = null;
    setBloqueurGlisse(null);
    setTutorielActif(false);
    setHistoireEtageId(null);
    setApercuSurvol(null);
    setApercuAppui(null);
  };
  // Les hooks doivent aussi être appelés depuis les menus et le MOBA : la
  // transition vers la table ne doit pas changer leur nombre. Un retour peut
  // interrompre le tour et attendre une cible dès que la table est affichée.
  useEffect(() => {
    const attente = duel?.arriveeEnAttente;
    if (ecran === 'partie' && attente?.retour && attente.cote === 'joueur') setCibleEnCours(attente.carteId);
  }, [ecran, duel, duel?.arriveeEnAttente?.entiteId, duel?.arriveeEnAttente?.cote, duel?.arriveeEnAttente?.retour, duel?.arriveeEnAttente?.carteId]);

  // Réutilise la résolution manuelle et son animation, mais sans demander de
  // confirmation quand aucune carte de réponse n'est jouable. Le hook reste
  // avant les retours des menus ; la fonction réelle est fournie par la table.
  const resolutionAttaqueAutoRef = useRef(null);
  // L'arrivée d'une carte adverse s'enchaîne sans demande, avant même que
  // l'écran ne se repeigne. Relue à chaque rendu : une partie reprise ou un vol
  // interrompu ne laisse jamais une annonce sans suite.
  const arriveeAdverseRef = useRef(null);
  useLayoutEffect(() => { arriveeAdverseRef.current?.(); });
  const minuterieAttaqueAutoRef = useRef(null);
  resolutionAttaqueAutoRef.current = null;
  arriveeAdverseRef.current = null;
  useEffect(() => {
    const choix = resolutionAttaqueAutoRef.current;
    const minuterie = minuterieAttaqueAutoRef.current;
    if (!choix?.possible) {
      if (minuterie) window.clearTimeout(minuterie.id);
      minuterieAttaqueAutoRef.current = null;
      return;
    }
    if (minuterie?.duel === choix.duel && minuterie.combat === choix.combat) return;
    if (minuterie) window.clearTimeout(minuterie.id);
    const id = window.setTimeout(() => {
      minuterieAttaqueAutoRef.current = null;
      const courant = resolutionAttaqueAutoRef.current;
      if (courant?.possible && courant.duel === choix.duel && duelRef.current === choix.duel
        && courant.combat === choix.combat && choix.duel.combatDeclare === choix.combat
        && courant.verifier()) courant.resoudre();
    }, 450);
    minuterieAttaqueAutoRef.current = { id, duel: choix.duel, combat: choix.combat };
  });
  useEffect(() => () => {
    if (minuterieAttaqueAutoRef.current) window.clearTimeout(minuterieAttaqueAutoRef.current.id);
    minuterieAttaqueAutoRef.current = null;
  }, []);

  if (ecran === 'moba') {
    return <div ref={shellRef} className={`rpg-battle rpg-battle--moba${pleinEcran ? ' is-immersive' : ''}${rpgAnimationsReduites(animReduite) ? ' is-reduced' : ''}`} style={{ '--rpg-anim-scale': String(vitesseAnim) }} data-scene="moba" data-screen-motion={viewport.mobile ? 'stable' : undefined}>
      <RpgMobaBoard onQuitter={() => setEcran('jouer')} onBackRef={retourMobaRef} decksMaison={decksMaison} rendu={RPG_RENDU_MOBA} onPlaySfx={jouerSfx} onArriveesAudio={jouerArriveesMoba} onPreloadVoice={prechargerVoixCarte}
        sonActif={sonActif} onToggleSound={basculerSon} volumeSfx={volumeSfx} volumeVoix={volumeVoix} volumeMusique={volumeMusique}
        onChangeVolumeSfx={changerVolumeSfx} onChangeVolumeVoix={changerVolumeVoix} onChangeVolumeMusique={changerVolumeMusique}
        onHoverHand={afficherApercuSurvol} onLeaveHoverHand={quitterCarteSurvol} onFermerApercuRapide={masquerApercuSurvol}
        />
      {apercuSurvol?.dansMain && <HoverCardPreview carte={apercuSurvol.carteApercu} style={apercuSurvol.style} panelRef={panelRef}
        interactif={Boolean(apercuSurvol.interactif)} onPointerEnter={entrerApercuSurvol} onPointerLeave={sortirApercuSurvol} />}
    </div>;
  }

  if (ecran !== 'partie') {
    // Une partie n'est **reprenable** que tant qu'elle n'a pas de vainqueur :
    // un duel terminé n'a plus rien à reprendre, et son bouton vert n'a rien à
    // faire sous l'étagère des tours — « Retour aux tours » ramène au menu, pas
    // à une table finie. Le duel reste en mémoire pour son bilan et sa
    // cérémonie de palier ; il ne se propose simplement plus.
    const partieReprenable = (Boolean(duel) && !vainqueur) || Boolean(duelSauve);
    return (
      <div ref={shellRef} className={`rpg-battle rpg-battle--menu${pleinEcran ? ' is-immersive' : ''}`} data-scene="menu" onPointerDown={demarrerAppuiLongCarte} onContextMenu={surMenuContextuel}>
        <EffetsSprite />
        {dialogueAvantDuel}
        <RpgChargementEtage demande={preparationEtage} avatarId={avatarDeProfil(profilJoueur)?.id ?? null} nomJoueur={nomProfilJoueur} onPlaySfx={jouerSfx} onPret={terminerPreparationEtage} onAnnuler={annulerPreparationEtage} />
        <GameModeMenu
          bloqueAccueil={!modePvp && (!accueilPret || bienvenueActive)}
          screen={ecran}
          selectedDeckId={deckSelectionneId}
          onSelectDeck={choisirDeck}
          onChangeScreen={setEcran}
          onStartGame={demarrerPartie}
          onStartManaEssai={demarrerEssaiMana}
          onStartTutorial={demarrerTutoriel}
          onStartCardGuide={() => setEcran('guide')}
          onResumeGame={reprendreDuel}
          hasGame={partieReprenable}
          progressionHistoire={progressionHistoire}
          onStartEtage={demarrerEtage}
          tourARouvrirId={tourARouvrirId}
          onLireSceneConquete={enregistrerFragmentConquete}
          onChoisirTourConquete={enregistrerChoixTour}
          onResetConquete={() => {
            // Les cartes déjà acquises ne disparaissent pas en réinitialisant
            // les verrous des tours (la collection locale est sinon dérivée).
            if (!sauverCollectionDistante(collection)) return false;
            libererDuelPourLecture();
            effacerDuelSauve();
            effacerProgression();
            return true;
          }}
          sauvegardeHistoireOk={sauvegardeHistoireOk}
          decksMaison={decksMaison}
          collection={collection}
          exemplaires={exemplaires}
          credits={credits}
          aReclamer={soukAReclamer}
          quetes={quetesSouk}
          onReclamerQuete={reclamerUneQuete}
          onRemplacerQuete={remplacerUneQuete}
          onReclamerCachet={reclamerLeCachet}
          onReclamerSemaine={reclamerLeCachetDeLaSemaine}
          onOuvrirPaquetCoffre={ouvrirPaquetCoffre}
          mobile={viewport.mobile}
          portefeuille={portefeuilleSouk}
          progression={progressionHistoire}
          ouverture={ouvertureSouk}
          statutSyncBourse={statutSyncBourse}
          onReclamerLancement={reclamerLancement}
          onOuvrirBooster={acheterBooster}
          onOuvrirCoffret={acheterCoffret}
          onAcheterCarteDirecte={acheterCarteDirecte}
          onAcheterIllustration={acheterIllustration}
          onBasculerIllustration={basculerIllustration}
          onRafraichirEtal={rafraichirEtal}
          onFermerOuverture={fermerOuverture}
          profil={profilJoueur}
          barreXp={barreXp}
          paquetsDePalierEnAttente={paquetsDePalierEnAttente}
          nomCompte={nomProfilJoueur}
          onRenommerProfil={renommerLeProfil}
          onChoisirEmbleme={choisirUnEmblemeProfil}
          onChoisirAvatar={choisirUnAvatarProfil}
          onChoisirPlateau={choisirUnPlateauProfil}
          onChoisirCadre={choisirUnCadreProfil}
          onChoisirTitre={choisirUnTitreProfil}
          statutSync={statutSync}
          onEnregistrerDeckMaison={enregistrerDeckMaison}
          onSupprimerDeckMaison={supprimerDeckMaison}
          onLeaveHoverCard={quitterCarteSurvol}
          onOpenCardPreview={ouvrirApercuCatalogue}
          onPlaySfx={jouerSfx}
          onJouerVoix={jouerVoixArrivee}
          decor3dActif={decor3dActif}
          onToggleDecor3d={basculerDecor3d}
          animReduite={animReduite}
          onToggleAnimReduite={basculerAnimReduite}
          vitessesAnimation={RPG_VITESSES_ANIMATION}
          vitesseAnimation={vitesseAnim}
          onChoisirVitesseAnimation={choisirVitesseAnim}
          sonActif={sonActif}
          onToggleSound={basculerSon}
          volumeSfx={volumeSfx}
          onChangeVolumeSfx={changerVolumeSfx}
          onToggleSfxMute={basculerVolumeSfx}
          volumeVoix={volumeVoix}
          onChangeVolumeVoix={changerVolumeVoix}
          onToggleVoiceMute={basculerVolumeVoix}
          volumeMusique={volumeMusique}
          onChangeVolumeMusique={changerVolumeMusique}
          onToggleMusicMute={basculerVolumeMusique}
          desktopMode={desktopMode}
          desktopAccount={desktopAccount}
          onSignOut={onSignOut}
          onCreerCompte={invite ? () => invite.ouvrirConnexion('signup') : null}
        />
        {/* Le premier choix se fait à l'accueil, avant toute partie. Les cartes
            et leur deck sont rangés ensemble, puis sélectionnés immédiatement. */}
        {!modePvp && (
          <RpgCoffretBienvenue
            pret={accueilPret}
            onEtatChange={setBienvenueActive}
            onPlaySfx={jouerSfx}
            onOuvrir={(coffret) => {
              const rangement = rangerCoffret(coffret, { synchroniser: false });
              const resultat = enregistrerDeckMaison(coffretEnDeckMaison(coffret));
              rafraichirCollection();
              if (resultat.ok) {
                setDeckSelectionneId(resultat.deck.id);
                sauverDeckChoisi(
                  resultat.deck.id,
                  [resultat.deck],
                  collectionJoueur({ coffret, souk: rangement.portefeuille.cartes }),
                  exemplairesDuPortefeuille(rangement.portefeuille),
                );
              } else {
                // Même si le casier refuse le deck, les cartes restent au compte.
                pousserBourse();
              }
            }}
          />
        )}
        {recompenseTutoriel && (
          <div className="rpg-tutorial-reward-toast" role="status" aria-live="polite" key={recompenseTutoriel.token}>
            <RpgCreditIcon />
            <strong>Leçon terminée</strong>
            <span>+{recompenseTutoriel.gain} crédits</span>
          </div>
        )}
        {/* Le palier tombe où le joueur est : au menu comme sur la table, le
            paquet offert s'ouvre par-dessus l'écran (dossier 20). */}
        <MonteeDeNiveau
          montee={monteeNiveau}
          profil={profilJoueur}
          cardArt={cardArt}
          onFermer={fermerMonteeNiveau}
          onPlaySfx={jouerSfx}
        />
        {/* L'aperçu au survol devient interactif après 450 ms : s'il recouvre
            la fenêtre d'effet ouverte au-dessus de la carte, il prend les clics
            des deux boutons. La créature dont le menu est ouvert n'a donc pas
            d'aperçu — le menu passe avant la fiche. */}
        {apercuSurvol && (!menuEffetEntiteId || apercuSurvol.entiteId !== menuEffetEntiteId) && (
          <HoverCardPreview
            carte={cardById(apercuSurvol.carteId)}
            furieDeclenchee={Boolean(apercuSurvol.furie)}
            statsFurie={apercuSurvol.furie} entite={apercuSurvol.entite}
            effetsEpuises={apercuSurvol.effetsEpuises ?? []}
            style={apercuSurvol.style}
            panelRef={panelRef}
            interactif={Boolean(apercuSurvol.interactif)}
            onPointerEnter={entrerApercuSurvol}
            onPointerLeave={sortirApercuSurvol}
          />
        )}
        {apercuAppui && <ApercuCarteAppuiLong carte={cardById(apercuAppui)} furieDeclenchee={Boolean(apercuAppuiFurie)} statsFurie={apercuAppuiFurie} entite={apercuAppuiEntite} effetsEpuises={apercuAppuiEffetsEpuises} onFermer={fermerApercuAppui} />}
        {apercuCatalogue && (
          <ApercuCarteCatalogue
            carte={cardById(apercuCatalogue)}
            armes={cartesDesIds(apercuCatalogueArmes)}
            prisonniere={apercuCataloguePrisonniere ? cardById(apercuCataloguePrisonniere) : null}
            furieDeclenchee={Boolean(apercuCatalogueFurie)}
            statsFurie={apercuCatalogueFurie} entite={apercuCatalogueEntite}
            effetsEpuises={apercuCatalogueEffetsEpuises}
            surface={apercuCatalogueSurface}
            niveau={niveauDuJoueur}
            portefeuille={portefeuilleSouk}
            credits={credits}
            possede={possedeCarte(collection, apercuCatalogue)}
            onAcheterIllustration={acheterIllustration}
            onBasculerIllustration={basculerIllustration}
            onAcheterCarte={ecran === 'catalogue' ? acheterCarteCatalogue : null}
            onPlaySfx={jouerSfx}
            clicDroit={apercuCatalogueClicDroit}
            onFermer={fermerApercuCatalogue}
          />
        )}
      </div>
    );
  }
  if (!duel) {
    if (!modePvp) return null;
    return (
      <div ref={shellRef} className="rpg-battle rpg-battle--duel rpg-battle--pvp-loading" onContextMenu={neutraliserMenuContextuel}>
        <div className="rpg-pvp-loading-panel" role="status" aria-live="polite">
          <span className="rpg-pvp-loading-eyebrow">LE SABLIER · DUEL EN LIGNE</span>
          <strong>Préparation de la table…</strong>
        </div>
      </div>
    );
  }
  const soinJoueur = soinsVisibles.joueur ?? null;
  const soinSorcier = soinsVisibles.sorcier ?? null;
  // L'éclat de soin d'une créature posée. Une pile d'homonymes repliée ne
  // montre que sa carte de tête : elle porte alors le plus grand soin de la
  // pile, pour qu'aucun soin ne passe inaperçu derrière elle.
  const soinDeCarte = (entite, pile, deployee) => soinsVisibles[entite.id]
    ?? (deployee ? null : pile.entites
      .map((membre) => soinsVisibles[membre.id])
      .filter(Boolean)
      .reduce((meilleur, soin) => (!meilleur || soin.montant > meilleur.montant ? soin : meilleur), null));
  const missDeCarte = (entite, pile, deployee) => missVisibles[entite.id]
    ?? (deployee ? null : pile.entites
      .map((membre) => missVisibles[membre.id])
      .find(Boolean) ?? null);
  // Une pile repliée porte aussi la cinématique de son exemplaire caché.
  const critiqueDeCarte = (entite, pile, deployee) => deployee
    ? critiquesVisibles[entite.id] ?? null
    : pile.entites.map((membre) => critiquesVisibles[membre.id]).filter(Boolean)
      .reduce((recent, effet) => !recent || effet.token > recent.token ? effet : recent, null);
  // Même relève pour le choc d'un bouclier : la tête d'une pile repliée
  // porte l'impact de l'exemplaire caché qui vient d'encaisser.
  const bouclierDeCarte = (entite, pile, deployee) => boucliersVisibles[entite.id]
    ?? (deployee ? null : pile.entites
      .map((membre) => boucliersVisibles[membre.id])
      .find(Boolean) ?? null);
  const ficheEtage = histoireEtageId ? etageJouableParId(histoireEtageId) : null;
  const etageHistoire = ficheEtage?.etage ?? null;
  const tourHistoire = ficheEtage?.tour ?? null;
  const etageSuivant = ficheEtage ? prochainEtageJouable(histoireEtageId) : null;
  const tourEtageId = ficheEtage?.tour?.id ?? null;
  const regleSemaine = ficheEtage?.tour?.regle ?? null;
  const tourDuJoueur = duel.tour === 'joueur' && !vainqueur;
  // Fin de tour : le camp qui a fini ne joue plus ; l'AUTRE a la main pour un sort de réponse.
  const finTourJoueur = Boolean(duel.finDeTour?.cote === 'joueur' && !vainqueur);
  const fenetreFinTour = Boolean(duel.finDeTour?.cote === 'sorcier' && !duel.effetCreatureEnAttente && !vainqueur);
  // Un duel en ligne ouvert avant l'étal sans mulligan attend encore l'arbitre.
  const mulliganAttenteAdverse = Boolean(
    modePvp && !vainqueur && (!duel.mulliganFait?.joueur || !duel.mulliganFait?.sorcier),
  );
  const attenteBlocageAdverse = Boolean(
    modePvp && !vainqueur && duel.phase === 'blocage' && duel.combatDeclare?.cote === 'joueur',
  );
  // Le contresort de Boualem gèle la table le temps de son choix : c'est le
  // seul geste attendu, comme pour une destruction ciblée.
  const monTour = tourDuJoueur && !finTourJoueur && !mulliganAttenteAdverse && !attenteBlocageAdverse
    && !duel.boualemEnAttente && !duel.effetCreatureEnAttente;
  const sorcierReflechit = Boolean(!vainqueur && !tutorielActif && duel.tour === 'sorcier'
    && !duel.annonce && !duel.effetCreatureEnAttente && !combatEntrant && !duel.finDeTour && !duel.magieGratuite
    && !duel.arriveeEnAttente && !duel.destructionsEnAttente?.length
    && !duel.boualemEnAttente
    && !duel.defausseEnAttente);
  // Les anciens états peuvent encore porter un choix de mana, désormais ignoré.
  const choixManaEssaiOuvert = false;
  const etapeTutoriel = etapesTutoriel.find((step) => step.id === etapeTutorielId) ?? null;
  const indexEtapeTutoriel = etapeTutoriel ? etapesTutoriel.findIndex((step) => step.id === etapeTutoriel.id) : -1;
  /** Vrai si l'étape courante encadre cette zone du plateau. Évite de figer
   *  une liste d'identifiants d'étapes dans le rendu. */
  const cibleTutoriel = (nom) => Boolean(tutorielActif
    && etapeTutoriel?.target?.includes(`data-tutorial-target="${nom}"`));
  const deckPvpJoueur = modePvp
    ? ([...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_ARCHETYPES].find((deck) => deck.id === pvp?.decks?.joueur?.id)
      // Une reconnexion à une table déjà lancée n'a pas nécessairement de
      // deck local ni de couleurs publiques : le plateau reste jouable sans
      // attendre l'accueil ou inventer un deck dans la collection du joueur.
      ?? {
        id: 'pvp-joueur',
        name: pvp?.decks?.joueur?.name ?? 'Votre deck',
        elements: duel.joueur.couleurs ?? [],
        cardIds: [],
      })
    : null;
  const deckPvpAdverse = modePvp
    ? ([...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_ARCHETYPES].find((deck) => deck.id === pvp?.decks?.sorcier?.id)
      ?? (duel.sorcier.couleurs?.length ? {
        id: 'pvp-sorcier',
        name: pvp?.decks?.sorcier?.name ?? 'Deck adverse',
        elements: duel.sorcier.couleurs,
        cardIds: [],
      } : null))
    : null;
  const deckJoueurAffiche = deckPvpJoueur
    ?? (duel.modeMana === RPG_MODE_MANA_ESSAI ? deckManaEssaiParId(duel.essaiDeckId) : null)
    ?? (tutorielActif ? RPG_DECKS_ARCHETYPES.find((deck) => deck.id === tutorielCourant?.deckId) : null)
    ?? decksTous.find((deck) => deck.id === (deckDuelId ?? deckSelectionneId) && deckSeJoue(deck, collection, exemplaires))
    ?? deckParDefaut(decksMaison, collection, exemplaires);
  const deckAdverseAffiche = deckPvpAdverse
    ?? (duel.modeMana === RPG_MODE_MANA_ESSAI ? deckManaEssaiParId(deckAdverseId) : null)
    ?? (tutorielActif ? RPG_DECKS_ARCHETYPES.find((deck) => deck.id === tutorielCourant?.opponentDeckId) : null)
    ?? RPG_DECKS_ARCHETYPES.find((deck) => deck.id === deckAdverseId) ?? deckAdverseParDefaut();
  const nomJoueurAffiche = modePvp
    ? (duel.noms?.joueur ?? (pvp?.siege === 'sorcier' ? pvp?.noms?.sorcier : pvp?.noms?.joueur) ?? nomProfilJoueur)
    : nomProfilJoueur;
  const nomSorcierAdverse = modePvp
    ? (duel.noms?.sorcier ?? (pvp?.siege === 'sorcier' ? pvp?.noms?.joueur : pvp?.noms?.sorcier) ?? 'Adversaire')
    : etageHistoire?.nom ?? (tutorielActif
      ? tutorielCourant?.opponentName ?? 'Sorcier d’entraînement'
      : duel.modeMana === RPG_MODE_MANA_ESSAI ? 'Sorcier adverse' : 'Ifrit al-Ahmar');
  const nbMainAdverse = duel.sorcier.mainCount ?? duel.sorcier.main.length;
  const nbDeckAdverse = duel.sorcier.deckCount ?? duel.sorcier.deck.length;
  const nbDeckJoueur = duel.joueur.deckCount ?? duel.joueur.deck.length;
  // Fenêtre de réponse : pendant une attaque, ou quand le sorcier vient d'annoncer une carte.
  // Une créature, une arme ou un Site adverse arrive directement : son annonce
  // ne demande jamais de répondre ou de laisser passer. Un sort, oui.
  const annonceVisible = Boolean(duel.annonce && !vainqueur && !sacrificeFx);
  const annonceSansReponse = Boolean(!modePvp && duel.annonce && cardById(duel.annonce.carteId)?.kind !== 'magie');
  const fenetreSort = annonceVisible && !annonceSansReponse;
  const fenetreEffetCreature = Boolean(duel.effetCreatureEnAttente?.cote === 'sorcier' && !vainqueur && !sacrificeFx);
  const repondreAnnonceDesactive = Boolean(tutorielActif && etapeTutoriel?.on === 'annonce-passee');
  const reponsesSurPlateau = !repondreAnnonceDesactive && (fenetreSort || fenetreEffetCreature || duel.combatDeclare?.cote === 'sorcier')
    ? rpgEffetsReponseDisponibles(duel, 'joueur') : [];
  // « Répondre » ferme l’aperçu sans résoudre l’annonce ni désarmer le contre.
  const apercuAnnonceOuvert = Boolean(fenetreSort && !carteEnVol
    && (apercuAnnonceDemande?.annonce === duel.annonce ? apercuAnnonceDemande.ouvert : tutorielActif));
  // La preview rapide de la main reste légère : seul un autre aperçu visible
  // (fiche, annonce ou éventuel survol hors main) floute le plateau.
  const apercuSurvolVisible = Boolean(apercuSurvol && (!menuEffetEntiteId || apercuSurvol.entiteId !== menuEffetEntiteId)
    && !reserveAscensionOuverte && !apercuAnnonceOuvert);
  const apercuCarte = (apercuAppui || apercuCatalogue) ? 'fiche'
    : apercuAnnonceOuvert ? 'annonce' : apercuSurvolVisible && !apercuSurvol?.dansMain ? 'survol' : null;
  const passerAnnonceDesactive = Boolean(tutorielActif && etapeTutoriel && etapeTutoriel.on !== 'annonce-passee');
  // Ne pas prendre le focus à un autre volet déjà ouvert au-dessus du duel.
  const focusAnnoncePossible = !apercuAppui && !apercuCatalogue && !cimetiereOuvert
    && !reserveAscensionOuverte && !navMenuOuvert && !navParametresOuvert && !messagerieVoletOuvert && !monteeNiveau;
  const carteAnnoncee = annonceVisible ? cardById(duel.annonce.carteId) : null;
  const sorcierArtId = etageHistoire
    ? 'ifrit-al-ahmar'
    : (
      deckAdverseAffiche.boxArt
      ?? deckAdverseAffiche.cardIds.find((id) => cardById(id)?.kind !== 'terrain')
      ?? 'ifrit-des-ergs'
    );
  const personnageSorcier = personnageEtage(etageHistoire?.source ?? histoireEtageId);
  // Sans portrait validé, l’expédition reprend la maquette 3D de sa tour.
  const portraitTourSorcier = tourHistoire?.miniature?.startsWith('sablier-conquete/tours/')
    ? `${import.meta.env.BASE_URL}${tourHistoire.miniature}?v=monde-sauvage-miniatures-2`
    : null;
  const portraitSorcierAdverse = (personnageSorcier && portraitHistoire(personnageSorcier, import.meta.env.BASE_URL, cardArt))
    || (etageHistoire ? (etageHistoire.avatar ? cardArt(etageHistoire.avatar) : portraitTourSorcier ?? cardArt('ifrit-al-ahmar'))
      : (deckBoxArtUrl(deckAdverseAffiche) || cardArt(sorcierArtId)));
  // Le plateau et ses éclats partagent un carré recadré sur le visage.
  // Les cartes, fiches et portraits narratifs gardent la peinture originale.
  const avatarPlateauAdverse = avatarDuel(personnageSorcier, import.meta.env.BASE_URL)
    ?? portraitSorcierAdverse;
  const avatarPlateauJoueur = avatarDuel(avatarDeProfil(profilJoueur)?.id, import.meta.env.BASE_URL)
    ?? avatarDuel('salem', import.meta.env.BASE_URL);
  // La dernière phrase de chaque camp, dite avant l'éclatement de son avatar.
  // Mêmes identifiants que les portraits : le personnage du récit, ou
  // l'Ifrit de service ; côté joueur, son avatar de profil, sinon Salem.
  const repliqueAdverse = repliqueDefaite(personnageSorcier ?? 'ifrit-ergs');
  const repliqueJoueur = repliqueDefaite(avatarDeProfil(profilJoueur)?.id ?? 'salem');
  const cibleAnnoncee = carteAnnoncee?.kind === 'magie'
    ? describeAnnouncedMagicTarget(carteAnnoncee, duel.annonce.cibleId, duel, sorcierArtId, portraitSorcierAdverse)
    : carteAnnoncee?.kind === 'arme'
      ? (() => {
        // L'annonce d'une arme désigne son futur porteur, dans le camp du sorcier.
        const porteur = duel.sorcier.creatures.find((entite) => entite.id === duel.annonce.cibleId);
        return porteur ? { nom: porteur.name, illustrationId: porteur.carteId } : { nom: 'Une créature du sorcier' };
      })()
      : carteAnnoncee?.arrivee && duel.annonce.cibleId
        ? (() => {
          const cible = [...duel.joueur.creatures, ...duel.sorcier.creatures]
            .find((entite) => entite.id === duel.annonce.cibleId);
          return cible ? { nom: cible.name, illustrationId: cible.carteId } : null;
        })()
        : null;
  /* La lueur rouge de « visée » s'allume dès l'annonce : pendant la fenêtre de
     réponse, les créatures que la carte du sorcier désigne brillent déjà —
     c'est le moment décisif, celui où voir la cible dit s'il faut contrer.
     Les effets de zone allument toutes les créatures du camp frappé, l'arme
     son futur porteur, et l'identifiant réservé « sorcier » (l'adversaire du
     lanceur) votre propre plaque. Même langue que le bandeau d'annonce : ce
     que `cibleAnnoncee` nomme, la table le montre. */
  const idsVisesParAnnonce = new Set();
  let annonceViseVotrePlate = false;
  if (carteAnnoncee) {
    const { cibleId, cibleAllieeId } = duel.annonce;
    const effetAnnonce = carteAnnoncee.effet ?? {};
    const arriveeAnnonce = carteAnnoncee.arrivee ?? {};
    // L'identifiant réservé « sorcier » désigne l'adversaire du lanceur : vous.
    // Même lecture que le bandeau (`describeAnnouncedMagicTarget`) — la plaque
    // s'allume et aucune créature ne s'allume avec elle. Une arrivée qui
    // frapperait le sorcier adverse ne porterait aucun `cibleId` : le moteur
    // déduirait la cible, l'annonce la montrerait quand même.
    annonceViseVotrePlate = cibleId === 'sorcier'
      || Boolean(carteAnnoncee.kind === 'magie'
        && (effetAnnonce.cible === 'sorcier'
          || (carteAnnoncee.cibles?.includes('sorcier') && !cibleId)))
      || Boolean(arriveeAnnonce.cible === 'sorcier' && (!cibleId || cibleId === 'sorcier'));
    if (!annonceViseVotrePlate && cibleId) idsVisesParAnnonce.add(cibleId);
    if (cibleAllieeId) idsVisesParAnnonce.add(cibleAllieeId);
    if (effetAnnonce.cible === 'toutes-creatures' || arriveeAnnonce.cible === 'toutes-creatures') {
      duel.joueur.creatures.forEach((entite) => idsVisesParAnnonce.add(entite.id));
      if (effetAnnonce.inclutAllies || arriveeAnnonce.inclutAllies) {
        duel.sorcier.creatures.forEach((entite) => idsVisesParAnnonce.add(entite.id));
      }
    }
    if (carteAnnoncee.kind === 'magie' && effetAnnonce.type === 'buff') {
      duel.sorcier.creatures.forEach((entite) => idsVisesParAnnonce.add(entite.id));
    }
  }
  /* La destruction ciblée (le Ghul des cendres) : le mort attend que son
     contrôleur désigne la créature adverse à frapper. Côté joueur, les cibles
     légales s'allument comme celles d'un sort annoncé et un bandeau guide le
     clic ; côté sorcier, le moteur choisit seul et rien ne s'affiche. */
  const attenteDestruction = duel.destructionsEnAttente?.[0]?.cote === 'joueur'
    ? duel.destructionsEnAttente[0]
    : null;
  /* Le contresort de Boualem : l'effet adverse a été contrôlé, et c'est CELUI
     QUI JOUE BOUALEM qui désigne la nouvelle cible — ses propres créatures.
     Le lanceur du sort n'a jamais ce choix. */
  const attenteBoualem = duel.boualemEnAttente?.cote === 'joueur'
    ? duel.boualemEnAttente
    : null;
  // La victime du contresort peut être n'importe quelle créature légale :
  // celles du camp de Boualem COMME celles du lanceur du sort.
  const idsCiblesBoualem = new Set(attenteBoualem ? rpgCiblesContresortBoualem(duel) : []);
  const attenteBoualemVisible = Boolean(attenteBoualem && idsCiblesBoualem.size > 0);
  /* Les cibles légales d'un effet activé en cours de désignation. La liste
     vient du moteur (`rpgCiblesActivationLegales`) : le surlignage, le refus
     du moteur et le choix de l'IA lisent la même règle — protection contre la
     couleur de l'effet, seuil de coût, site indestructible, arme à briser.
     `null` quand l'effet ne désigne personne (le camp, un sorcier, la main). */
  const sourceActivationEntite = duel.joueur.creatures.find(e => e.id === activationEnCours);
  const sourceActivationCarte = activationEnCours
    ? rpgCarteEvolution(cardById(sourceActivationEntite?.carteId), sourceActivationEntite) : null;
  const activationFaille = sourceActivationCarte?.activation?.effet?.type === 'teleportation-frappe';
  const activationDuel = sourceActivationCarte?.activation?.effet?.type === 'combat'
    && sourceActivationCarte.activation.effet.sourceCible === 'creature-amie';
  const idsCiblesActivation = activationEnCours
    ? new Set(activationDuel && !championActivationId
      ? rpgChampionsActivationLegales(duel, 'joueur', activationEnCours)
      : rpgCiblesActivationLegales(duel, 'joueur', activationEnCours, { plusieursCibles: Boolean(championActivationId && sourceActivationCarte?.activation?.effet?.choixDegats) }) ?? [])
    : null;
  const carteAttenteDestruction = attenteDestruction ? cardById(attenteDestruction.carteId) : null;
  const idsCiblesDestruction = new Set(attenteDestruction
    ? rpgCiblesDestructionLegales(duel, attenteDestruction).map((entite) => entite.id)
    : []);
  // Sans cible légale, l'effet se dissipe (l'effet ci-dessus s'en charge) : le
  // bandeau ne s'accroche pas à un choix impossible.
  const attenteDestructionVisible = attenteDestruction && idsCiblesDestruction.size > 0;
  const reponseActive = Boolean((combatEntrant && duel.fenetreReponse && !vainqueur)
    || fenetreSort || fenetreFinTour || fenetreEffetCreature);
  const reponseApresBlocage = Boolean(reponseActive && combatEntrant?.coteAttaquant === 'joueur');
  const defausseOuverte = Boolean(duel.defausseEnAttente?.cote === 'joueur' && duel.defausseEnAttente.restant > 0);
  const indicateurTour = vainqueur
    ? 'DUEL TERMINÉ'
    : retourDeckEnCours
      ? 'INVOCATION · SACRIFICE'
    : sacrificeEnCours
      ? 'À VOUS · SACRIFICE'
    : sacrificeFx
      ? 'SACRIFICE…'
    : choixManaEssaiOuvert
      ? 'CHOISISSEZ UN MANA'
    : defausseOuverte
      ? 'À VOUS · DÉFAUSSE'
    : fenetreSort
      ? apercuAnnonceOuvert ? 'SORT ANNONCÉ' : 'À VOUS · RÉPONSE'
    : finTourJoueur
      ? 'FIN DE TOUR'
    : fenetreFinTour
      ? 'FIN DE TOUR · RÉPONSE'
    : mulliganAttenteAdverse
      ? `ATTENTE · ${nomSorcierAdverse.toUpperCase()}`
    : attenteBlocageAdverse
      ? `${nomSorcierAdverse.toUpperCase()} RÉPOND…`
    : reponseActive
      ? reponseApresBlocage ? 'À VOUS · RÉPONSE' : 'À VOUS · DÉFENSE'
      : phase ? 'À VOUS · ATTAQUE' : monTour ? 'À VOTRE TOUR' : modePvp ? `TOUR · ${nomSorcierAdverse.toUpperCase()}` : 'TOUR DU SORCIER';
  const classeIndicateurTour = vainqueur ? 'is-finished' : reponseActive ? 'is-response' : phase ? 'is-player is-attacking' : monTour ? 'is-player' : 'is-opponent';
  // La phase allumée dans le rail : l'écran du joueur (sélection d'attaquants,
  // blocage en cours) prime, sinon on lit la phase enregistrée par le moteur.
  const phaseDuelActive = vainqueur
    ? 'fin'
    : finTourJoueur || fenetreFinTour
      ? 'fin'
      : combatEntrant
        ? 'blocage'
        : phase
          ? 'attaque'
          : debutVisible
            ? 'debut'
            : duel.phase ?? 'principale';
  const prets = duel.joueur.creatures.filter((e) => rpgPeutAttaquer(e));
  // Inclure les attaques vers les Défenseurs, pas seulement les frappes directes.
  const vagueAttaqueTous = combatCollectif ? [] : rpgPlanAttaqueTousClassique(duel, 'joueur');
  const attaqueTousDisponible = combatCollectif
    ? prets.length > 0
    : rpgAttaqueTousDisponible(duel, 'joueur');
  const calculerPuissanceAssaut = (entites) => {
    if (!entites.length) return 0;
    const bonusBanniere = entites.reduce((somme, entite) => somme + Math.max(0, Number(cardById(entite.carteId)?.banniere) || 0), 0);
    return entites.reduce((somme, entite) => {
      const carte = cardById(entite.carteId);
      const estSamourai = bonusBanniere > 0 && cardResonanceGroup(carte) === 'samourai';
      return somme + Math.max(0, (Number(entite.atk) || 0) + (estSamourai ? bonusBanniere : 0));
    }, 0);
  };
  const entitesAttaquantes = duel.joueur.creatures.filter((e) => attaquants.includes(e.id));
  const puissancePrets = calculerPuissanceAssaut(prets);
  const puissanceAttaquants = calculerPuissanceAssaut(entitesAttaquantes);
  // Une Attaque ciblée contre une créature ne frappe pas le sorcier. La
  // puissance restante est un plafond avant blocages et réactions adverses.
  const directs = entitesAttaquantes.filter((e) => !(e.coupRapide && duel.sorcier.creatures.length));
  const bonusBanniereAssaut = entitesAttaquantes.reduce((n, e) => n + Math.max(0, Number(cardById(e.carteId)?.banniere) || 0), 0);
  const puissanceDirecte = directs.reduce((n, e) => n + Math.max(0, (Number(e.atk) || 0)
    + (cardResonanceGroup(cardById(e.carteId)) === 'samourai' ? bonusBanniereAssaut : 0)), 0);
  const vieTotaleSorcier = Math.max(0, (duel.sorcier.pv ?? 0) + (duel.sorcier.bouclier ?? 0));
  const menaceLetaleActive = Boolean(monTour && phase && !combatEntrant && !duel.brouillardCombat && puissanceDirecte > 0 && puissanceDirecte >= vieTotaleSorcier);
  const carteCiblee = cibleEnCours ? cardById(cibleEnCours) : null;
  // L'Abordage (set Lettres de Marque) : la créature (ou le porteur du
  // Grappin) vient d'accoster et attend sa prize — la table ne doit allumer
  // que les créatures adverses prisables (vraie carte, pas une figure, pas
  // une tenace, pas protégée, coût ≤ seuil). Le capteur est déjà posé : c'est
  // la table qui désigne, pas la main.
  const attenteAbordage = !duel.arriveeEnAttente?.interceptionAttaque && Number.isFinite(duel.arriveeEnAttente?.abordage)
    && duel.arriveeEnAttente?.cote === 'joueur'
    && duel.arriveeEnAttente?.carteId === cibleEnCours;
  const cibleAbordageLegale = (entite) => {
    const seuil = duel.arriveeEnAttente?.abordage;
    const carteSource = cibleEnCours ? cardById(cibleEnCours) : null;
    if (!carteSource || !Number.isFinite(seuil)) return false;
    const carteVisee = cardById(entite?.carteId);
    return rpgCibleArriveeAPortee(duel, 'joueur', entite)
      && carteVisee?.kind !== 'hero'
      && !carteVisee?.insaisissable
      && !entite?.tenaciteDisponible
      && !rpgEstProtegee(entite, cardColors(carteSource))
      && (carteVisee?.cost ?? 0) <= seuil;
  };
  // L'arrivée qui peut frapper **le sorcier adverse** (le Maître du marteau) :
  // la créature est déjà posée, l'attente est ouverte — le visage adverse
  // s'allume comme une cible et le clic la referme.
  const arriveeViseSorcierEnAttente = Boolean(cibleEnCours
    && duel.arriveeEnAttente?.cote === 'joueur'
    && duel.arriveeEnAttente?.carteId === cibleEnCours
    && arriveeViseSorcier(carteCiblee));
  const attenteSiteBimini = duel.siteEnAttente?.cote === 'joueur'
    && duel.siteEnAttente?.recompense === 'bimini';
  // Le Lien d'une carte POSÉE sur la table : une arme attachée dont l'ancre
  // mythique tient sa rangée. Sert à allumer la carte d'une lueur dorée.
  const lienActifSurTable = (entite, camp) => {
    const arme = entite?.arme ? cardById(entite.arme.carteId) : null;
    if (!arme?.lien) return false;
    return lienSatisfait(arme, duel[camp]?.creatures ?? []);
  };

  const modeCible = duel.arriveeEnAttente?.interceptionAttaque && duel.arriveeEnAttente?.carteId === cibleEnCours ? 'ennemi' : porteeCibleEnCours({
    carte: carteCiblee,
    attenteAbordage,
    attenteSiteBimini,
    cibleAllieeMagie,
    lienActif: Boolean(carteCiblee) && lienSatisfait(carteCiblee, duel.joueur.creatures),
  });
  const ciblesCoupRapideLegales = (attaquant, cote = 'joueur') => {
    const carte = cardById(attaquant?.carteId);
    if (!attaquant?.coupRapide) return [];
    const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
    return choixAttaque(attaquant, duel[adv].creatures.filter((entite) => peutViserEnCombat(attaquant, entite) && !rpgEstProtegee(entite, cardColors(carte)))).cibles;
  };
  // Chaque attaquant ciblé doit désigner une créature adverse légale.
  const prochainCoupRapideSansCible = (ids, selections = ciblesAttaque) => ids.find((id) => {
    const attaquant = duel.joueur.creatures.find((entite) => entite.id === id);
    const ciblesLegales = ciblesCoupRapideLegales(attaquant, 'joueur');
    return ciblesLegales.length > 0 && !ciblesLegales.some((cible) => cible.id === selections?.[id]);
  }) ?? null;
  const cibleAttaqueEnCours = phase ? (combatCollectif ? prochainCoupRapideSansCible(attaquants) : (attaquants[0] && !ciblesAttaque[attaquants[0]] ? attaquants[0] : null)) : null;
  const choixIndividuel = !combatCollectif && phase && attaquants[0] ? rpgCiblesIndividuellesClassique(duel, 'joueur', attaquants[0]) : { cibles: [], directe: false };
  // L'issue de chaque cible légale, relue seulement quand la table a bougé.
  const issuesAttaque = (() => {
    if (combatCollectif || !phase || !attaquants[0] || combatEntrant) return new Map();
    const cle = `${attaquants[0]}:${duel.numeroTour}:${duel.log.length}:${duel.joueur.creatures.length}:${duel.sorcier.creatures.length}`;
    const memoire = issuesAttaqueRef.current;
    if (memoire.cle !== cle || memoire.duel !== duel) issuesAttaqueRef.current = { cle, duel, issues: prevoirAttaques(duel, 'joueur', attaquants[0]) };
    return issuesAttaqueRef.current.issues;
  })();
  // Viser une cible montre les deux créatures comme après le combat.
  const issueVisee = issuesAttaque.get(cibleVisee);
  const apresCombatDe = (id) => {
    const etat = issueVisee && (id === cibleVisee ? issueVisee.cible : id === attaquants[0] ? issueVisee.attaquant : null);
    return etat ? { ...etat, incertain: issueVisee.incertain } : null;
  };
  const viserAuSurvol = (event) => {
    if (event.type === 'pointerover' ? event.pointerType !== 'mouse' || event.buttons : !event.target.matches(':focus-visible')) return;
    const id = event.target.closest('.rpg-card[data-entity-id]')?.dataset.entityId ?? null;
    setCibleVisee(issuesAttaque.has(id) ? id : null);
  };
  const attractions = attractionsDefenseur(duel);
  const prioriteDefenseur = cibleAttaqueEnCours && !cibleEnCours && !activationEnCours && !cibleArmeEnCours
    && !attenteBoualem && !attenteDestruction && !attenteSiteBimini
    ? (combatCollectif
      ? (() => {
        // Un clic peut aussi modifier la cible d'un autre attaquant ciblé.
        // Avec plusieurs attaquants ne pas qualifier de protégée une cible
        // qui reste légale pour l'un d'eux.
        if (attaquants.filter((id) => duel.joueur.creatures.find((e) => e.id === id)?.coupRapide).length !== 1) return null;
        const attaquant = duel.joueur.creatures.find((e) => e.id === cibleAttaqueEnCours);
        const couleurs = cardColors(cardById(attaquant?.carteId));
        return prioriteDefenseurCollective(attaquant, duel.sorcier.creatures.filter((e) => peutViserEnCombat(attaquant, e) && !rpgEstProtegee(e, couleurs)));
      })()
      : prioriteDefenseurVisuelle(duel, 'joueur', cibleAttaqueEnCours)) : null;
  // Survol façon Fire Emblem : `survolEntiteId` dit quelle créature est
  // sous le curseur (ou sous le doigt). Quand c'est une des nôtres, on lit son
  // attaque réelle — `rpgCiblesIndividuellesClassique`, la même règle que le
  // clic — et on allume d'un anneau doré les proies qu'elle atteindrait. Aucune
  // cible ne devient cliquable : c'est une lecture, pas une promesse. Une
  // créature adverse ne s'annonce pas — ce qu'elle peut frapper ne nous
  // regarde pas — et pendant la phase d'attaque la sélection parle déjà en
  // cyan : l'or se tait alors pour ne pas doubler le signal.
  const porteeSurvol = (() => {
    const entiteId = survolEntiteId;
    if (!entiteId || modePvp || phase || !lignesActives(duel)) return null;
    const attaquant = duel.joueur?.creatures?.find((entite) => entite.id === entiteId);
    if (!attaquant) return null;
    const { cibles, directe } = rpgCiblesIndividuellesClassique(duel, 'joueur', entiteId);
    if (!directe && !cibles?.length) return null;
    return { cibles: new Set(cibles ?? []), directe: Boolean(directe) };
  })();

  const inviteAttaqueIndividuelle = (() => {
    if (!attaquants.length) return 'Choisissez une créature attaquante';
    if (prioriteDefenseur) return textePrioriteDefenseur(prioriteDefenseur);
    const nom = duel.joueur.creatures.find((e) => e.id === attaquants[0])?.name ?? 'Cette créature';
    const peutFrapper = choixIndividuel.directe || choixIndividuel.cibles.length > 0;
    if (peutFrapper) return 'Choisissez une créature adverse ou le sorcier';
    return `${nom} n’a aucune cible à portée ce tour`;
  })();
  const attaqueCibleeSansCibleLegale = combatCollectif && phase && duel.sorcier.creatures.length > 0
    && attaquants.some((id) => {
      const attaquant = duel.joueur.creatures.find((entite) => entite.id === id);
      return attaquant?.coupRapide && duel.sorcier.creatures.some(e => peutViserEnCombat(attaquant, e)) && !ciblesCoupRapideLegales(attaquant).length;
    });
  // Une seule phase d'attaque par tour : le moteur note le camp qui a déjà joué
  // la sienne (`duel.attaqueJouee`) et refuse la déclaration suivante. Une
  // attaque déjà déclarée, en attente de blocage, la consomme aussi.
  const attaqueJouee = combatCollectif && (duel.attaqueJouee === 'joueur' || combatEntrant?.coteAttaquant === 'joueur');
  const apercuBlocages = rpgApercuBlocages(duel, combatEntrant);
  const repartitionValide = !combatEntrant || combatEntrant.attaquants.every((id) => {
    const coteAttaquant = combatEntrant.coteAttaquant === 'joueur' ? 'joueur' : 'sorcier';
    const attaquant = duel[coteAttaquant].creatures.find((entite) => entite.id === id);
    const idsBloqueurs = combatEntrant.blocages[id] ?? [];
    if (!attaquant || idsBloqueurs.length <= 1) return true;
    const somme = Object.values(combatEntrant.repartitions[id] ?? {})
      .reduce((total, amount) => total + Number(amount || 0), 0);
    return somme === attaquant.atk;
  });
  const blocageForceValide = !combatEntrant || rpgBlocageForceValide(
    duel,
    combatEntrant.coteAttaquant === 'joueur' ? 'joueur' : 'sorcier',
    combatEntrant.attaquants,
    combatEntrant.blocages,
    combatEntrant.ciblesAttaque ?? {},
  );



  const programmerNettoyageVisuel = (callback, duree) => {
    const timer = window.setTimeout(() => {
      animationsVisuellesTimersRef.current = animationsVisuellesTimersRef.current.filter((id) => id !== timer);
      callback();
    }, duree);
    animationsVisuellesTimersRef.current.push(timer);
  };

  const animerEntites = (ids, type, duree = 720, statsUpIds = [], blessuresIds = [], detailsParEntite = {}) => {
    const entites = [...new Set((ids ?? []).filter(Boolean))];
    if (!entites.length) return;
    const statsAugmentees = new Set(statsUpIds);
    const blessures = new Set(blessuresIds);
    const token = ++sequenceAnimationRef.current;
    // Le bond reprend le vecteur relevé avec la ligne de charge. Il reste
    // valable deux secondes (une même attaque peut relancer son bond), puis
    // un bond plus tardif repart droit devant.
    const bonds = {};
    if (type === 'attack') {
      const maintenant = Date.now();
      for (const id of entites) {
        const vecteur = vecteursBondRef.current[id];
        if (vecteur && vecteur.expireA > maintenant) bonds[id] = { bondX: vecteur.bondX, bondY: vecteur.bondY };
        else delete vecteursBondRef.current[id];
      }
    }
    setAnimationsEntites((current) => ({
      ...current,
      ...Object.fromEntries(entites.map((id) => [id, {
        ...bonds[id],
        ...detailsParEntite[id],
        type,
        token,
        statsUp: statsAugmentees.has(id),
        impactVerifie: type === 'combat-impact' || blessures.has(id),
      }])),
    }));
    programmerNettoyageVisuel(() => {
      setAnimationsEntites((current) => {
        const next = { ...current };
        entites.forEach((id) => { if (next[id]?.token === token) delete next[id]; });
        return next;
      });
    }, duree);
  };

  const declencherLamesContreAttaque = (rect) => {
    if (!rect?.width || !rect?.height) return;
    const token = ++sequenceSlashContreAttaqueRef.current;
    const effet = {
      id: token,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
    };
    setSlashesContreAttaque((current) => [...current, effet]);
    programmerNettoyageVisuel(() => {
      setSlashesContreAttaque((current) => current.filter((autre) => autre.id !== token));
    }, 720);
  };

  const declencherMissEntites = (ids = [], positions = [], duree = 1400) => {
    const cibles = [...new Set((ids ?? []).filter(Boolean))];
    if (!cibles.length) return;
    const token = ++sequenceMissRef.current;
    setMissVisibles((courant) => ({
      ...courant,
      ...Object.fromEntries(cibles.map((id) => [id, { token, position: positions.find((position) => position.entityId === id) }])),
    }));
    programmerNettoyageVisuel(() => {
      setMissVisibles((courant) => {
        const suivant = { ...courant };
        cibles.forEach((id) => {
          if (suivant[id]?.token === token) delete suivant[id];
        });
        return Object.keys(suivant).length === Object.keys(courant).length ? courant : suivant;
      });
    }, duree);
  };

  /** Relance chaque coup confirmé, avec la position avant disparition. */
  const declencherCritiques = (entrees = [], positions = [], duree = 1500) => {
    const cibles = (entrees ?? []).filter((entree) => entree?.entiteId);
    if (!cibles.length) return;
    const token = ++sequenceCritiqueRef.current;
    setCritiquesVisibles((courant) => ({
      ...courant,
      ...Object.fromEntries(cibles.map((entree) => [entree.entiteId, {
        fois: entree.fois ?? 2,
        name: cardById(entree.carteId)?.name,
        position: positions.find((position) => position.entityId === entree.entiteId),
        token,
      }])),
    }));
    programmerNettoyageVisuel(() => {
      setCritiquesVisibles((courant) => {
        const suivant = { ...courant };
        cibles.forEach((entree) => {
          if (suivant[entree.entiteId]?.token === token) delete suivant[entree.entiteId];
        });
        return Object.keys(suivant).length === Object.keys(courant).length ? courant : suivant;
      });
    }, dureeAnimation(duree));
  };

  /** Allume le choc des boucliers qui viennent de tomber (`ImpactBouclier`) :
   *  un calque à part des cinématiques `fx-*`, pour qu'un attaquant garde son
   *  bond — et une créature foudroyée sa secousse — pendant que son égide
   *  encaisse. Le token fait repartir l'animation à chaque nouveau choc. */
  const declencherImpactsBouclier = (impacts = [], duree = DUREE_IMPACT_BOUCLIER) => {
    const cibles = (impacts ?? []).filter((impact) => impact?.id);
    if (!cibles.length) return;
    const token = ++sequenceBouclierRef.current;
    setBoucliersVisibles((courant) => ({
      ...courant,
      ...Object.fromEntries(cibles.map((impact) => [impact.id, {
        montant: Math.max(0, impact.montant ?? 0),
        restant: Math.max(0, impact.restant ?? 0),
        lumiere: Boolean(impact.lumiere),
        couleurs: impact.couleurs ?? [],
        token,
      }])),
    }));
    programmerNettoyageVisuel(() => {
      setBoucliersVisibles((courant) => {
        const suivant = { ...courant };
        cibles.forEach((impact) => {
          if (suivant[impact.id]?.token === token) delete suivant[impact.id];
        });
        return Object.keys(suivant).length === Object.keys(courant).length ? courant : suivant;
      });
    }, duree);
  };

  const demarrerVolCarte = (carte, handIndex, resoudreAction, emplacement = null, { voixALaPose = false, sansIds = [] } = {}) => {
    if (!carte || !resoudreAction) return;
    const origine = carteOrigineVolRef.current;
    const source = [...(tableRef.current?.querySelectorAll('.rpg-hand__card') ?? [])]
      .find((element) => element.dataset.cardId === carte.id);
    const index = origine?.carteId === carte.id
      ? origine.handIndex
      : Number.isInteger(handIndex) ? handIndex : Number(source?.dataset.handIndex);
    carteOrigineVolRef.current = null;
    // **La voix part maintenant, pas à l'atterrissage.** La carte vient de
    // quitter la main : la créature ne touchera sa rangée qu'au bout du vol
    // (720 ms), et elle parle déjà — c'est le geste qui l'annonce, pas sa
    // pose. Une disposition réduite saute le vol : la voix, elle, précède
    // toujours le rendu qui peint la créature.
    if (!voixALaPose) annoncerVoixArrivee(carte.id);
    if (!Number.isInteger(index) || index < 0 || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      resoudreAction();
      return;
    }

    lancerVol({ carteId: carte.id, kind: carte.kind === 'terrain' ? 'terrain' : 'creature', handIndex: index,
      emplacement: Number.isInteger(emplacement) ? emplacement : null, sansIds }, resoudreAction);
  };

  /** La carte de l'adversaire vole, elle aussi, jusqu'à sa case avant de se
   * poser. Rend `false` quand il n'y a rien à faire voler (sort, arme,
   * mouvement réduit, table sans mise en page) : l'appelant résout aussitôt. */
  const demarrerVolAdverse = (carteId, resoudreAction, sansIds = []) => {
    if (duel.moba || animationsReduites() || !creerPoseVisee({ cote: 'sorcier', carteId })
      || !tableRef.current?.querySelector('.card-row--ennemi')?.getBoundingClientRect().width) return false;
    annoncerVoixArrivee(carteId);
    lancerVol({ cote: 'sorcier', carteId, kind: 'creature', handIndex: -1, emplacement: null, sansIds }, resoudreAction);
    return true;
  };

  /** Les voisines de la case réservée glissent au lieu de sauter. */
  const preparerReagencement = () => {
    reagencementCreaturesEnAttenteRef.current ??= { avant: positionsReagencementCreatures(tableRef.current) };
  };

  /** Une carte arrivée en volant est déjà sous les yeux : elle se tasse sur sa
   * case au lieu d'y réapparaître en fondu. */
  const vientDeVoler = (cote, entite) => dernierVolRef.current?.cote === cote && dernierVolRef.current.carteId === entite?.carteId;

  const lancerVol = (vol, resoudreAction) => {
    if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
    if (timerImpactRef.current) window.clearTimeout(timerImpactRef.current);
    timerImpactRef.current = null;
    setImpactEcran(null);
    setProjectilesVisibles([]);
    setCoupsVisibles([]);
    setMortsVisibles([]);
    // Les adieux sont rangés : la place de l'arrivante s'ouvre tout de suite.
    finAdieuxRef.current = 0;
    setSortsZoneVisibles([]);
    positionsProjectilesRef.current.positions.clear();
    const token = ++sequenceVolRef.current;
    dernierVolRef.current = { cote: vol.cote ?? 'joueur', carteId: vol.carteId };
    actionVolRef.current = { token, cote: vol.cote ?? 'joueur', resoudre: resoudreAction };
    jouerSfx('whoosh');
    preparerReagencement();
    setCarteEnVol({ ...vol, token, phase: 'pending' });
    const timer = window.setTimeout(() => {
      later(() => {
        if (timerVolRef.current !== timer) return;
        timerVolRef.current = null;
        const action = actionVolRef.current;
        actionVolRef.current = null;
        setCarteEnVol((current) => current?.token === token ? null : current);
        if (action?.token === token) action.resoudre();
      }, 0);
    }, 720);
    timerVolRef.current = timer;
  };

  const declencherImpactEcran = (mode, { attaqueDirecte = false } = {}) => {
    if (timerImpactRef.current) window.clearTimeout(timerImpactRef.current);
    const token = ++sequenceImpactRef.current;
    setImpactEcran({ mode, attaqueDirecte, variante: token % 2 ? 'a' : 'b', token });
    const timer = window.setTimeout(() => {
      if (timerImpactRef.current !== timer) return;
      timerImpactRef.current = null;
      setImpactEcran((current) => current?.token === token ? null : current);
    }, mode === 'combat' || attaqueDirecte ? dureeAnimation(900) : 900);
    timerImpactRef.current = timer;
  };

  // Une blessure qui entame le bouclier reste un coup reçu, même si les PV
  // sont entièrement protégés. Ce relevé couvre les dégâts directs des sorts
  // et des capacités d’arrivée des créatures adverses.
  const prendreInstantaneDegatsJoueur = () => ({
    pv: duel.joueur.pv,
    bouclier: duel.joueur.bouclier ?? 0,
    degatsRecus: duel.joueur.degatsRecus ?? 0,
    prixPvPayes: duel.joueur.prixPvPayes ?? 0,
  });
  const joueurToucheDepuis = (instantane) => rpgCampTouche(instantane, duel.joueur);
  // Une sorcellerie à écho (le Nuage de cendres) dont la promesse est venue
  // d'écho au début de ce tour : `rpgFinDeTour` vient de la consommer. La
  // promesse éteinte — plus consignée dans le registre de l'un des deux camps
  // — fait revenir la carte en preview au centre de la table, et le bandeau
  // nomme la vague : le sort se reconnaît à sa deuxième apparition, comme au
  // premier lancer.
  const annoncerEchosRetombes = (echosAvant) => {
    if (rpgVainqueur(duel)) return;
    const lanceur = duel.tour;
    const promessesRestantes = new Set((duel.joueur.degatsEchos ?? [])
      .concat(duel.sorcier.degatsEchos ?? []));
    const retombes = echosAvant.filter((echo) =>
      (echo.coteSource === lanceur || !echo.coteSource)
      && (Number(echo.toursRestants) || 1) <= 1
      && !promessesRestantes.has(echo));
    // Plusieurs vagues dues en même temps : la preview est un seul battement,
    // on la porte sur la première promesse qui nomme une carte.
    const promesse = retombes.find((echo) => cardById(echo?.carteId)) ?? retombes[0];
    const carte = cardById(promesse?.carteId);
    if (!carte) return;
    const coteVisee = lanceur === 'joueur' ? 'sorcier' : 'joueur';
    const cibles = coteVisee === 'sorcier' ? duel.sorcier.creatures : duel.joueur.creatures;
    const cibleDecrite = promesse.cible === 'sorcier'
      ? {
          nom: coteVisee === 'sorcier' ? 'Le sorcier' : 'Vous',
          illustrationUrl: coteVisee === 'sorcier' ? portraitSorcierAdverse : undefined,
          targetPlate: coteVisee,
          targetIds: [],
        }
      : {
          nom: coteVisee === 'sorcier' ? 'Toutes les créatures adverses' : 'Toutes vos créatures',
          targetPlate: coteVisee === 'sorcier' ? 'sorcier' : null,
          targetIds: cibles.map((entite) => entite.id),
        };
    // L'écho retombe chez qui l'a lancé : sa fiche se pose de son côté.
    annoncerMagie(carte, cibleDecrite, { vague: true, camp: lanceur === 'sorcier' ? 'sorcier' : 'joueur' });
  };

  // Le tour qui s'ouvre peut porter un écho différé (Nuage de cendres) : les
  // blessures et les morts qu'il cause s'animent comme les autres, au lieu de
  // se contenter d'un chiffre qui change sur la carte.
  /**
   * Le Ghul des cendres exige un clic avant que la partie continue : tant que
   * l'attente de destruction est ouverte côté joueur, le tour du sorcier se met
   * en pause et retient par où reprendre. Rend `true` quand il faut s'arrêter.
   */
  const pauseSiAttenteJoueur = (reprendre) => {
    const destruction = duel.destructionsEnAttente?.[0]?.cote === 'joueur';
    const site = duel.siteEnAttente?.cote === 'joueur';
    // Boualem : l'effet contré attend la victime désignée par son contrôleur.
    const boualem = duel.boualemEnAttente?.cote === 'joueur';
    const effet = duel.effetCreatureEnAttente?.cote === 'sorcier';
    const arrivee = duel.arriveeEnAttente?.cote === 'joueur' && duel.arriveeEnAttente?.retour;
    const defausse = duel.defausseEnAttente?.cote === 'joueur';
    const renfort = duel.renfortChoixEnAttente?.cote === 'joueur';
    if (!destruction && !site && !boualem && !effet && !arrivee && !defausse && !renfort) return false;
    repriseSorcierRef.current = reprendre;
    force();
    return true;
  };

  /** Relance la suite du tour du sorcier, mise en pause par une désignation. */
  const reprendreSorcier = () => {
    const reprendre = repriseSorcierRef.current;
    repriseSorcierRef.current = null;
    if (reprendre) later(reprendre, 400);
  };

  const terminerTourEtDetecterDegatsJoueur = () => {
    const instantane = prendreInstantaneDegatsJoueur();
    const champAvantFinDeTour = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    // Le registre des échos avant de fermer le tour : la promesse que l'ouverture
    // de ce tour résout se réaffiche en preview (`annoncerEchosRetombes`).
    const echosAvantRetour = (duel.joueur.degatsEchos ?? [])
      .concat(duel.sorcier.degatsEchos ?? []);
    rpgFinDeTour(duel);
    // Début de tour : le rail allume la phase le temps de la pioche.
    setDebutVisible(true);
    later(() => setDebutVisible(false), 800);
    animerModificationsChamp(champAvantFinDeTour, [], debutJournalDestructions, [], [], false, null, true);
    annoncerEchosRetombes(echosAvantRetour);
    return joueurToucheDepuis(instantane);
  };

  const prendreInstantaneChamp = () => {
    const etat = duelRef.current ?? duel;
    const table = tableRef.current;
    const tableRect = table?.getBoundingClientRect() ?? { left: 0, top: 0 };
    const elements = new Map([...(table?.querySelectorAll('[data-entity-id], [data-terrain-id]') ?? [])]
      .map((element) => [element.dataset.entityId ?? element.dataset.terrainId, element]));
    const cartesEnJeu = [
      ...etat.joueur.creatures.map((entite) => ({ ...entite, isTerrain: false, camp: 'joueur' })),
      ...etat.sorcier.creatures.map((entite) => ({ ...entite, isTerrain: false, camp: 'sorcier' })),
      ...etat.joueur.terrains.map((terrain) => ({
        ...terrain,
        name: cardById(terrain.carteId)?.name ?? terrain.carteId,
        isTerrain: true,
        camp: 'joueur',
      })),
      ...etat.sorcier.terrains.map((terrain) => ({
        ...terrain,
        name: cardById(terrain.carteId)?.name ?? terrain.carteId,
        isTerrain: true,
        camp: 'sorcier',
      })),
    ];
    const instantane = cartesEnJeu.map((entite) => {
      // Pile d'homonymes repliée : l'exemplaire masqué n'a pas d'élément, il
      // emprunte la place de sa pile visible pour que l'effet de destruction
      // parte du bon endroit au lieu du coin de la table.
      const element = elements.get(entite.id)
        ?? table?.querySelector(`.card-row [data-card-id="${entite.carteId}"], .rpg-terrains [data-card-id="${entite.carteId}"]`);
      const rect = element?.getBoundingClientRect() ?? { left: tableRect.left, top: tableRect.top, width: 0, height: 0 };
      const width = element?.offsetWidth || rect.width || 120;
      const height = element?.offsetHeight || rect.height || 150;
      const matrix = element ? window.getComputedStyle?.(element)?.transform ?? 'none' : 'none';
      const values = matrix.startsWith('matrix(')
        ? matrix.slice(7, -1).split(',').map((value) => Number.parseFloat(value.trim()))
        : matrix.startsWith('matrix3d(')
          ? matrix.slice(9, -1).split(',').map((value) => Number.parseFloat(value.trim()))
          : [];
      const angle = values?.length >= 2 ? Math.atan2(values[1], values[0]) : 0;
      const centerX = rect.left + rect.width / 2 - tableRect.left;
      const centerY = rect.top + rect.height / 2 - tableRect.top;
      return {
        entityId: entite.id,
        faceAvantImpact: instantaneCarteOrbe(element, table),
        cardId: entite.carteId,
        niveauEvolution: Number(entite.niveauEvolution) || 1,
        name: entite.name,
        isTerrain: entite.isTerrain,
        // Garder la face visible avant la mutation, y compris la Furie et
        // l’illustration choisie, pendant la disparition.
        faceTable: cardArtSurTable(entite, 1),
        ecu: estDefenseur(entite),
        // Le camp dit à qui la carte retourne : seule la vôtre doit attendre
        // la fin du tourbillon avant de reparaître dans votre main.
        camp: entite.camp ?? 'joueur',
        atk: entite.atk,
        def: entite.def,
        pv: entite.pv,
        pvMax: entite.pvMax ?? null,
        gelToursRestants: entite.gelToursRestants ?? 0,
        bouclier: entite.bouclier ?? 0,
        bouclierLumiere: Boolean(entite.bouclierLumiere),
        protection: entite.protection ? { ...entite.protection } : null,
        armeId: entite.arme?.carteId ?? null,
        left: centerX - width / 2,
        top: centerY - height / 2,
        width,
        height,
        angle,
      };
    });
    const rectsSorciers = (trouver) => Object.fromEntries(['joueur', 'sorcier'].map((cote) => {
      const element = trouver(cote === 'joueur' ? 'joueur' : 'ennemi');
      if (!element) return [cote, null];
      const rect = element.getBoundingClientRect();
      return [cote, {
        left: rect.left - tableRect.left,
        top: rect.top - tableRect.top,
        width: rect.width,
        height: rect.height,
      }];
    }));
    // Un sorcier lance depuis son portrait, mais se fait toucher aux points de vie.
    const avatarRects = rectsSorciers((camp) => table?.querySelector(`.rpg-wizard-plate--${camp} .rpg-wizard-plate__avatar`));
    const vieRects = rectsSorciers((camp) => elementVieSorcier(table, camp));
    for (const position of instantane) positionsProjectilesRef.current.positions.set(position.entityId, position);
    // Garder les dernières positions pour les capacités de mort différées.
    const historique = positionsProjectilesRef.current.positions;
    while (historique.size > 128) historique.delete(historique.keys().next().value);
    instantane.positionsReagencement = positionsReagencementCreatures(table);
    instantane.prisesAnimation = instantanePrisesAnimation(etat, rpgPrisesEnCale(etat));
    instantane.combatAnimationIds = new Set((etat.combatAnimations ?? []).map((animation) => animation.id));
    instantane.avatarRects = avatarRects;
    instantane.vieRects = vieRects;
    instantane.casesFauchage = etat.lignes ? positionsCasesFauchage(table) : [];
    return instantane;
  };

  const animerModificationsChamp = (avant, attaquantsIds = [], debutJournalDestructions = null, entitesRenvoyees = [], entitesDejaAnimees = [], contactOrbe = false, blessuresOrbe = null, autoriserEvolution = false) => {
    // En PvP le nouvel état vient d'être posé dans la ref, avant le rendu React.
    const duel = duelRef.current;
    if (!duel) return;
    const positionsAvantReagencement = avant?.positionsReagencement
      ?? positionsReagencementCreatures(tableRef.current);
    if (avant && !avant.positionsReagencement) {
      try { avant.positionsReagencement = positionsAvantReagencement; } catch { /* instantané non extensible */ }
    }
    if (positionsAvantReagencement?.size) {
      const attente = reagencementCreaturesEnAttenteRef.current;
      reagencementCreaturesEnAttenteRef.current = {
        avant: attente?.avant ?? positionsAvantReagencement,
      };
    }
    const blessuresPourOrbe = blessuresOrbe ?? blessuresVisuelles(rpgBlessuresDepuis(duel,
      journalBlessuresRef.current.duel === duel ? journalBlessuresRef.current.position : 0), duel.combatAnimations, avant?.combatAnimationIds);
    if (!contactOrbe && impactOrbe.differer(
      (duel.combatAnimations ?? []).filter(e => !avant?.combatAnimationIds?.has(e.id)), avant ?? [],
      (orbes) => {
        const tirs = projectilesCombat(orbes, avant);
        if (!tirs.length) return false;
        setProjectilesVisibles(courant => [...courant, ...tirs].slice(-32));
        const ids = new Set(tirs.map(t => t.id));
        programmerNettoyageVisuel(() => setProjectilesVisibles(courant => courant.filter(t => !ids.has(t.id))), dureeAnimation(DUREE_PROJECTILES_COMBAT));
        return true;
      },
      () => animerModificationsChamp(avant, attaquantsIds, debutJournalDestructions, entitesRenvoyees, entitesDejaAnimees, true,
        blessuresPourOrbe, autoriserEvolution),
    )) {
      // Le duel est déjà résolu, mais la cible reste affichée jusqu'au contact.
      const enJeu = new Set([...duel.joueur.creatures, ...duel.sorcier.creatures].map((entite) => entite.id));
      if (avant?.some((entite) => !entite.isTerrain && !enJeu.has(entite.entityId))) {
        retenirReagencement(dureeAnimation(ORBE_CHAOS_IMPACT_MS + 500));
      }
      return;
    }
    // Le Maître frappe à chaque arrivée réelle, y compris sa renaissance par
    // Tenacité. Comparer les identifiants d'entité couvre ces retours sans
    // confondre son effet avec une créature déjà installée.
    const idsAvantChamp = new Set((avant ?? []).map((entite) => entite.entityId));
    const maitreArrive = [
      ...(duel?.joueur?.creatures ?? []),
      ...(duel?.sorcier?.creatures ?? []),
    ].some((entite) => entite.carteId === MAITRE_DU_MARTEAU_ID && !idsAvantChamp.has(entite.id));
    if (maitreArrive) {
      const sonArrivee = rpgFoudreSoundFor(MAITRE_DU_MARTEAU_ID, 'arrival');
      if (sonArrivee) jouerSfx(sonArrivee);
    }
    // Le journal des blessures avance à chaque action animée, même sans carte
    // à l'écran : une brûlure non jouée ne doit pas se rallumer plus tard.
    const positionBlessures = journalBlessuresRef.current.duel === duel
      ? journalBlessuresRef.current.position
      : 0;
    const blessuresNouvelles = blessuresOrbe ?? blessuresVisuelles(rpgBlessuresDepuis(duel, positionBlessures),
      duel.combatAnimations, avant?.combatAnimationIds);
    journalBlessuresRef.current = { duel, position: rpgNombreBlessures(duel) };
    // Les sacrifices ont déjà joué leur sceau : ce ne sont ni des renvois,
    // ni des exils, et ils ne doivent pas recevoir un deuxième effet de sortie.
    const vaguesZone = animationsSortsZone((duel.combatAnimations ?? [])
      .filter(a => !avant?.combatAnimationIds?.has(a.id)), avant?.casesFauchage ?? [], animationsReduites());
    if (vaguesZone.length) {
      setSortsZoneVisibles(courants => [...courants, ...vaguesZone].slice(-12));
      const ids = new Set(vaguesZone.map(e => e.id));
      programmerNettoyageVisuel(() => setSortsZoneVisibles(courants => courants.filter(e => !ids.has(e.id))), dureeAnimation(SORT_ZONE_ANIMATION_DUREE));
    }
    if (!avant?.length) return;
    avant = instantaneSansSacrificesAnimes(avant, entitesDejaAnimees);
    const vivants = new Map([
      ...duel.joueur.creatures,
      ...duel.sorcier.creatures,
      ...duel.joueur.terrains,
      ...duel.sorcier.terrains,
    ].map((entite) => [entite.id, entite]));
    // Le moteur n'expose pas un journal séparé pour le gel. Le passage de
    // 0 à une durée positive dans le relevé avant/après couvre les sorts
    // ciblés, les gels de zone, les arrivées et les capacités de combat, sans
    // rejouer le son lors du simple décompte de fin de tour.
    const nouvellesGelees = avant.some((entite) => {
      if (entite.isTerrain) return false;
      const apres = vivants.get(entite.entityId);
      return Boolean(apres)
        && (entite.gelToursRestants ?? 0) <= 0
        && (apres.gelToursRestants ?? 0) > 0;
    });
    if (nouvellesGelees) jouerSfx('freeze_impact');
    // Le journal du moteur dit quelles créatures sont retournées en main —
    // y compris celles qu'un **effet de créature** (le rebond du Sonneur fêlé,
    // le reflux du Léviathan) a renvoyées, sans que l'action le dise. Les
    // seules entités qui comptent sont celles de l'instantané : une créature
    // déjà rentrée en main n'est plus sur la table, elle ne peut donc pas
    // disparaître deux fois.
    const animationsCombatNouvelles = (duel.combatAnimations ?? [])
      .filter((animation) => !avant.combatAnimationIds?.has(animation.id));
    const renvoyees = new Set([
      ...entitesRenvoyees.filter(Boolean),
      ...rpgRenvoisEnMain(duel).map((evenement) => evenement.entityId),
      ...animationsCombatNouvelles.filter((animation) => animation.type === 'renvoi-main').map((animation) => animation.entiteId),
    ]);
    declencherMissEntites(animationsCombatNouvelles.filter((animation) => animation.type === 'attaque-ratee').map((animation) => animation.entiteId), avant);
    if (animationsCombatNouvelles.some((animation) => animation.type === 'foudre-activation')) jouerSfx('foudre_marteau');
    if (animationsCombatNouvelles.some((animation) => animation.type === 'renvoi-main')) jouerSfx('creature_return');
    // La sortie d'exil, y compris après une mort, utilise son trou noir
    // à la place du fantôme ordinaire ; les règles de mort restent inchangées.
    const exiles = new Set([
      ...rpgExils(duel).map((evenement) => evenement.entityId),
      ...animationsCombatNouvelles.filter((animation) => animation.type === 'exil').map((animation) => animation.entiteId),
    ]);
    const cartesDisparues = avant.filter((entite) => !vivants.has(entite.entityId)
      && !renvoyees.has(entite.entityId)
      && !exiles.has(entite.entityId));
    // Une prise n'est pas une mort : seules les prises depuis l'instantané
    // rejoignent leur capteur. Une ancienne captive peut revenir puis mourir.
    const prises = prisesPourAnimation(duel, avant.prisesAnimation, rpgPrisesEnCale(duel));
    const mouvementReduit = animationsReduites();
    declencherCritiques(animationsCombatNouvelles.filter((animation) => animation.type === 'coup-critique'), avant);
    // Fauchage, Overkill et gel : un seul calque par action, sur les cases
    // relevées avant elle.
    const coups = mouvementReduit ? null : coupsVisuels(animationsCombatNouvelles, {
      rectDe: (id) => avant.find((entite) => entite.entityId === id),
      viesDe: (animation) => [avant.vieRects?.[animation.cible.cote]],
      lanceurDe: (cote) => avant.avatarRects?.[cote],
      dejaGelee: (id) => avant.find((entite) => entite.entityId === id)?.gelToursRestants > 0,
      fauchages: fauchagesCombat(animationsCombatNouvelles, avant),
      cartes: avant,
    });
    if (coups) {
      setCoupsVisibles((courants) => [...courants, coups].slice(-4));
      programmerNettoyageVisuel(() => {
        setCoupsVisibles((courants) => courants.filter((effet) => effet !== coups));
      }, dureeAnimation(DUREE_COUPS));
    }

    if (!mouvementReduit && animationsCombatNouvelles.some((a) => a.type === 'projectile-combat')) {
      // Attendre le rendu pour mesurer une source qui vient d’arriver. Les
      // victimes et les morts gardent leur emplacement d’avant l’action.
      const duelProjectile = duel;
      // Une réponse peut tuer le dernier attaquant et terminer le tour :
      // ne pas annuler le vol avec les minuteries de décision de l'IA.
      programmerNettoyageVisuel(() => {
        if (duelRef.current !== duelProjectile) return;
        const actuelles = prendreInstantaneChamp();
        const historique = [...positionsProjectilesRef.current.positions.values()];
        const tirs = projectilesCombat(animationsCombatNouvelles.filter(e => !contactOrbe || e.variante !== 'orbe-chaos'), avant, [...actuelles, ...historique]);
        if (!tirs.length || animationsReduites()) return;
        setProjectilesVisibles((courant) => [...courant, ...tirs].slice(-32));
        const retirer = (partants, duree) => {
          if (!partants.length) return;
          const ids = new Set(partants.map((tir) => tir.id));
          programmerNettoyageVisuel(() => {
            setProjectilesVisibles((courant) => courant.filter((tir) => !ids.has(tir.id)));
          }, dureeAnimation(duree));
        };
        retirer(tirs.filter(estTraitFeu), DUREE_TRAIT_FEU);
        retirer(tirs.filter((tir) => !estTraitFeu(tir)), DUREE_PROJECTILES_COMBAT);
      }, 0);
    }
    const idsEsquives = new Set(animationsCombatNouvelles
      .filter((animation) => animation.type === 'esquive')
      .map((animation) => animation.cible?.entiteId));
    const impactsCombat = new Set(animationsCombatNouvelles
      .filter((animation) => animation.type === 'impact-combat'
        && !idsEsquives.has(animation.cible?.entiteId))
      .map((animation) => animation.cible?.entiteId));
    // Un seul tremblement par résolution, y compris si les deux cartes meurent.
    // Le journal est partagé par les combats collectifs et le PvP ; le choc
    // individuel n'est émis qu'après une blessure effectivement résolue.
    if (!mouvementReduit && (impactsCombat.size > 0
      || animationsCombatNouvelles.some((animation) => animation.type === 'choc-creatures'))) {
      declencherImpactEcran('combat');
    }
    if (!mouvementReduit) {
      for (const animation of animationsCombatNouvelles) {
        if (animation.type === 'esquive') {
          jouerSfx('fleche_ratee');
          animerEntites([animation.cible?.entiteId], 'dodge', 720);
          continue;
        }
        if (animation.type === 'contre-attaque') {
          const cible = animation.cible;
          const rect = cible?.type === 'creature'
            ? avant.find((entite) => entite.entityId === cible.entiteId)
            : avant.avatarRects?.[cible?.cote];
          declencherLamesContreAttaque(rect);
        }
      }
    }
    const disparues = mouvementReduit ? [] : cartesDisparues;
    // Tuée par un effet : l'élément emporte la carte, sur un seul calque par
    // action. Ces cartes n'ont plus besoin de la roue ni de la lame de sable.
    const elementsMorts = elementsDesMorts(animationsCombatNouvelles, (id) => avant.find((entite) => entite.entityId === id)?.camp);
    const morts = mortsVisuelles(sequenceAnimationRef.current + 1, animationsCombatNouvelles,
      disparues.filter((entite) => !prises.has(entite.entityId))
        .map((entite) => ({ ...entite, face: entite.faceTable })), elementsMorts);
    if (morts) {
      retenirReagencement(dureeAnimation(DUREE_MORTS));
      setMortsVisibles((courants) => [...courants, morts].slice(-4));
      programmerNettoyageVisuel(() => {
        setMortsVisibles((courants) => courants.filter((effet) => effet !== morts));
      }, dureeAnimation(DUREE_MORTS));
    }
    const emportees = new Set(morts?.morts.map((mort) => mort.entityId));
    // La roue de feu : seules les blessures **parues depuis la dernière action
    // animée** comptent. Une brûlure ancienne reste dans le journal, mais elle
    // ne rallume plus rien — sans quoi la moindre action de la créature (une
    // attaque, par exemple) ferait rejouer le feu. La Braise allume la roue ;
    // une attaque de créature, elle, passe par le combat simultané et n'écrit
    // pas dans ce journal.
    const brulees = new Map();
    if (!mouvementReduit) {
      const braiseParEntite = new Map();
      for (const blessure of blessuresNouvelles) {
        if (blessure.elements.includes('braise')) braiseParEntite.set(blessure.entityId, blessure);
      }
      for (const entite of avant) {
        if (entite.isTerrain || renvoyees.has(entite.entityId)) continue;
        const blessure = braiseParEntite.get(entite.entityId);
        if (!blessure) continue;
        const apres = vivants.get(entite.entityId);
        const fraiche = apres
          ? apres.pv === blessure.pvApres
            && (apres.bouclier ?? 0) === blessure.bouclierApres
          : blessure.mortelle;
        if (fraiche && !emportees.has(entite.entityId)) brulees.set(entite.entityId, entite);
      }
    }
    // Le Sable, comme la Braise, se lit dans les éléments de la blessure. Un
    // sort **de zone** ne s'arrête pas aux cartes : il balaie tout un côté du
    // plateau (voir `zonesSable`), et les créatures qu'il traverse n'ont pas
    // besoin d'une seconde lame. Un sort qui ne désigne qu'une créature garde
    // la sienne, sur son emplacement. Même règle de fraîcheur : une ancienne
    // blessure de sable ne rallume rien à l'action suivante.
    const sableuses = new Map();
    const zonesSable = new Map();
    if (!mouvementReduit) {
      const sableParEntite = new Map();
      for (const blessure of blessuresNouvelles) {
        if (blessure.elements.includes('sable')) sableParEntite.set(blessure.entityId, blessure);
      }
      for (const entite of avant) {
        if (entite.isTerrain || renvoyees.has(entite.entityId)) continue;
        const blessure = sableParEntite.get(entite.entityId);
        if (!blessure) continue;
        const apres = vivants.get(entite.entityId);
        const fraiche = apres
          ? apres.pv === blessure.pvApres
            && (apres.bouclier ?? 0) === blessure.bouclierApres
          : blessure.mortelle;
        if (fraiche && !emportees.has(entite.entityId)) sableuses.set(entite.entityId, entite);
        // La vague de zone : la blessure nomme la carte du coup, et la portée
        // de cette carte dit qu'elle balaie un camp entier. Le côté balayé est
        // celui de la victime, jamais celui du lanceur : un sort qui inclut
        // les alliés couvre les deux moitiés de table, une par camp frappé.
        const carteSource = fraiche && blessure.sourceCarteId
          ? cardById(blessure.sourceCarteId)
          : null;
        if (carteSource && rpgSortViseUneZone(carteSource) && !zoneFormeCarte(carteSource.id)) {
          const camp = blessure.cote === 'sorcier' ? 'sorcier' : 'joueur';
          if (!zonesSable.has(camp)) zonesSable.set(camp, { camp, carteId: blessure.sourceCarteId });
        }
      }
    }
    // La foudre du marteau : la couleur ne suffit pas — plein de Neige
    // blesse sans faire tomber le ciel — c'est la carte du coup que le
    // journal nomme (`blessureDuMarteau`). L'Éclair et les 3 dégâts d'arrivée
    // du Maître partagent ainsi la même frappe sur une créature ciblée. Même
    // règle de fraîcheur que la Braise : seule la blessure qui vient de tomber
    // allume l'éclair, et la créature tuée le voit sur son emplacement.
    const idsTempeteFoudre = new Set(animationsCombatNouvelles
      .filter((animation) => animation.type === 'tempete-foudre' || animation.type === 'foudre-activation')
      .flatMap((animation) => animation.cibles ?? []));
    const idsFoudroyees = new Set([
      ...blessuresNouvelles.filter((blessure) => blessureDuMarteau(blessure)).map((blessure) => blessure.entityId),
      ...idsTempeteFoudre,
    ]);
    const foudroyees = new Map();
    if (!mouvementReduit && idsFoudroyees.size) {
      const marteauParEntite = new Map();
      for (const blessure of blessuresNouvelles) {
        if (blessureDuMarteau(blessure)) marteauParEntite.set(blessure.entityId, blessure);
      }
      for (const entite of avant) {
        if (entite.isTerrain || renvoyees.has(entite.entityId)) continue;
        if (idsTempeteFoudre.has(entite.entityId)) {
          foudroyees.set(entite.entityId, entite);
          continue;
        }
        const blessure = marteauParEntite.get(entite.entityId);
        if (!blessure) continue;
        const apres = vivants.get(entite.entityId);
        const fraiche = apres
          ? apres.pv === blessure.pvApres
            && (apres.bouclier ?? 0) === blessure.bouclierApres
          : blessure.mortelle;
        if (fraiche) foudroyees.set(entite.entityId, entite);
      }
    }
    const evenementsDestruction = Number.isInteger(debutJournalDestructions)
      ? rpgDestructionsDepuis(duel, debutJournalDestructions)
      : [];
    const idsDetruits = new Set(evenementsDestruction.map((evenement) => evenement.entityId));
    const entitesBrulees = new Set(evenementsDestruction
      .filter((evenement) => evenement.sourceElements.includes('braise'))
      .map((evenement) => evenement.entityId));
    // Une créature Braise garde son bruit de capacité de destruction quand
    // elle est tuée par une autre couleur : l'effet vient bien de sa capacité.
    for (const entite of cartesDisparues) {
      if (idsDetruits.has(entite.entityId)
        && rpgFireSoundFor(cardById(entite.cardId), 'destruction')) {
        entitesBrulees.add(entite.entityId);
      }
    }
    // Les animations réduites ne coupent pas les bruitages élémentaires.
    if (mouvementReduit && entitesBrulees.size) jouerSfx('flame_gust');
    if (disparues.length) {
      const token = ++sequenceAnimationRef.current;
      const duree = disparues.some((entite) => prises.has(entite.entityId)) ? 1400
        : disparues.some((entite) => entitesBrulees.has(entite.entityId)) ? 1050
        : disparues.some((entite) => foudroyees.has(entite.entityId)) ? DUREE_ECLAIR_MARTEAU
          : 760;
      // Le souffle de feu du coup vient peut-être de sonner (le sort qui vient
      // d'être lancé) : une carte consumée par la roue ne le rejoue pas.
      const feuVientDeSonner = Date.now() - dernierSonFeuRef.current < 700;
      // Une prise n'est pas une mort, et une emportée a déjà réservé son temps.
      if (disparues.some((entite) => !entite.isTerrain && !prises.has(entite.entityId) && !emportees.has(entite.entityId))) {
        retenirReagencement(duree);
      }
      const delaiNettoyage = duree + (disparues.some((entite) => prises.has(entite.entityId)) ? 1400 : 0);
      const effets = disparues.map((entite) => {
        const capteurId = prises.get(entite.entityId);
        const capteur = avant.find((carte) => carte.entityId === capteurId);
        // Une prise peut précéder le rendu du capteur ; le fantôme mesure
        // sa carte ou sa case après le rendu, jamais le milieu de la rangée.
        const capteurVivant = vivants.get(capteurId);
        const coteCapteur = duel.joueur.creatures.some((carte) => carte.id === capteurId)
          ? 'joueur' : 'sorcier';
        // Si le capteur a lui aussi quitté le champ pendant cette action, sa
        // position exacte avant l'action reste la seule adresse disponible.
        const destination = !capteurVivant && capteur
          ? { x: capteur.left + capteur.width / 2, y: capteur.top + capteur.height / 2 }
          : null;
        return ({
        ...entite,
        priseEnCale: Boolean(capteurId),
        capteurId: capteurId ?? null,
        coteCapteur,
        emplacementCapteur: capteurVivant?.emplacement ?? null,
        abordage: capteurId && destination ? {
          dx: destination.x - entite.left - entite.width / 2,
          dy: destination.y - entite.top - entite.height / 2,
        } : null,
        token,
        effectId: `${token}-${entite.entityId}`,
        bruleeParBraise: entitesBrulees.has(entite.entityId),
        impactCombat: impactsCombat.has(entite.entityId),
        mortElement: emportees.has(entite.entityId) ? elementsMorts.get(entite.entityId) : null,
        flammeJouee: feuVientDeSonner && entitesBrulees.has(entite.entityId),
        // Date de péremption : l'image d'une carte détruite n'est qu'un adieu.
        // Trois voies la retirent (fin d'animation, minuterie, ménage), la
        // dernière servant de filet si l'onglet dort pendant l'animation.
        expireA: Date.now() + delaiNettoyage + 400,
      });
      });
      // La mort ne se fait plus attendre : la carte brûlée reçoit son adieu
      // **tout de suite**, pendant que la roue finit de consumer l'emplacement
      // qu'elle vient de quitter. Seul le tourbillon d'eau retient encore son
      // renvoi (voir plus bas), parce qu'il emporte la carte en main.
      setCartesEnDestruction((current) => [...nettoyerFantomes(current), ...effets]);
      programmerNettoyageVisuel(() => {
        const ids = new Set(effets.map((effect) => effect.effectId));
        setCartesEnDestruction((current) => current.filter((effect) => !ids.has(effect.effectId)));
      }, delaiNettoyage);
    }

    // Les roues de feu : une par créature mordue par la Braise. La roue brûle
    // l'emplacement, pas la carte : celle qui meurt a déjà commencé son adieu.
    if (brulees.size) {
      const token = ++sequenceAnimationRef.current;
      const effetsFeu = [...brulees.values()].map((entite) => ({
        ...entite,
        token,
        effectId: `feu-${token}-${entite.entityId}`,
        expireA: Date.now() + DUREE_ROUE_FEU + 400,
      }));
      setRouesFeu((current) => [...nettoyerFantomes(current), ...effetsFeu]);
      programmerNettoyageVisuel(() => {
        const ids = new Set(effetsFeu.map((effet) => effet.effectId));
        setRouesFeu((current) => current.filter((effet) => !ids.has(effet.effectId)));
      }, DUREE_ROUE_FEU);
    }

    // Le tonnerre : celui de l'Ours et du Marteau court sur la table ; l'Éclair,
    // le Maître et les Tempêtes font tomber le ciel sur chaque victime. Il vise
    // l'emplacement relevé avant l'action : une morte a déjà commencé son adieu.
    if (foudroyees.size) {
      const visibles = avant.filter((entite) => entite.width);
      const nouveaux = tonnerresVisuels(animationsCombatNouvelles, (id) => avant.find((entite) => entite.entityId === id), visibles);
      const courues = new Set(animationsCombatNouvelles.filter(estTonnerre).flatMap((animation) => animation.cibles ?? []));
      const bicolores = victimesTempete(animationsCombatNouvelles);
      const idsBraise = new Set(avant.filter((entite) => entite.camp === 'joueur' && bicolores.has(entite.entityId)).map((entite) => entite.entityId));
      const victimes = [...foudroyees.values()].filter((entite) => !courues.has(entite.entityId))
        .map((entite) => ({ ...entite, braise: idsBraise.has(entite.entityId) }));
      if (victimes.length) nouveaux.push(orageVisuel(`orage-${++sequenceAnimationRef.current}`, victimes, visibles));
      setTonnerres((courants) => [...courants, ...nouveaux].slice(-4));
      programmerNettoyageVisuel(() => setTonnerres((courants) => courants.filter((effet) => !nouveaux.includes(effet))), DUREE_TONNERRE);
    }

    // La vague de zone : un sort Sable qui vise tout un camp couche le ciel sur
    // la moitié de table qu'il traverse. Un calque par camp frappé, ancré sur
    // la frontière du territoire (`--rpg-frontiere` côté feuille) : le mur de
    // poussière y descend du haut vers le bas, sur les cartes comme sur le
    // reste du plateau.
    if (zonesSable.size) {
      const token = ++sequenceAnimationRef.current;
      const effetsZone = [...zonesSable.values()].map((zone) => ({
        ...zone,
        token,
        effectId: `sable-zone-${token}-${zone.camp}`,
        expireA: Date.now() + dureeAnimation(DUREE_TEMPETE_SABLE_ZONE) + 400,
      }));
      setTempetesSableZone((current) => [...nettoyerFantomes(current), ...effetsZone]);
      programmerNettoyageVisuel(() => {
        const ids = new Set(effetsZone.map((effet) => effet.effectId));
        setTempetesSableZone((current) => current.filter((effet) => !ids.has(effet.effectId)));
      }, dureeAnimation(DUREE_TEMPETE_SABLE_ZONE));
    }

    // La tempête de sable d'une carte : une par créature frappée par un sort
    // Sable qui ne balaie pas une zone. Comme la roue de feu, elle joue sur
    // l'emplacement relevé avant l'action — la créature tuée par la lame a
    // déjà commencé son adieu par ailleurs. Un côté déjà couvert par la vague
    // n'ajoute pas une lame par carte : le mur de poussière passe dessus.
    if (sableuses.size) {
      const token = ++sequenceAnimationRef.current;
      const effetsSable = [...sableuses.values()]
        .filter((entite) => !zonesSable.has(entite.camp))
        .map((entite) => ({
          ...entite,
          token,
          effectId: `sable-${token}-${entite.entityId}`,
          expireA: Date.now() + dureeAnimation(DUREE_TEMPETE_SABLE) + 400,
        }));
      if (effetsSable.length) {
        setTempetesSable((current) => [...nettoyerFantomes(current), ...effetsSable]);
        programmerNettoyageVisuel(() => {
          const ids = new Set(effetsSable.map((effet) => effet.effectId));
          setTempetesSable((current) => current.filter((effet) => !ids.has(effet.effectId)));
        }, dureeAnimation(DUREE_TEMPETE_SABLE));
      }
    }

    // Renvoi en main : la créature quitte la table dans un tourbillon d'eau.
    // L'effet se pose sur la place qu'elle occupait — relevée avant l'action,
    // comme pour l'adieu d'une carte détruite — et respecte le mouvement réduit.
    const renvoyeesSurTable = mouvementReduit
      ? []
      : avant.filter((entite) => renvoyees.has(entite.entityId) && !vivants.has(entite.entityId) && !entite.isTerrain);
    if (renvoyeesSurTable.length) {
      const token = ++sequenceAnimationRef.current;
      const duree = 950;
      const effets = renvoyeesSurTable.map((entite) => ({
        ...entite,
        token,
        variante: 'eau',
        effectId: `eau-${token}-${entite.entityId}`,
        expireA: Date.now() + duree + 400,
      }));
      setTourbillonsEau((current) => [...nettoyerFantomes(current), ...effets]);
      programmerNettoyageVisuel(() => {
        const ids = new Set(effets.map((effet) => effet.effectId));
        setTourbillonsEau((current) => current.filter((effet) => !ids.has(effet.effectId)));
      }, duree);
    }

    // Exil : un trou noir absorbe la carte (`TrouNoirExil`). Le vent
    // accompagne la sortie même en mouvement réduit ; seule la chorégraphie
    // visuelle est alors supprimée, comme pour les autres effets de table.
    const exileesSurTable = avant.filter((entite) => exiles.has(entite.entityId) && !vivants.has(entite.entityId) && !entite.isTerrain);
    if (exileesSurTable.length) {
      jouerSfx('cold_wind');
      if (!mouvementReduit) {
        const token = ++sequenceAnimationRef.current;
        const duree = dureeAnimation(DUREE_TROU_NOIR);
        // Le trou noir occupe la place : une mort peut aussi finir en exil.
        retenirReagencement(duree);
        const effets = exileesSurTable.map((entite) => ({
          ...entite,
          token,
          variante: 'exil',
          effectId: `exil-${token}-${entite.entityId}`,
          expireA: Date.now() + duree + 400,
        }));
        setTourbillonsEau((current) => [...nettoyerFantomes(current), ...effets]);
        programmerNettoyageVisuel(() => {
          const ids = new Set(effets.map((effet) => effet.effectId));
          setTourbillonsEau((current) => current.filter((effet) => !ids.has(effet.effectId)));
        }, duree);
      }
    }

    const attaquants = new Set(attaquantsIds);
    const attaquesVivantes = attaquantsIds.filter((id) => vivants.has(id));
    const touches = [];
    // La survivante du marteau ne clignote pas comme un coup ordinaire :
    // elle encaisse la secousse de la foudre, synchronisée avec le calque.
    const secoueesParFoudre = [];
    const renforcees = [];
    const statsAugmentees = [];
    const evoluees = [];
    const impactsBouclier = [];
    let bouclierBrise = false;
    avant.forEach((entite) => {
      const apres = vivants.get(entite.entityId);
      if (!apres || entite.isTerrain) return;
      const niveauEvolutionAvant = Number(entite.niveauEvolution) || 1;
      const niveauEvolutionApres = Number(apres.niveauEvolution) || 1;
      // Une évolution est un vrai passage de niveau, jusqu'au niveau 3 inclus.
      // Une fois celui-ci atteint, les tours suivants ne rejouent plus la scène.
      // Les créatures du camp qui commence son tour évoluent : les vôtres au
      // début de votre tour, celles de l'adversaire au début du sien.
      if (autoriserEvolution && duel.tour === entite.camp
        && rpgTransitionEvolutionAnimee(niveauEvolutionAvant, niveauEvolutionApres)) {
        evoluees.push({
          entityId: entite.entityId,
          niveauAvant: niveauEvolutionAvant,
          niveauApres: niveauEvolutionApres,
          // L'instantané nomme la carte `cardId` : sans `carteId`, l'ancienne
          // peinture restait vide et la face d'avant s'affichait en noir.
          artAvant: cardArtEntite({ ...entite, carteId: entite.carteId ?? entite.cardId, niveauEvolution: niveauEvolutionAvant }),
          artApres: cardArtEntite(apres),
        });
      }
      const bouclierAvant = entite.bouclier ?? 0;
      const bouclierApres = apres.bouclier ?? 0;
      const absorbesParBouclier = Math.max(0, bouclierAvant - bouclierApres);
      const lumiereAbsorbee = Boolean(entite.bouclierLumiere && !apres.bouclierLumiere);
      const couleurAbsorbee = Boolean(entite.protection && !apres.protection);
      const toucheeAuxPv = apres.pv < entite.pv || apres.def < entite.def;
      // Un bouclier qui baisse parce que l'arme qui le portait vient d'être
      // remplacée n'a encaissé aucun coup : son reliquat
      // est simplement reparti avec l'arme, sans choc à montrer.
      const armeChangee = (apres.arme?.carteId ?? null) !== (entite.armeId ?? null);
      if (rpgBouclierVientDeRompre(entite, apres)) bouclierBrise = true;
      if (!mouvementReduit && (lumiereAbsorbee || ((absorbesParBouclier > 0 || couleurAbsorbee) && !armeChangee))) {
        impactsBouclier.push({
          id: entite.entityId,
          montant: couleurAbsorbee ? 1 : absorbesParBouclier,
          restant: couleurAbsorbee ? 0 : bouclierApres,
          lumiere: lumiereAbsorbee,
          couleurs: couleurAbsorbee ? [entite.protection.contre].flat(Infinity).filter(Boolean) : [],
        });
      }
      // Un soin pur — les PV remontent vers un maximum inchangé, rien d'autre
      // ne bouge — a sa propre cinématique (`EclatSoin`, relevé du journal des
      // soins) : il ne rejoue pas, en plus, la lueur dorée des renforts.
      const soinPur = apres.pv > entite.pv
        && apres.atk === entite.atk
        && (apres.pvMax ?? null) === entite.pvMax
        && bouclierApres === bouclierAvant;
      if (toucheeAuxPv || absorbesParBouclier > 0 || lumiereAbsorbee) {
        if (!attaquants.has(entite.entityId)) {
          if (idsFoudroyees.has(entite.entityId)) secoueesParFoudre.push(entite.entityId);
          // Un sort bloqué par la parade ne fait pas clignoter la créature :
          // c'est l'égide qui bloque — et qui le montre (`ImpactBouclier`).
          else if (toucheeAuxPv) touches.push(entite.entityId);
        }
      } else if (!soinPur && (apres.pv > entite.pv || bouclierApres > bouclierAvant || apres.atk > entite.atk || apres.def > entite.def)) {
        renforcees.push(entite.entityId);
        if (apres.atk > entite.atk || apres.def > entite.def) statsAugmentees.push(entite.entityId);
      }
    });
    animerEntites(attaquesVivantes, 'attack', 650);
    declencherImpactsBouclier(impactsBouclier);
    if (bouclierBrise) jouerSfx(RPG_WEAPON_BREAK_SFX);
    const blessuresReelles = blessuresNouvelles.filter((blessure) => blessure.recus > 0).map((blessure) => blessure.entityId);
    animerEntites(touches, 'hit', 620, [], blessuresReelles);
    // La vibration de l'impact remplace le clignotement ordinaire sur les
    // bloqueurs et les cibles d'Attaque ciblée encore présents sur la table.
    if (!mouvementReduit) animerEntites([...impactsCombat].filter((id) => vivants.has(id)), 'combat-impact', 560);
    animerEntites(secoueesParFoudre, 'foudre', DUREE_ECLAIR_MARTEAU, [], blessuresReelles);
    const entitesEvoluees = new Set(evoluees.map((evolution) => evolution.entityId));
    animerEntites(renforcees.filter((id) => !entitesEvoluees.has(id)), 'glow', 1100, statsAugmentees);
    if (!mouvementReduit) {
      const detailsEvolution = Object.fromEntries(evoluees.map((evolution) => [evolution.entityId, evolution]));
      // Une seule montée à la fois. L'ordre suit la position réelle des cartes
      // sur la table, de gauche à droite, même si le moteur renvoie les entités
      // dans un ordre différent.
      const positions = new Map(
        [...(document.querySelectorAll('[data-entity-id]') ?? [])].map((element) => [
          element.dataset.entityId,
          element.getBoundingClientRect().left,
        ]),
      );
      const ordreEvolution = [...evoluees].sort((a, b) =>
        (positions.get(String(a.entityId)) ?? Number.MAX_SAFE_INTEGER)
        - (positions.get(String(b.entityId)) ?? Number.MAX_SAFE_INTEGER),
      );
      const duree = dureeAnimation(DUREE_EVOLUTION_MS);
      const intervalle = duree + 180;
      // Le tour de l'adversaire attend la fin des montées de niveau.
      dureeEvolutionsRef.current = ordreEvolution.length ? ordreEvolution.length * intervalle : 0;
      ordreEvolution.forEach((evolution, index) => {
        programmerNettoyageVisuel(() => {
          // Un son pour chaque créature qui évolue, des deux camps.
          jouerSfx('montee_niveau_creature');
          animerEntites(
            [evolution.entityId],
            'evolution',
            duree,
            statsAugmentees,
            [],
            { [evolution.entityId]: detailsEvolution[evolution.entityId] },
          );
        }, index * intervalle);
      });
    } else if (evoluees.length) {
      // Sans animation, la montée de niveau s'entend quand même.
      jouerSfx('montee_niveau_creature');
    }
  };

  const conserverAnnulation = (etatAvantAction) => {
    if (modePvp) return;
    annulationRef.current = etatAvantAction;
    setAnnulationDisponible(true);
  };

  const invaliderAnnulation = () => {
    annulationRef.current = null;
    setAnnulationDisponible(false);
  };

  const annulerDerniereAction = () => {
    if (!annulationDisponible || !annulationRef.current || !monTour || phase || cibleEnCours || combatEntrant) { jouerSfx('erreur'); return; }
    jouerSfx('annuler');
    duelRef.current = JSON.parse(annulationRef.current);
    invaliderAnnulation();
    if (timerVolRef.current) window.clearTimeout(timerVolRef.current);
    timerVolRef.current = null;
    setCarteEnVol(null);
    setSacrificeFx(null);
    sacrificeEnCoursRef.current = null;
    carteOrigineVolRef.current = null;
    actionVolRef.current = null;
    setPhase(false);
    setAttaquants([]);
    setCiblesAttaque({});
    setCibleEnCours(null);
    setPoseEnCours(null);
    setApercuSurvol(null);
    force();
  };

  const peutJouerCarte = (carte) => {
    if (!carte || !duel.joueur.main.includes(carte.id)) return false;
    if (choixManaEssaiOuvert) return false;
    if (retourDeckEnCours || sacrificeEnCours || sacrificeFx) return false;
    if (defausseOuverte) return false;
    // Un contre sans annonce à contrer n'est pas jouable : l'allumer enfermait
    // le joueur dans une confirmation qui ne menait à rien.
    if (!rpgContreJouable(duel, 'joueur', carte)) return false;
    // Un sort sans cible valide n'est pas jouable non plus : pas de créature
    // adverse à frapper, pas d'alliée à protéger, pas de champion pour le
    // Défi… Le moteur refuserait le lancement, donc pas de lueur (classe
    // `is-playable`), pas de clic, pas de glisser-déposer.
    if (carte.kind === 'magie' && !rpgSortACibleValide(duel, 'joueur', carte)) return false;
    if (!rpgConditionEmbuscadeRemplie(duel, 'joueur', carte)) return false;
    if (!invocationPossible(duel, 'joueur', carte)) return false;
    if (reponseApresBlocage && !carte.instant) return false;
    if (carte.kind === 'terrain') return monTour && !reponseApresBlocage && !duel.joueur.terrainPose;
    // Une arme sans créature alliée à équiper reste éteinte dans la main —
    // sauf arme vivante (la Lame des ergs), qui fait naître son porteur.
    if (carte.kind === 'arme' && !nombreCorps(duel, duel.joueur) && !carte.armeVivante) return false;
    // La faveur du Kraken : un sort de réponse ou une sorcellerie (jamais un
    // contresort) se lance sans payer son coût de mana tant que l'attente
    // `duel.magieGratuite` est ouverte.
    const lancementGratuit = carte.kind === 'magie' && carte.effet?.type !== 'contresort'
      && duel.magieGratuite?.cote === 'joueur';
    return (reponseApresBlocage ? carte.instant : monTour || (reponseActive && carte.instant))
      && (lancementGratuit || rpgPeutPayer(duel.joueur, carte));
  };
  // La carte peut partir maintenant : payable, avec une cible, et pour une arme
  // avec un porteur. C'est la règle du halo, du clic et du glisser de la main.
  const carteJouable = (carte) => !defausseOuverte && peutJouerCarte(carte)
    && (!carteEstArme(carte) || carte.armeVivante || duel.joueur.creatures.some((c) => !c.mur && rpgArmeCompatible(carte, c) && !rpgEstProtegee(c, cardColors(carte))));
  // Plus rien à jouer, à attaquer ni à activer : « Fin du tour » s'allume.
  const tourEpuise = monTour && !phase && !combatEntrant && !defausseOuverte
    && !(attaqueTousDisponible && !attaqueJouee)
    && !duel.joueur.creatures.some((entite) => rpgPeutActiverCapacite(duel, 'joueur', entite.id)
      || rpgPeutActiverArme(duel, 'joueur', entite.id))
    && !duel.joueur.main.some((carteId) => carteJouable(cardById(carteId)));
  const raisonIndisponible = (carte) => {
    if (!carte || !duel.joueur.main.includes(carte.id)) return null;
    const sansPorteur = carteEstArme(carte) && !carte.armeVivante
      && !duel.joueur.creatures.some(c => !c.mur && rpgArmeCompatible(carte, c) && !rpgEstProtegee(c, cardColors(carte)));
    return raisonCarteIndisponible({
      jouable: defausseOuverte || (peutJouerCarte(carte) && !sansPorteur),
      terminee: Boolean(vainqueur),
      attente: choixManaEssaiOuvert ? 'Choisissez d’abord votre ressource.'
        : retourDeckEnCours || sacrificeEnCours ? 'Terminez ou annulez le coût d’invocation en cours.'
        : duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.siteEnAttente || duel.renfortChoixEnAttente || carteEnVol || sacrificeFx ? 'Terminez d’abord l’action en cours.' : null,
      horsTour: !monTour && !reponseActive,
      phaseIncompatible: reponseApresBlocage && !carte.instant,
      or: duel.joueur.or ?? 0, cout: carte.kind === 'terrain' ? 0 : carte.cost ?? 0,
      gratuite: carte.kind === 'magie' && carte.effet?.type !== 'contresort' && duel.magieGratuite?.cote === 'joueur',
      sansPorteur, sansCible: carte.kind === 'magie' && !rpgSortACibleValide(duel, 'joueur', carte),
      sansPlace: cartePrendUneCase(carte) && duel.modeMana === RPG_MODE_MANA_ESSAI && !casesLibresJoueur(carte).length && !invocationPossible(duel, 'joueur', carte),
      condition: !rpgContreJouable(duel, 'joueur', carte) ? 'Aucune annonce compatible à contrer.'
        : carte.kind === 'terrain' && duel.joueur.terrainPose ? 'Vous avez déjà posé un terrain ce tour.' : null,
    });
  };
  /* L'or de la ligne de Lien dans l'aperçu : le renfort doit être RÉEL
     (l'ancre tient la rangée du joueur) ET la carte prête à partir — les deux
     conditions du filet doré de la main. Tant qu'il en manque une, la phrase
     reste grise : elle dit une promesse, pas un fait. */
  const lienAllumeDansLApercu = (carte) => Boolean(carte?.lien)
    && lienSatisfait(carte, duel.joueur.creatures)
    && peutJouerCarte(carte);
  const aReponseJouableEnMain = Boolean(apercuAnnonceOuvert && duel.joueur.main.some((carteId) => {
    const carte = cardById(carteId);
    return Boolean(carte?.instant && peutJouerCarte(carte));
  }));

  const commencerGlisserCarte = (event, carte) => {
    if (!peutJouerCarte(carte)) {
      event.preventDefault();
      return;
    }
    masquerApercuSurvol();
    carteGlisseeRef.current = carte.id;
    carteOrigineVolRef.current = {
      carteId: carte.id,
      handIndex: Number(event.currentTarget.dataset.handIndex),
    };
    clicApresGlisserRef.current = true;
    event.dataTransfer?.setData('text/plain', carte.id);
    event.dataTransfer?.setData('application/x-bab-el-card', carte.id);
    if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    setCarteGlissee(carte.id);
  };

  const terminerGlisserCarte = () => {
    const carteId = carteGlisseeRef.current;
    carteGlisseeRef.current = null;
    if (carteOrigineVolRef.current?.carteId === carteId) carteOrigineVolRef.current = null;
    setCarteGlissee(null);
    setSurZoneDepot(false);
    setEmplacementSurvole(null);
    window.setTimeout(() => { clicApresGlisserRef.current = false; }, 300);
  };

  const survolerTablePourDepot = (event) => {
    if (!carteGlisseeRef.current) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    setSurZoneDepot(true);
    // Une créature en vol de glisser : la case libre sous le pointeur
    // brille plus fort — c'est elle qui recevra la pose au dépôt.
    if (cartePrendUneCase(cardById(carteGlisseeRef.current))) {
      const survole = emplacementLibreAuPoint(event.clientX, event.clientY);
      setEmplacementSurvole((courant) => (courant === survole ? courant : survole));
    }
  };

  const quitterZoneDepot = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setSurZoneDepot(false);
      setEmplacementSurvole(null);
    }
  };

  const poserTerrain = (carteId) => {
    if (!monTour || reponseApresBlocage) { jouerSfx('erreur'); return; }
    const etatAvantAction = JSON.stringify(duel);
    const res = rpgPoserTerrain(duel, 'joueur', carteId);
    if (res.ok) conserverAnnulation(etatAvantAction);
    else jouerSfx('erreur');
    force();
    // Le Souk est prévenu **après** le rendu du plateau : `noterEvenementDuel`
    // met à jour la bourse, qui vit dans la même page — un état de bourse mis à
    // jour avant `force()` fait passer le rendu du champ en tâche de fond, et la
    // table montre encore l'ancien état juste après le geste (vu par
    // `check:rpg-preview` : `rpgJouerCreature` rendait `ok: true` et la créature
    // n'apparaissait qu'à la macrotâche suivante).
    if (res.ok) {
      noterEvenementDuel({ type: 'carte-jouee', cardId: carteId });
    }
  };

  const engager = (terrainId, couleurChoisie = null) => {
    if (!monTour && !reponseActive) { jouerSfx('erreur'); return; }
    const etatAvantAction = monTour ? JSON.stringify(duel) : null;
    const res = rpgEngagerTerrain(duel, 'joueur', terrainId, couleurChoisie);
    if (res.ok) {
      if (etatAvantAction) conserverAnnulation(etatAvantAction);
      jouerSfx('terrain_tap');
    } else { jouerSfx('erreur'); }
    force();
  };

  const demanderCouleurMana = (event, terrain) => {
    const couleurs = terrainManaColors(terrain.carteId);
    if (!couleurs.length) return;
    if (couleurs.length === 1) {
      engager(terrain.id, couleurs[0]);
      return;
    }
    const tableRect = tableRef.current?.getBoundingClientRect();
    const terrainRect = event.currentTarget.getBoundingClientRect();
    if (!tableRect) return;
    const left = Math.min(tableRect.width - 128, Math.max(128, terrainRect.left + terrainRect.width / 2 - tableRect.left));
    const top = Math.min(tableRect.height - 84, Math.max(82, terrainRect.top - tableRect.top - 72));
    setTerrainManaChoix({ terrainId: terrain.id, nom: cardById(terrain.carteId)?.name ?? 'Terrain', couleurs, left, top });
  };

  const decrireCibleMagie = (carte, cibleId, cibleAllieeId = null) => {
    // Le Défi du Jarl : les deux champions du duel.
    if (carte?.effet?.type === 'combat' && carte.effet?.sourceCible === 'creature-amie') {
      const champion = duel.joueur.creatures.find((entite) => entite.id === cibleAllieeId);
      const adverse = duel.sorcier.creatures.find((entite) => entite.id === cibleId);
      return {
        nom: `${champion?.name ?? 'Votre champion'} se bat avec ${adverse?.name ?? 'la créature adverse'}`,
        illustrationId: champion?.carteId,
        targetPlate: 'sorcier',
        targetIds: [cibleAllieeId, cibleId].filter(Boolean),
      };
    }
    if (cibleId === 'sorcier' || carte.effet?.cible === 'sorcier') {
      return { nom: nomSorcierAdverse, illustrationUrl: portraitSorcierAdverse, targetPlate: 'sorcier', targetIds: [] };
    }
    const entiteEnnemie = duel.sorcier.creatures.find((entite) => entite.id === cibleId);
    if (entiteEnnemie) {
      return { nom: entiteEnnemie.name, illustrationId: entiteEnnemie.carteId, targetPlate: 'sorcier', targetIds: [entiteEnnemie.id] };
    }
    const entiteAlliee = duel.joueur.creatures.find((entite) => entite.id === cibleId);
    if (entiteAlliee) {
      return { nom: entiteAlliee.name, illustrationId: entiteAlliee.carteId, targetPlate: null, targetIds: [entiteAlliee.id] };
    }
    if (carte.effet?.cible === 'toutes-creatures') {
      const tousLesCamps = carte.effet.inclutAllies;
      return {
        nom: tousLesCamps ? 'Toutes les créatures des deux camps' : 'Toutes les créatures adverses',
        targetPlate: tousLesCamps ? null : 'sorcier',
        targetIds: (tousLesCamps ? [...duel.joueur.creatures, ...duel.sorcier.creatures] : duel.sorcier.creatures)
          .map((entite) => entite.id),
      };
    }
    if (carte.effet?.type === 'buff') {
      return {
        nom: 'Toutes vos créatures',
        targetIds: duel.joueur.creatures.map((entite) => entite.id),
      };
    }
    if (carte.effet?.type === 'destruction-totale') {
      return { nom: 'Toutes les créatures des deux camps',
        targetIds: [...duel.joueur.creatures, ...duel.sorcier.creatures].map((entite) => entite.id) };
    }
    if (carte.effet?.type === 'degats' && carte.effet.cible === 'toutes-autres') {
      return { nom: 'Toutes les créatures des deux camps',
        targetIds: [...duel.joueur.creatures, ...duel.sorcier.creatures].map((entite) => entite.id) };
    }
    if (carte.cibles?.includes('soi') || ['soin', 'pioche'].includes(carte.effet?.type)) {
      return { nom: 'Vous', illustrationId: 'salem', targetPlate: 'joueur', targetIds: [] };
    }
    if (carte.effet?.cible === 'creature-amie') return { nom: 'Une créature alliée', targetIds: [] };
    if (carte.effet?.type === 'destruction-arme') return { nom: 'Une créature adverse équipée', targetIds: [] };
    if (carte.effet?.cible === 'creature') return { nom: 'Une créature adverse', targetIds: [] };
    if (carte.effet?.type === 'transfert') return { nom: 'Les deux sorciers', targetPlate: 'sorcier', targetIds: [] };
    if (carte.effet?.type === 'defausse-adverse') return { nom: 'La main du sorcier', targetPlate: 'sorcier', targetIds: [] };
    if (carte.effet?.type === 'defaussePaquet') return { nom: 'Le paquet du sorcier', targetPlate: 'sorcier', targetIds: [] };
    return { nom: 'Le champ de bataille', targetIds: [] };
  };

  // `contre` : la carte est un contresort (joué par le joueur ou par le sorcier)
  // qui défait la carte visée — le bandeau le dit au lieu de « Magie jouée ».
  // `vague` : la promesse d'un sort à écho (le Nuage de cendres) retombe au
  // début du tour suivant de son lanceur — la carte se réaffiche en preview,
  // le son du sort reprend, et le bandeau nomme la vague.
  // `camp` : les deux fiches se posent au milieu du plateau — la vôtre en
  // turquoise, celle du sorcier en rouge, chacune avec son propre minuteur.
  const declencherGelMasse = (carte, camp = 'joueur') => {
    if (!carte) return;
    const id = carte.id;
    const effet = carte.effet;
    const arrivee = carte.arrivee;
    const estMasseGel = (effet?.cible === 'toutes-creatures' && (effet?.gel || effet?.gelChance))
      || (arrivee?.type === 'gel' && arrivee?.cible === 'toutes-creatures')
      || ['verglas', 'brume-du-fjord', 'hurlement-du-blizzard', 'geant-des-banquises', 'valkyrie-des-glaces'].includes(id);
    if (!estMasseGel) return;
    // `inclutAllies` — le vent froid de la Valkyrie des glaces balaie les DEUX
    // camps : le souffle couvre alors toute la table, pas seulement la ligne
    // d’en face (les autres gels de masse restent hostiles à un camp).
    const touteLaTable = Boolean(
      (effet?.cible === 'toutes-creatures' && effet?.inclutAllies)
      || (arrivee?.cible === 'toutes-creatures' && arrivee?.inclutAllies),
    );
    let type = 'verglas';
    if (id === 'brume-du-fjord') type = 'brume';
    else if (id === 'hurlement-du-blizzard') type = 'blizzard';
    else if (id === 'verglas') type = 'verglas';
    else if (id === 'geant-des-banquises') type = 'geant';
    else if (effet?.gelChance) type = 'brume';
    else if (effet?.gel) type = 'verglas';
    else type = 'geant';
    const token = ++sequenceGelMasseRef.current;
    if (timerGelMasseRef.current) window.clearTimeout(timerGelMasseRef.current);
    setGelMasseFx({ type, camp, token, carteId: id, touteLaTable });
    const duree = type === 'brume' ? 2800 : type === 'blizzard' ? 3200 : type === 'geant' ? 3400 : 3000;
    timerGelMasseRef.current = window.setTimeout(() => setGelMasseFx((cur) => (cur?.token === token ? null : cur)), duree);
  };

  const annoncerMagie = (carte, cible, { contre = false, vague = false, sonForce = null, camp = 'joueur' } = {}) => {
    if (contre) {
      jouerSfx('card_countered');
    } else {
      // Un sort ne joue plus le souffle de son élément (`rpgSortAudio.js`) : ni
      // vague d'Eau, ni vent de Braise par-dessus la magie qu'on vient de
      // lancer. Le soin, lui, se fait entendre quand les PV remontent vraiment
      // (`soin_vie`, relevé du journal des soins).
      const son = sonSortAuLancement(carte, { sonForce });
      if (son) jouerSfx(son);
      if (!vague) declencherGelMasse(carte, camp);
    }
    // Chaque camp a sa fiche et son minuteur : deux sorts dans la même seconde
    // ne se volent pas la place.
    const poserFiche = camp === 'sorcier' ? setSortJoueSorcier : setSortJoue;
    const minuteur = camp === 'sorcier' ? timerSortSorcierRef : timerSortRef;
    if (minuteur.current) window.clearTimeout(minuteur.current);
    poserFiche({
      token: ++prochainTokenSortRef.current,
      carteId: carte.id,
      cible: cible ?? { nom: 'Champ de bataille', targetPlate: null, targetIds: [] },
      contre,
      vague,
    });
    // Le sort joué n'ouvre aucune fiche : ses cibles restent éclairées le temps
    // de le lire, et `SpellAnnouncement` le dit aux lecteurs d'écran.
    minuteur.current = window.setTimeout(() => {
      minuteur.current = null;
      poserFiche(null);
    }, 3600);
  };

  /** Le sort du sorcier : même annonce, à son nom. */
  const annoncerMagieSorcier = (carte, cible, options = {}) => {
    if (!carte) return;
    annoncerMagie(carte, cible, { ...options, camp: 'sorcier' });
  };

  // Le sorcier contre une carte du joueur : sa carte de contre s'affiche au
  // milieu du plateau, ciblant la carte défaite. Sans ce bandeau, la carte du
  // joueur disparaissait sans qu'on sache qui l'avait arrêtée ni avec quoi.
  const annoncerContreSorcier = (res) => {
    const contre = cardById(res.carteContre);
    if (!contre) return;
    const contree = cardById(res.carteContree);
    annoncerMagieSorcier(contre, {
      nom: contree?.name ?? 'Votre carte',
      illustrationId: contree?.id,
      targetPlate: null,
      targetIds: [],
    }, { contre: true });
  };

  const lancerMagie = (carteId, cibleId = null, cibleAllieeId = null, zone = null) => {
    const carte = cardById(carteId);
    const cibleEffective = cibleId ?? rpgCibleAuto(duel, 'joueur', carte);
    const cibleDecrite = decrireCibleMagie(carte, cibleEffective, cibleAllieeId ?? cibleAllieeMagie);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    setCibleAllieeMagie(null);
    if (zone) { setZoneSortEnCours(null); setZoneAncre(null); }
    if (modePvp) rpgSyncCompteurEntites(duel);
    const res = rpgLancerMagie(duel, 'joueur', carteId, cibleEffective, cibleAllieeId ?? null,
      zone ? { zone } : null);
    if (modePvp && res.ok) {
      void envoyerIntentionPvp({
        type: 'jouer-carte',
        carteId,
        cibleId: cibleEffective ?? null,
        cibleAllieeId: cibleAllieeId ?? null,
        ...(zone ? { zone: rpgPvpZoneArbitre(zone, pvp?.siege) } : {}),
      });
    }
    // Le sort a-t-il été lancé ? Le Souk n'est prévenu qu'après `force()`.
    let lancee = false;
    if (res.ok && res.contre && res.parIA) {
      // Le sorcier contre la carte du joueur : elle est défaussée, le tour du joueur continue.
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      invaliderAnnulation();
      annoncerContreSorcier(res);
      setCibleEnCours(null);
      force();
      return;
    }
    if (res.ok && res.contre) {
      // Le contre a défait l'annonce du sorcier : il reprend son tour, carte suivante.
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      invaliderAnnulation();
      annoncerMagie(carte, cibleDecrite, { contre: true });
      setCibleEnCours(null);
      signalerTutoriel('contre-lance', { cardId: carteId });
      signalerTutoriel('magie-lancee', { cardId: carteId });
      force();
      if (!modePvp) later(annoncerSuivantSorcier, delaiReflexionSorcier());
      return;
    }
    if (res.ok) {
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions,
        [res.renvoiEntityId]);
      invaliderAnnulation();
      annoncerMagie(carte, cibleDecrite, {
        sonForce: res.renvoiMain ? 'creature_return' : null,
      });
      setCibleEnCours(null);
      signalerTutoriel('magie-lancee', { cardId: carteId });
      lancee = true;
      if (reponseActive && combatEntrant?.coteAttaquant === 'joueur') {
        const attaquantsVivants = combatEntrant.attaquants
          .filter((id) => duel.joueur.creatures.some((entite) => entite.id === id));
        if (!attaquantsVivants.length) {
          rpgFermerFenetreReponse(duel);
          setCombatEntrant(null);
        } else {
          const attaquantsVivantsSet = new Set(attaquantsVivants);
          const bloqueursVivants = new Set(duel.sorcier.creatures
            .filter((entite) => !entite.attaquee)
            .map((entite) => entite.id));
          const blocages = Object.fromEntries(attaquantsVivants.map((id) => [
            id,
            (combatEntrant.blocages[id] ?? []).filter((bloqueurId) => bloqueursVivants.has(bloqueurId)),
          ]));
          const attaquantsBloques = combatEntrant.attaquantsBloques
            ?? combatEntrant.attaquants.filter((id) => combatEntrant.blocages[id]?.length);
          setCombatEntrant((courant) => courant && ({
            ...courant,
            attaquants: attaquantsVivants,
            blocages,
            attaquantsBloques: attaquantsBloques.filter((id) => attaquantsVivantsSet.has(id)),
            repartitions: recalculerRepartitions(attaquantsVivants, blocages, 'joueur'),
          }));
        }
      } else if (reponseActive && combatEntrant) {
        const vainqueurApresSort = rpgVainqueur(duel);
        if (vainqueurApresSort) {
          rpgFermerFenetreReponse(duel);
          setCombatEntrant(null);
        } else {
          const attaquantsVivants = combatEntrant.attaquants
            .filter((id) => duel.sorcier.creatures.some((entite) => entite.id === id));
          if (!attaquantsVivants.length && !modePvp) {
            rpgFermerFenetreReponse(duel);
            setCombatEntrant(null);
            apresCombatSorcier();
          } else if (attaquantsVivants.length) {
            const vivants = new Set(attaquantsVivants);
            const bloqueursVivants = new Set(duel.joueur.creatures
              .filter((entite) => !entite.attaquee)
              .map((entite) => entite.id));
            setCombatEntrant((courant) => {
              if (!courant) return courant;
              // Un bloqueur abattu par la riposte quitte aussi les affectations :
              // gardé dans `blocages`, sa part figée dans `repartitions` ferait
              // rejeter le partage par l'arbitre (clé inconnue dans la saisie).
              const blocagesVivants = Object.fromEntries(Object.entries(courant.blocages)
                .filter(([id]) => vivants.has(id))
                .map(([id, idsBloqueurs]) => [id, (idsBloqueurs ?? []).filter((bloqueurId) => bloqueursVivants.has(bloqueurId))]));
              return {
                ...courant,
                attaquants: attaquantsVivants,
                blocages: blocagesVivants,
                repartitions: recalculerRepartitions(attaquantsVivants, blocagesVivants, 'sorcier'),
              };
            });
          }
        }
      }
    }
    force();
    // Le Souk est prévenu **après** le rendu du plateau : `noterEvenementDuel`
    // met à jour la bourse, qui vit dans la même page — un état de bourse mis à
    // jour avant `force()` fait passer le rendu du champ en tâche de fond, et la
    // table montre encore l'ancien état juste après le geste (vu par
    // `check:rpg-preview` : `rpgJouerCreature` rendait `ok: true` et la créature
    // n'apparaissait qu'à la macrotâche suivante).
    if (lancee) {
      noterEvenementDuel({ type: 'magie-lancee', cardId: carteId });
      noterEvenementDuel({ type: 'carte-jouee', cardId: carteId });
    }
  };

  /**
   * La pose d'une créature ou d'un héros, une fois la carte arrivée au bout de
   * son vol.
   *
   * **L'arrivée qui désigne sa cible se choisit sur la table** : la créature
   * entre en jeu ici (`cibleDifferee`), et la désignation ne s'ouvre
   * qu'ensuite — le moteur retient ce qu'il reste à désigner
   * (`duel.arriveeEnAttente`), la page allume les cibles légales, et le clic
   * referme l'attente (`resoudreCible`). Une arrivée qui ne désigne rien —
   * pioche, jetons, dégâts de zone — se résout avec la pose, comme avant.
   */
  const finaliserPoseCreature = (carteId, sacrificeIds = null, emplacement = null, retourDeck = null) => {
    const carte = cardById(carteId);
    let remplacerSiteId = null;
    if (carte?.kind === 'site' && !duel.moba) {
      if (limiteTourSite(duel, carte, 'joueur')) { jouerSfx('erreur'); force(); return; }
      const precedent = duel.joueur.creatures.find((entite) => cardById(entite.carteId)?.kind === 'site'
        && Boolean(cardById(entite.carteId)?.structure) === Boolean(carte.structure));
      if (precedent) {
        const famille = carte.structure ? 'la structure' : 'le site légendaire';
        if (!window.confirm(`Remplacer ${famille} actuel(le) par « ${carte.name} » ? L'ancien monument rejoindra le cimetière.`)) return;
        remplacerSiteId = precedent.id;
      }
    }
    // Le joueur a pu préférer l'invocation **normale** à l'Invocation spéciale :
    // la référence retient alors `normale`, et le moteur ne réclame plus la
    // carte exigée par la condition de la spéciale (le Sabre maudit de Tojiro).
    const choixCoutEnregistre = choixCoutRef.current?.carteId === carteId ? choixCoutRef.current : null;
    const choixCoutInvocation = choixCoutEnregistre?.choix ?? null;
    const invocationNormale = Boolean(choixCoutEnregistre?.normale);
    choixCoutRef.current = null;
    const zoneArrivee = zoneArriveeRef.current?.carteId === carteId ? zoneArriveeRef.current.zone : null;
    zoneArriveeRef.current = null;
    carteCibleeHandIndexRef.current = null;
    setSacrificeEnCours(null);
    setSacrificesChoisis([]);
    setPoseEnCours(null);
    const etatAvantAction = JSON.stringify(duel);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    // Le prix d'une invocation ordinaire : des cartes de la main remises dans
    // le deck. Les clés `id#index` (piles d'exemplaires identiques) redeviennent
    // des ids — le moteur retire ces exemplaires de la main.
    const retourIds = Array.isArray(retourDeck) && retourDeck.length
      ? retourDeck.map((cle) => String(cle).split('#')[0]) : null;
    const res = rpgJouerCreature(duel, 'joueur', carteId, null, {
      cibleDifferee: true,
      attaquants: combatEntrant?.coteAttaquant === 'sorcier' ? combatEntrant.attaquants : [],
      sacrificeIds,
      retourIds,
      choixCoutInvocation,
      invocationNormale,
      emplacement: Number.isInteger(emplacement) ? emplacement : null,
      remplacerSiteId,
      zone: zoneArrivee,
    });
    if (modePvp && res.ok) {
      void envoyerIntentionPvp({
        type: 'jouer-carte',
        carteId,
        cibleDifferee: true,
        sacrificeIds: sacrificeIds ?? null,
        retourIds: retourIds ?? null,
        choixCoutInvocation,
        invocationNormale,
        emplacement: Number.isInteger(emplacement) ? emplacement : null,
        remplacerSiteId,
        ...(zoneArrivee ? { zone: rpgPvpZoneArbitre(zoneArrivee, pvp?.siege) } : {}),
      });
    }
    if (res.ok && res.contre && res.parIA) {
      // Le sorcier contre la créature : elle n'entre pas en jeu — sa voix,
      // partie avec le vol, se tait au lieu de parler dans le vide.
      retirerVoixArrivee(carteId);
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      annoncerContreSorcier(res);
    } else if (res.ok) {
      // Filet : une arrivée sans vol (leçon, disposition réduite, effet) est
      // annoncée ici, juste avant que la table ne peigne la créature.
      annoncerVoixArrivee(carteId);
      // Une arrivée qui pioche ou fouille le deck a déjà montré/déplacé des
      // cartes : la pose devient irréversible, comme un sort résolu.
      if ((!modePvp && duel.tour !== 'joueur') || (arriveeConsulteDeck(carte) && !res.arriveeEnAttente)) invaliderAnnulation();
      else conserverAnnulation(etatAvantAction);
      // La créature sacrifiée a déjà eu son animation de déchirement : pas de
      // second fantôme de destruction pour elle.
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions, [],
        res.sacrificeIds ?? (res.sacrificeId ? [res.sacrificeId] : []));
      // Une arrivée qui désigne encore sa cible ne sonne pas ici : sa flamme
      // (ou son tonnerre) appartient au geste qui blesse, et part au clic qui
      // désigne la victime (`resoudreCible`, `rpgArriveeAudio.js`). La Tour de
      // Braise ne brûle donc plus avant que le joueur ait choisi la créature
      // qui prend le dégât.
      const sonArrivee = sonArriveeAuPose(carte, { arriveeEnAttente: Boolean(res.arriveeEnAttente) });
      if (sonArrivee) jouerSfx(sonArrivee);
      // Le filtre inclut aussi le vent d’arrivée de la Valkyrie (sans gel).
      declencherGelMasse(carte, 'joueur');
      signalerTutoriel('creature-jouee', { cardId: carteId, entiteId: res.entite?.id });
      // La créature attend sa victime : la table s'allume, la main est close.
      if (res.arriveeEnAttente) setCibleEnCours(carteId);
    }
    force();
    // Le Souk est prévenu **après** le rendu du plateau : `noterEvenementDuel`
    // met à jour la bourse, qui vit dans la même page — un état de bourse mis à
    // jour avant `force()` fait passer le rendu du champ en tâche de fond, et la
    // table montre encore l'ancien état juste après le geste (vu par
    // `check:rpg-preview` : `rpgJouerCreature` rendait `ok: true` et la créature
    // n'apparaissait qu'à la macrotâche suivante).
    if (res.ok && !(res.contre && res.parIA)) {
      noterEvenementDuel({ type: 'creature-invoquee', cardId: carteId });
      noterEvenementDuel({ type: 'carte-jouee', cardId: carteId });
    } else if (!res.ok) {
      // Pose refusée : rien n'est entré, aucune voix ne doit rester en attente.
      retirerVoixArrivee(carteId);
    }
  };

  /** Ouvre le choix de la rangée visée par l'arrivée, avant tout paiement.
   * Rend `true` si la pose doit attendre ce choix ; `suite` la reprend. Un
   * camp adverse vide n'a pas de rangée à viser : on ne demande rien. */
  const demanderRangeeArrivee = (carte, suite) => {
    if (duel.moba || !arriveeChoisitRangee(carte) || zoneArriveeRef.current?.carteId === carte.id
      || !nombreCorps(duel, duel.sorcier)) return false;
    suitePoseZoneRef.current = { carteId: carte.id, suite };
    setCibleEnCours(null);
    setActivationZoneSource(null);
    setZoneAncre(null);
    setZoneSortEnCours(carte.id);
    jouerSfx('select');
    force();
    return true;
  };

  /** « Annuler » rend la main sans rien payer. */
  const annulerSacrifice = () => {
    setRetourDeckEnCours(null);
    setRetourDeckEnCours(null);
    setRetourDeckChoisis([]);
    setSacrificeEnCours(null);
    setSacrificesChoisis([]);
    jouerSfx('annuler');
    force();
  };
  /** Le prix est choisi dans la main : « Valider » remet ces cartes dans le
   * deck et pose la créature, sans fenêtre ni animation de déchirement. */
  const confirmerRetourDeck = () => {
    const demande = retourDeckEnCours;
    if (!demande) return;
    const carte = cardById(demande.carteId);
    const nombre = retoursAuDeckInvocation(carte, duel, 'joueur', false, demande.normale ? false : undefined);
    const choix = [...new Set(retourDeckChoisis)].slice(0, nombre);
    if (choix.length !== nombre) {
      jouerSfx('erreur');
      force();
      return;
    }
    setRetourDeckEnCours(null);
    setRetourDeckChoisis([]);
    const poser = () => finaliserPoseCreature(demande.carteId, null, demande.emplacement ?? null, choix);
    if (!demanderRangeeArrivee(carte, poser)) poser();
  };
  /** Cliquer une carte de la main pendant le prix : elle se coche (ou se
   * décoche). Seules les natures acceptées par la fiche sont proposées. */
  const basculerRetourDeck = (carteId, handIndex) => {
    const demande = retourDeckEnCours;
    if (!demande || carteId === demande.carteId) return false;
    const cartePrix = cardById(demande.carteId);
    const nombre = retoursAuDeckInvocation(cartePrix, duel, 'joueur', false, demande.normale ? false : undefined);
    if (!retourDeckAdmissible(carteId, cartePrix)) {
      jouerSfx('erreur');
      force();
      return true;
    }
    setRetourDeckChoisis((courant) => {
      const cle = Number.isInteger(handIndex) ? `${carteId}#${handIndex}` : carteId;
      if (courant.includes(cle)) return courant.filter((x) => x !== cle);
      if (courant.length >= nombre) return [...courant.slice(1), cle];
      return [...courant, cle];
    });
    jouerSfx('select');
    force();
    return true;
  };
  /** La créature à sacrifier est désignée : sa carte se déchire à sa place,
   * PUIS seulement la nouvelle créature est posée dans l'emplacement libéré
   * (le moteur sacrifie et pose d'un seul geste, à ce moment-là). */
  const commencerRituelSacrifice = (carteId, choisis, depuisReserve = false) => {
    const champ = prendreInstantaneChamp();
    const token = ++sequenceAnimationRef.current;
    const victimes = choisis.map(id => champ.find(carte => carte.entityId === id)).filter(Boolean)
      .map(carte => ({ ...carte, effectId: `invocation-${token}-${carte.entityId}` }));
    setSacrificeEnCours(null);
    setSacrificesChoisis([]);
    sacrificeEnCoursRef.current = { carteId, sacrificeIds: choisis, token, depuisReserve,
      attendus: victimes.map(v => v.effectId), termines: new Set(), finPlanifiee: false };
    setSacrificeFx({ victimes, token });
    jouerSfx('destruction');
    // Le cercle dure plus longtemps que la déchirure. La pose attend sa fin,
    // puis une courte pause. Filet pour mouvement réduit / animationend absent.
    const duree = animationsReduites() ? SACRIFICE_ANIMATION.reduit
      : dureeAnimation(SACRIFICE_ANIMATION.cercle + SACRIFICE_ANIMATION.pause + SACRIFICE_ANIMATION.secours);
    later(() => terminerPoseSacrifice(token), duree);
    force();
  };

  const dechirerEtPoser = (entite) => {
    const carteId = sacrificeEnCours;
    if (!carteId || sacrificeEnCoursRef.current) return;
    const choisis = sacrificesChoisis.includes(entite.id)
      ? sacrificesChoisis.filter(id => id !== entite.id) : [...sacrificesChoisis, entite.id];
    setSacrificesChoisis(choisis);
    if (choisis.length < sacrificesInvocation(cardById(carteId), duel, 'joueur')) {
      jouerSfx('select');
      return;
    }
    commencerRituelSacrifice(carteId, choisis);
  };

  const terminerPoseSacrifice = (token) => {
    const enCours = sacrificeEnCoursRef.current;
    if (!enCours || enCours.token !== token) return;
    sacrificeEnCoursRef.current = null;
    if (enCours.cote === 'sorcier') {
      // Le paiement, la pose et tous leurs effets arrivent ensemble, après le
      // dernier cercle : aucune cible ne change pendant le rituel ni le vol.
      const poser = () => { setSacrificeFx(null); enCours.resoudre(); };
      setSacrificeFx((courant) => courant?.token === token ? { ...courant, phase: 'vol' } : courant);
      if (!demarrerVolAdverse(enCours.carteId, poser, enCours.sacrificeIds)) poser();
      return;
    }
    // Le moteur ne paie le sacrifice qu'à l'atterrissage. Retirer les effets
    // du rituel, mais garder les victimes masquées pendant le vol : elles
    // existent encore dans le modèle et reparaîtraient sinon brièvement.
    setSacrificeFx((courant) => courant?.token === token ? { ...courant, phase: 'vol' } : courant);
    const poserApresRituel = () => {
      finaliserPoseCreature(enCours.carteId, enCours.sacrificeIds);
      // En cas de pose refusée aussi, les victimes redeviennent visibles.
      setSacrificeFx((courant) => courant?.token === token ? null : courant);
    };
    // La carte reste en main pendant le rituel. Une fois celui-ci achevé,
    // elle effectue le même vol qu'une pose ordinaire avant le paiement réel.
    // L'Ascension vient de la réserve, pas de la main : elle se pose directement.
    const carte = cardById(enCours.carteId);
    const source = !enCours.depuisReserve && [...(tableRef.current?.querySelectorAll('.rpg-hand__card') ?? [])]
      .find((element) => element.dataset.cardId === enCours.carteId);
    const index = source ? Number(source.dataset.handIndex) : null;
    // La victime vole vers **sa** case — celle qu'elle occupait vraiment. Une
    // victime qui avait percé se tenait chez le sorcier : le vol vise alors la
    // rangée du joueur sans case précise (la nouvelle créature, elle, prend sa
    // place chez l'adversaire — c'est le moteur qui la pose là).
    const victimeRituel = (duel.joueur.creatures ?? []).find((entite) => entite.id === enCours.sacrificeIds[0]) ?? null;
    const positionVictime = victimeRituel && duel.modeMana === RPG_MODE_MANA_ESSAI
      ? positionDe(victimeRituel, 'joueur') : null;
    const caseVictime = positionVictime?.camp === 'joueur' ? positionVictime.index : -1;
    if (carte && source && Number.isInteger(index) && index >= 0 && !animationsReduites()) {
      demarrerVolCarte(carte, index, poserApresRituel, caseVictime >= 0 ? caseVictime : null, { voixALaPose: true, sansIds: enCours.sacrificeIds });
    } else {
      poserApresRituel();
    }
    force();
  };
  const terminerCercleSacrifice = (effectId) => {
    const enCours = sacrificeEnCoursRef.current;
    if (!enCours || !enCours.attendus.includes(effectId) || enCours.finPlanifiee) return;
    enCours.termines.add(effectId);
    if (enCours.termines.size !== enCours.attendus.length) return;
    enCours.finPlanifiee = true;
    const token = enCours.token;
    later(() => terminerPoseSacrifice(token), dureeAnimation(SACRIFICE_ANIMATION.pause));
  };

  const equiperArme = (carteId, cibleId) => {
    const etatAvantAction = JSON.stringify(duel);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    const res = rpgJouerArme(duel, 'joueur', carteId, cibleId);
    if (modePvp && res.ok) {
      void envoyerIntentionPvp({ type: 'jouer-carte', carteId, cibleId: cibleId ?? null });
    }
    if (res.ok && res.contre && res.parIA) {
      // Le sorcier contre l'arme : elle part au cimetière sans être portée.
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      invaliderAnnulation();
      annoncerContreSorcier(res);
    } else if (res.ok) {
      conserverAnnulation(etatAvantAction);
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      signalerTutoriel('arme-equipee', { cardId: carteId, entiteId: cibleId });
      // Le Grappin d'abordage : l'attachement ouvre une désignation de prize
      // (`duel.arriveeEnAttente.abordage`) — la table adverse s'allume sur
      // les créatures prisables, la carte reste en réserve le temps du clic.
      if (duel.arriveeEnAttente?.cote === 'joueur' && Number.isFinite(duel.arriveeEnAttente?.abordage)) {
        setCibleEnCours(carteId);
      }
    } else {
      jouerSfx('erreur');
    }
    force();
    // Le Souk est prévenu **après** le rendu du plateau : `noterEvenementDuel`
    // met à jour la bourse, qui vit dans la même page — un état de bourse mis à
    // jour avant `force()` fait passer le rendu du champ en tâche de fond, et la
    // table montre encore l'ancien état juste après le geste (vu par
    // `check:rpg-preview` : `rpgJouerCreature` rendait `ok: true` et la créature
    // n'apparaissait qu'à la macrotâche suivante).
    if (res.ok && !(res.contre && res.parIA)) {
      noterEvenementDuel({ type: 'arme-jouee', cardId: carteId });
      noterEvenementDuel({ type: 'carte-jouee', cardId: carteId });
    }
  };

  /** Capacité activée d'une arme portée (le Bâton des citernes, et les trois
   *  modes de la Jitte d’Amayas payés en compteurs de sable) : même patron que
   *  les autres actions payées — instantané d'annulation pris avant, animation
   *  du champ après. Un mode qui désigne une proie (le Trait de sable) ne se
   *  résout pas tout de suite : il attend le clic sur la créature adverse. */
  const activerArmePorteur = (entite, mode = null) => {
    if (!monTour || phase || combatEntrant || cibleEnCours || sacrificeEnCours) { jouerSfx('erreur'); return; }
    const activation = armeById(entite.arme.carteId)?.activation;
    if (mode?.effet?.type === 'degats' || activation?.cible) {
      if (activation?.cible ? !rpgCiblesArmeLegales(duel, 'joueur', entite.id).length : !duel.sorcier.creatures.some((cible) => !rpgEstProtegee(cible, cardColors(armeById(entite.arme.carteId))))) {
        jouerSfx('erreur');
        force();
        return;
      }
      // Déjà en désignation sur la même arme ? Le second clic annule.
      if (cibleArmeEnCours?.entiteId === entite.id && cibleArmeEnCours?.mode === (mode?.id ?? null)) {
        setCibleArmeEnCours(null);
        jouerSfx('annuler');
        force();
        return;
      }
      setCibleArmeEnCours({ entiteId: entite.id, armeId: entite.arme.carteId, mode: mode?.id ?? null });
      jouerSfx('select');
      force();
      return;
    }
    const etatAvantAction = JSON.stringify(duel);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    const options = { mode: mode?.id ?? null };
    const res = rpgActiverArme(duel, 'joueur', entite.id, options);
    if (res.ok) {
      if (modePvp) void envoyerIntentionPvp({ type: 'activer', arme: true, entiteId: entite.id, options });
      conserverAnnulation(etatAvantAction);
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      jouerSfx('apparition');
    } else {
      jouerSfx('erreur');
    }
    force();
  };

  const actionsArmePourCreature = (entite) => {
    const arme = armeById(entite.arme?.carteId ?? '');
    if (!arme?.activation || !monTour || phase || combatEntrant || cibleEnCours || defausseOuverte) return [];
    const disponible = rpgPeutActiverArme(duel, 'joueur', entite.id);
    const prix = arme.activation.compteurs ? `${arme.activation.compteurs} compteur(s) de sable` : arme.activation.cout ? `${arme.activation.cout} or` : 'gratuit';
    return rpgModesArme(duel, 'joueur', entite.id).map((mode, index) => ({
      id: mode.id ?? `${arme.id}-${index}`,
      label: `Activer l’effet de l’arme ${arme.name}${mode.label ? ` : ${mode.label}` : ''}`,
      description: `${mode.description ?? arme.text} — ${prix}`,
      disabled: !disponible,
      onActiver: () => { setMenuEffetEntiteId(null); activerArmePorteur(entite, mode.id ? mode : null); },
    }));
  };

  /** La proie d'un mode d'arme est désignée : le Trait de sable tombe. */
  const resoudreActivationArme = (entite) => {
    const { entiteId, mode } = cibleArmeEnCours ?? {};
    const porteur = duel.joueur.creatures.find((candidate) => candidate.id === entiteId);
    if (!porteur) { jouerSfx('erreur'); force(); return; }
    const etatAvantAction = JSON.stringify(duel);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    const options = { mode, cibleId: entite.id };
    const res = rpgActiverArme(duel, 'joueur', porteur.id, options);
    if (res.ok) {
      setCibleArmeEnCours(null);
      if (modePvp) void envoyerIntentionPvp({ type: 'activer', arme: true, entiteId: porteur.id, options });
      conserverAnnulation(etatAvantAction);
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      jouerSfx('player_attack_hit');
    } else {
      jouerSfx('erreur');
    }
    force();
  };

  const poserCarte = (carteId, emplacement = null) => {
    const carte = cardById(carteId);
    const peutRepondre = reponseActive && carte.instant;
    if (reponseApresBlocage && !carte.instant && !peutRepondre) return;
    if (!monTour && !peutRepondre) return;
    if (carte.kind === 'arme') {
      signalerTutoriel('arme-choisie', { cardId: carteId });
      // Sans porteur compatible, une arme vivante crée le sien, même si
      // les seules alliées sont des Murs ou des créatures à distance.
      if (!duel.joueur.creatures.some((c) => !c.mur && rpgArmeCompatible(carte, c) && !rpgEstProtegee(c, cardColors(carte)))) {
        if (!carte.armeVivante) { jouerSfx('erreur'); force(); return; }
        equiperArme(carteId, null);
        return;
      }
      setCibleEnCours(carteId);
      force();
      return;
    }
    if (carte.kind === 'magie') {
      signalerTutoriel('magie-choisie', { cardId: carteId });
      // Un sort de masse demande sa **zone** avant de partir : le champ devient
      // une grille de cases bleues, la première désigne l'ancre, la seconde
      // confirme (voir `validerZoneSort`). Le MOBA garde ses voies : chez lui,
      // la carte se lance comme avant.
      const formeZone = duel.moba ? null : zoneFormeCarte(carteId);
      if (formeZone) {
        setCibleEnCours(null);
        setZoneAncre(null);
        setZoneSortEnCours(carteId);
        jouerSfx('select');
        force();
        return;
      }
      const cible = targetMode(carte, lienSatisfait(carte, duel.joueur.creatures));
      if (cible) {
        setCibleAllieeMagie(null);
        // Même verdict que le halo de la main (`rpgSortACibleValide`, via
        // `peutJouerCarte`) : sans cible légale — protégée, insaisissable par
        // les sorts, ou champion manquant pour le Défi du Jarl — la
        // désignation ne s'ouvre pas.
        if (rpgSortACibleValide(duel, 'joueur', carte)) setCibleEnCours(carteId);
        force();
        return;
      }
      lancerMagie(carteId);
      return;
    }
    // Une créature : elle se **pose d'abord**, son arrivée ciblée se désigne
    // ensuite sur la table (voir `finaliserPoseCreature`). Le vol, lui, a déjà
    // eu lieu : `jouerCarteDepuisMain` ne rappelle `poserCarte` qu'une fois la
    // carte arrivée au bout de son animation — on n'en relance donc pas une
    // seconde, la pose se termine ici.
    if (!monTour && !peutRepondre) return;
    if (demanderRangeeArrivee(carte, () => poserCarte(carteId, emplacement))) return;
    // Le coût de la carte exige une ou deux victimes avant la pose — la carte reste en main, la table s'allume, et le clic sur la
    // victime termine la pose (`finaliserPoseCreature`, avec son sacrifice).
    const invocationNormalePose = Boolean(choixCoutRef.current?.carteId === carteId && choixCoutRef.current.normale);
    const nombreSacrificesPose = sacrificesInvocation(carte, duel, 'joueur', false, invocationNormalePose ? false : undefined);
    if (nombreSacrificesPose > 0) {
      if (!invocationPossible(duel, 'joueur', carte, false, invocationNormalePose ? false : undefined)) { jouerSfx('erreur'); return; }
      setSacrificesChoisis([]);
      setSacrificeEnCours(carteId);
      jouerSfx('select');
      force();
      return;
    }
    finaliserPoseCreature(carteId, null, emplacement);
  };

  /** Une carte qui prend une des cinq cases du champ quand on la joue. */
  const cartePrendUneCase = (carte) => carte?.kind === 'creature' || carte?.kind === 'hero' || carte?.kind === 'site';

  /** Les numéros des cases encore libres de la ligne de cette carte (les cinq
   *  du front pour un corps à corps ou un Défenseur, celles du fond pour un
   *  tireur — `caseChoisissable`). Le joueur y choisit la **colonne** ; la
   *  ligne vient de la fiche, et reste aussi la case par défaut quand personne
   *  ne choisit. */
  const casesLibresJoueur = (carte = null) => {
    if (duel.modeMana !== RPG_MODE_MANA_ESSAI) return [];
    const toutes = ['front', 'fond'].flatMap((ligne) => rpgCasesPose(duel, 'joueur', ligne));
    const prises = new Set(toutes.filter((c) => c.occupant).map((c) => c.index));
    const largeur = largeurCarteDuel(duel, carte);
    return toutes.map((c) => c.index).filter((index) => {
      const cases = casesEmpreinte(index, largeur);
      return cases && cases.every((i) => !prises.has(i)) && (!carte || caseChoisissable(carte, index));
    });
  };

  /**
   * Jouer une carte de la main. `emplacement` dit qui a choisi la case d'une
   * créature : `undefined` (clic, touche 1 à 5) ouvre le choix sur la table —
   * les cases libres s'allument, `choisirEmplacement` termine la pose ;
   * un numéro (glisser-déposer sur une case) pose directement là ; `null`
   * (dépôt ailleurs sur la table, leçon du tutoriel, une seule case libre)
   * garde la première case libre, comme avant.
   */
  const jouerCarteDepuisMain = (carteId, handIndex = null, emplacement = undefined) => {
    const carte = cardById(carteId);
    if (carteEnVol || sacrificeEnCours) return;
    // Une autre carte jouée referme la zone qui attendait son ancre : on ne
    // laisse jamais une désignation orpheline derrière soi.
    if (zoneSortEnCours && (activationZoneSource || zoneSortEnCours !== carteId)) {
      setZoneSortEnCours(null);
      setActivationZoneSource(null);
      setZoneAncre(null);
    }
    if (!carte || !duel.joueur.main.includes(carteId)) return;
    if (tutorielActif && etapeTutorielIdRef.current) {
      const etape = etapesTutoriel.find((step) => step.id === etapeTutorielIdRef.current);
      if (etape?.kind !== 'action' || !etape.cardId || etape.cardId !== carteId) {
        jouerSfx('erreur');
        force();
        return;
      }
    }
    if (!peutJouerCarte(carte)) {
      jouerSfx('erreur');
      force();
      return;
    }
    if (carte.kind !== 'terrain') { unlockSfx(); }
    if (choixCoutRef.current?.carteId !== carteId) choixCoutRef.current = null;
    // Invocation normale choisie dans la fenêtre du coût spécial : elle paie le
    // prix imprimé, même quand la condition de la spéciale est remplie.
    const invocationNormale = Boolean(choixCoutRef.current?.normale);
    const nombreRetoursCarte = retoursAuDeckInvocation(carte, duel, 'joueur', false, invocationNormale ? false : undefined);
    if (MOBA_EMBUSCADES_IMPRIMEES[carteId]?.cout && rpgInvocationSpecialeSurSonTour(duel, 'joueur', carte)
      && !choixCoutRef.current) {
      setChoixCoutDemande({ carteId, handIndex, emplacement });
      return;
    }
    const index = Number.isInteger(handIndex) && duel.joueur.main[handIndex] === carteId
      ? handIndex : duel.joueur.main.indexOf(carteId);
    // Une pose attendait sa case : recliquer la même carte y renonce (rien
    // n'a été payé) ; jouer une autre carte referme l'attente au passage.
    if (poseEnCours) {
      const memeCarte = poseEnCours.carteId === carteId && poseEnCours.handIndex === index;
      setPoseEnCours(null);
      if (memeCarte && emplacement === undefined) {
        choixCoutRef.current = null;
        jouerSfx('annuler');
        force();
        return;
      }
    }
    // Prix d'invocation : on choisit **directement dans la main** les cartes à
    // remettre dans le deck — aucune fenêtre, aucun paiement avant validation.
    if (nombreRetoursCarte > 0 && !sacrificeEnCoursRef.current) {
      if (!retourDeckPossible(duel, 'joueur', carte, nombreRetoursCarte)) {
        jouerSfx('erreur');
        force();
        return;
      }
      setRetourDeckEnCours({ carteId, handIndex: index, normale: invocationNormale, emplacement: null });
      setRetourDeckChoisis([]);
      jouerSfx('select');
      force();
      return;
    }
    if (carte.kind === 'terrain') {
      demarrerVolCarte(carte, index, () => poserTerrain(carteId));
    } else if (carte.kind === 'magie') {
      poserCarte(carteId);
    } else if (carte.kind === 'arme') {
      carteCibleeHandIndexRef.current = index;
      poserCarte(carteId);
    } else {
      // Aucun emplacement n'est choisi à la main : la créature rejoint
      // automatiquement son groupe (mêlée ou distance), centré sur le champ.
      // L'index logique reste interne au moteur pour conserver les règles de
      // portée, mais ni le clic ni le glisser ne demandent une case précise.
      // La rangée visée se choisit avant l'envol : la carte reste en main d'ici là.
      if (demanderRangeeArrivee(carte, () => jouerCarteDepuisMain(carteId, handIndex, emplacement))) return;
      demarrerVolCarte(carte, index, () => poserCarte(carteId, null), null);
    }
  };

  /** Ce camp peut-il recevoir la zone en cours ? Une vague hostile ne se pose
   * que chez l'adversaire, un soin que chez soi, un effet symétrique partout. */
  const campZoneSortPermis = (camp) => {
    if (!zoneSortEnCours) return false;
    const source = activationZoneSource && duel.joueur.creatures.find((entite) => entite.id === activationZoneSource);
    const carte = cardById(source ? source.carteId : zoneSortEnCours);
    const effet = source ? rpgCarteEvolution(carte, source)?.activation?.effet : carte?.effet ?? carte?.arrivee;
    const impose = campDeZoneImpose(effet, 'joueur');
    return !impose || impose === camp;
  };

  /**
   * **La zone d'un sort.** Le clic sur une case du champ pose l'ancre — la
   * rangée ou le carré que le sort couvrira. Un second clic la
   * déplace (on ne valide pas par erreur en visant mal) ; la validation passe
   * par « Lancer » dans le bandeau, ou par un clic sur la case déjà ancrée.
   */
  const choisirZoneSort = (camp, index) => {
    const forme = zoneFormeCarte(zoneSortEnCours);
    if (!forme || !campZoneSortPermis(camp)) return;
    const zone = zoneDepuisAncre(forme, camp, index);
    if (!zone) return;
    const dejaLa = zoneAncre
      && JSON.stringify([zoneAncre.forme, zoneAncre.camp ?? null, zoneAncre.ligne ?? null, zoneAncre.colonne ?? null])
        === JSON.stringify([zone.forme, zone.camp ?? null, zone.ligne ?? null, zone.colonne ?? null]);
    setZoneAncre(zone);
    jouerSfx('select');
    if (dejaLa) { validerZoneSort(zone); return; }
    force();
  };

  /**
   * Le sort part avec sa zone : la carte quitte la main, le champ s'éteint.
   * Sans ancre posée, le moteur prend la zone la plus rentable
   * (`meilleureZone`) — le sort reste donc lançable même si le joueur valide
   * sans avoir désigné, et le journal dit alors quelle zone a été couverte.
   */
  const validerZoneSort = (zone = zoneAncre) => {
    const carteId = zoneSortEnCours;
    if (!carteId) return;
    const sourceId = activationZoneSource;
    setZoneSortEnCours(null);
    setActivationZoneSource(null);
    setZoneAncre(null);
    const pose = suitePoseZoneRef.current;
    suitePoseZoneRef.current = null;
    if (!sourceId && pose?.carteId === carteId) {
      // Valider sans ancre laisse le moteur viser la rangée la plus rentable.
      zoneArriveeRef.current = { carteId, zone: zone ?? null };
      pose.suite();
      return;
    }
    if (!sourceId) { lancerMagie(carteId, null, null, zone ?? null); return; }
    const etatAvantAction = JSON.stringify(duel);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    const res = rpgActiverCapacite(duel, 'joueur', sourceId, null, { zone: zone ?? null, differerResolution: !modePvp });
    if (res.ok) {
      // L'invité voit son siège comme « joueur », alors que l'arbitre le
      // connaît comme « sorcier » : convertir le camp de l'ancre uniquement.
      const zoneArbitre = rpgPvpZoneArbitre(zone, pvp?.siege);
      if (modePvp) void envoyerIntentionPvp({ type: 'activer', capacite: true, entiteId: sourceId, zone: zoneArbitre ?? null });
      conserverAnnulation(etatAvantAction);
      if (res.activationDifferee) activationDiffereeRef.current = { duel, avant: champAvantAction, debut: debutJournalDestructions, flashId: duel.flashCarteSeq, vu: false, son: 'sort' };
      else animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
    }
    if (!res.activationDifferee) jouerSfx(res.ok ? 'sort' : 'erreur');
    force();
  };

  const annulerZoneSort = () => {
    suitePoseZoneRef.current = null;
    choixCoutRef.current = null;
    setZoneSortEnCours(null);
    setActivationZoneSource(null);
    setZoneAncre(null);
    jouerSfx('annuler');
    force();
  };

  /** Les cases de la zone, telles que la rangée de ce camp doit les peindre. */
  const casesZoneSort = (camp) => {
    if (!zoneSortEnCours) return null;
    if (!zoneAncre) return null;
    return casesDeZone(zoneAncre).filter((c) => c.camp === camp).map((c) => c.index);
  };

  /** La case est choisie (clic, doigt ou touche du numéro) : la créature en
   * attente vole jusqu'à elle et s'y pose. La table a pu changer depuis
   * l'attente — tout est revalidé (carte en main, case toujours libre) avant
   * que le moteur ne paie quoi que ce soit. */
  const choisirEmplacement = (index) => {
    const pose = poseEnCours;
    if (!pose || carteEnVol) return;
    const carte = cardById(pose.carteId);
    const handIndex = Number.isInteger(pose.handIndex) && duel.joueur.main[pose.handIndex] === pose.carteId
      ? pose.handIndex : duel.joueur.main.indexOf(pose.carteId);
    const occupation = rpgCasesPose(duel, 'joueur', ligneDeCase(index)).find((c) => c.index === index);
    if (!carte || handIndex < 0 || !caseChoisissable(carte, index)
      || occupation?.occupant || !casesLibresJoueur(carte).includes(index)) {
      jouerSfx('erreur');
      force();
      return;
    }
    setPoseEnCours(null);
    jouerSfx('select');
    demarrerVolCarte(carte, handIndex, () => poserCarte(pose.carteId, index), index);
    force();
  };

  /** La case libre de la rangée du joueur sous un point de l'écran, ou
   * `null` — la géométrie des cases dessinées, partagée par le glisser de la
   * souris (HTML5) et celui du doigt (qui ne voit pas les cases, éteintes
   * aux pointeurs). */
  // Le glisser-déposer ne cible plus de cases invisibles : toutes les
  // créatures sont automatiquement rangées dans leur ligne de combat.
  const emplacementLibreAuPoint = () => null;

  const deposerCarteSurTable = (event, emplacementDepot = undefined) => {
    event.preventDefault();
    if (carteEnVol) return;
    const carteId = event.dataTransfer?.getData('text/plain')
      || event.dataTransfer?.getData('application/x-bab-el-card')
      || carteGlisseeRef.current;
    const handIndex = carteOrigineVolRef.current?.carteId === carteId
      ? carteOrigineVolRef.current.handIndex : null;
    // Déposer une créature sur une case libre la pose sur CETTE case ; la
    // déposer ailleurs sur la table garde la première case libre (`null`),
    // sans ouvrir le choix du clic — le glisser a déjà dit où il visait.
    const emplacement = emplacementDepot !== undefined
      ? emplacementDepot
      : (cartePrendUneCase(cardById(carteId))
        ? emplacementLibreAuPoint(event.clientX, event.clientY)
        : null);
    carteGlisseeRef.current = null;
    carteOrigineVolRef.current = null;
    setCarteGlissee(null);
    setSurZoneDepot(false);
    setEmplacementSurvole(null);
    if (!carteId) return;
    jouerCarteDepuisMain(carteId, handIndex, emplacement);
  };

  const defausserCarteMain = (carteId, handIndex) => {
    if (!defausseOuverte || (Number.isInteger(handIndex) && duel.joueur.main[handIndex] !== carteId)) return;
    const cibleDefausse = Number.isInteger(handIndex) ? handIndex : carteId;
    const res = rpgDefausserCarte(duel, 'joueur', cibleDefausse);
    if (modePvp && res.ok) {
      void envoyerIntentionPvp({ type: 'defausser', index: cibleDefausse });
    }
    jouerSfx(res.ok ? 'annuler' : 'erreur');
    // Défausse de fin de tour terminée (main redescendue à six) : le tour
    // suspendu reprend et se ferme pour de bon.
    if (res.ok && finTourApresDefausseRef.current && !duel.defausseEnAttente) {
      finTourApresDefausseRef.current = false;
      force();
      finDuTour();
      return;
    }
    if (res.ok && !duel.defausseEnAttente && !modePvp) reprendreSorcier();
    force();
  };

  // Annuler uniquement ce qui est encore en main : jamais une arrivée,
  // un choix obligatoire ou un paiement déjà engagé.
  const annulerCarteMain = () => {
    if (carteEnVol || sacrificeFx || sacrificeEnCoursRef.current || duel.arriveeEnAttente || duel.effetCreatureEnAttente
      || duel.destructionsEnAttente?.length || duel.siteEnAttente || duel.defausseEnAttente
      || duel.renfortChoixEnAttente || duel.boualemEnAttente || activationEnCours || activationZoneSource) return false;
    const ciblageMain = cibleEnCours && duel.joueur.main.includes(cibleEnCours);
    if (!ciblageMain && !poseEnCours && !zoneSortEnCours && !retourDeckEnCours && !sacrificeEnCours) return false;
    carteCibleeHandIndexRef.current = null;
    choixCoutRef.current = null;
    setCibleEnCours(null); setCibleAllieeMagie(null); setPoseEnCours(null);
    setZoneSortEnCours(null); setZoneAncre(null);
    setRetourDeckEnCours(null); setRetourDeckChoisis([]); setSacrificesChoisis([]); setSacrificeEnCours(null);
    expliquerCarte(null); expliquerCreature(null); masquerApercuSurvol(); jouerSfx('annuler'); force();
    return true;
  };

  // Les leçons placent elles-mêmes leurs cartes : seule celle du shop montre le
  // bouton, et il n'y répond qu'à l'étape qui le demande.
  const etalVisible = etalActif(duel);
  const etalAmeliorable = etalVisible && (!tutorielActif || Boolean(tutorielCourant?.economie));
  const renouvellementGuide = !tutorielActif
    || etapesTutoriel.find((step) => step.id === etapeTutorielId)?.on === 'etal-renouvele';
  const etalOccupe = !monTour || phase || cibleEnCours || cibleAttaqueEnCours || combatEntrant || reponseActive || carteEnVol
    || poseEnCours || zoneSortEnCours || sacrificeEnCours || retourDeckEnCours || activationEnCours || defausseOuverte;
  const refusEtal = !renouvellementGuide || etalOccupe ? 'moment-invalide' : rpgRefusRenouvelerEtal(duel, 'joueur');
  // La leçon du shop présente l'amélioration sans la faire payer.
  const refusAmeliorerEtal = tutorielActif || etalOccupe ? 'moment-invalide' : rpgRefusAmeliorerEtal(duel, 'joueur');
  const ameliorerEtal = () => {
    masquerApercuSurvol();
    if (refusAmeliorerEtal) { jouerSfx('erreur'); return; }
    expliquerCarte(null);
    if (modePvp) void envoyerIntentionPvp({ type: 'ameliorer-etal' });
    else if (!rpgAmeliorerEtal(duel, 'joueur').ok) { jouerSfx('erreur'); return; }
    // Comme la Structure : l'or est dépensé, plus de retour en arrière.
    invaliderAnnulation();
    jouerSfx('select');
    force();
  };
  const renouvelerEtal = () => {
    masquerApercuSurvol();
    if (refusEtal) { jouerSfx('erreur'); return; }
    expliquerCarte(null);
    // En ligne, le paquet est masqué : seul l'arbitre peut tirer les cartes.
    if (modePvp) void envoyerIntentionPvp({ type: 'renouveler-etal' });
    else if (!rpgRenouvelerEtal(duel, 'joueur').ok) { jouerSfx('erreur'); return; }
    // Les nouvelles cartes sont vues : plus de retour en arrière.
    invaliderAnnulation();
    jouerSfx('select');
    signalerTutoriel('etal-renouvele');
    force();
  };

  const cliquerCarteMain = (carteId, handIndex) => {
    if (clicApresGlisserRef.current) {
      clicApresGlisserRef.current = false;
      return;
    }
    masquerApercuSurvol();
    unlockSfx();
    const carte = cardById(carteId);
    if (!carte) return;
    if (cibleEnCours === carteId && annulerCarteMain()) return;
    if (carteEnVol || cibleEnCours || cibleAttaqueEnCours || sacrificeEnCours) return;
    // Le prix d'invocation se choisit dans la main : chaque clic coche une
    // carte à remettre dans le deck, et la carte à invoquer elle-même annule.
    if (retourDeckEnCours) {
      if (carteId === retourDeckEnCours.carteId) { annulerSacrifice(); return; }
      basculerRetourDeck(carteId, handIndex);
      return;
    }
    // Pendant le déchirement d'une Ascension, la main attend.
    if (sacrificeEnCoursRef.current) return;
    if (defausseOuverte) {
      defausserCarteMain(carteId, handIndex);
      return;
    }
    if (!poseEnCours && raisonIndisponible(carte)) { expliquerCarte(carteId); return; }
    expliquerCarte(null);
    jouerCarteDepuisMain(carteId, handIndex);
  };

  const resoudreCible = (entite, cote) => {
    if (!cibleEnCours) return false;
    if (carteEstArme(cardById(cibleEnCours)) && cardById(entite.carteId)?.kind === 'site' && annulerCarteMain()) return true;
    if (modeCible === 'allie' && cote !== 'joueur') {
      jouerSfx('erreur');
      force();
      return true;
    }
    if (modeCible === 'ennemi' && cote !== 'ennemi') {
      jouerSfx('erreur');
      force();
      return true;
    }
    if (attenteSiteBimini) {
      const cibleCarte = cardById(entite.carteId);
      if (cote !== 'joueur' || cibleCarte?.kind === 'site') {
        jouerSfx('erreur');
        force();
        return true;
      }
      const champAvantAction = prendreInstantaneChamp();
      const res = rpgResoudreSiteCible(duel, 'joueur', entite.id);
      if (!res.ok) {
        jouerSfx('erreur');
        force();
        return true;
      }
      if (modePvp) void envoyerIntentionPvp({ type: 'resoudre-site', cibleId: entite.id });
      setCibleEnCours(null);
      jouerSfx('select');
      animerModificationsChamp(champAvantAction);
      force();
      reprendreSorcier();
      return true;
    }
    const carteSource = cardById(cibleEnCours);
    if ((!duel.arriveeEnAttente?.interceptionAttaque && carteSource?.arrivee?.type !== 'exil-temporaire'
      && rpgEstProtegee(entite, cardColors(carteSource)))
      || !rpgCibleEmbuscadeLegale(duel, 'joueur', carteSource, entite)
      || ((['renvoi-ou-destruction', 'exil-temporaire'].includes(carteSource?.arrivee?.type) && !rpgSiteEveille(entite) || carteSource?.arrivee?.donneDefenseur)
        && cardById(entite.carteId)?.kind === 'site')
      // Le Serpent du monde : aucun sort ne peut le viser.
      || (carteSource?.arrivee && rpgEstProtegeeDesSorts(entite, cardColors(carteSource), 'effet-creature'))
      // Le Père des corbeaux (coût 3 ou moins) et Susanoo (coût 5 ou plus) :
      // l'exil vérifie le seuil de coût de la cible.
      || !cibleRespecteCoutMax(carteSource, entite)) {
      jouerSfx('erreur');
      force();
      return true;
    }
    // L'arrivée ciblée d'une créature **déjà posée** : la table vient de
    // désigner sa victime, on referme l'attente ouverte à la pose — la carte
    // n'est plus en main, il n'y a donc pas de vol à relancer. L'attente peut
    // être une désignation d'arrivée OU une prize d'Abordage (`attente.abordage`,
    // créature accostante ou porteur du Grappin). Quand l'attente porte à la
    // fois les deux (Lettre de marque + créature avec arrivée ciblée), un
    // effet est résolu par clic : tant que l'autre reste en attente, la table
    // garde sa désignation ouverte.
    if ((duel.arriveeEnAttente?.interceptionAttaque || arriveeCiblePortee(carteSource) || Number.isFinite(duel.arriveeEnAttente?.abordage))
      && duel.arriveeEnAttente?.carteId === cibleEnCours) {
      const champAvantAction = prendreInstantaneChamp();
      const debutJournalDestructions = rpgNombreDestructions(duel);
      if (modePvp) rpgSyncCompteurEntites(duel);
      const estRetour = Boolean(duel.arriveeEnAttente?.retour);
      const res = rpgResoudreArriveeCiblee(duel, 'joueur', entite.id);
      if (!res.ok) {
        jouerSfx('erreur');
        force();
        return true;
      }
      if (carteSource?.interceptionAttaque && duel.combatDeclare) {
        setCombatEntrant((courant) => courant && ({ ...courant, ciblesAttaque: { ...duel.combatDeclare.ciblesAttaque } }));
      }
      if (modePvp) void envoyerIntentionPvp({ type: 'resoudre-arrivee', cibleId: entite.id });
      // La désignation d'arrivée vient d'aboutir : la leçon guidée du Guerrier
      // au bouclier rond peut passer à l'étape suivante (`arrivee-designee`).
      signalerTutoriel('arrivee-designee', { cardId: carteSource?.id, entiteId: entite.id });
      // L'attente peut subsister pour l'autre effet (ex. Abordage après une
      // cible d'arrivée, ou l'inverse) : on garde la cible en cours pour le
      // prochain clic, sinon on la lève.
      if (!duel.arriveeEnAttente) { setCibleEnCours(null); if (estRetour && !modePvp && !duel.transitionRetours && !duel.effetCreatureEnAttente) reprendreSorcier(); }
      else if (duel.arriveeEnAttente.retour && duel.arriveeEnAttente.cote === 'joueur') setCibleEnCours(duel.arriveeEnAttente.carteId);
      if (arriveeConsulteDeck(carteSource)) invaliderAnnulation();
      // Le souffle appartient à l'effet qui vient de frapper : il part
      // maintenant, sur la cible désignée — jamais à la pose de la carte.
      jouerSfx(sonArriveeALaDesignation(carteSource));
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      force();
      return true;
    }
    if (carteSource?.kind === 'arme') {
      const carteId = cibleEnCours;
      carteCibleeHandIndexRef.current = null;
      setCibleEnCours(null);
      equiperArme(carteId, entite.id);
      return true;
    }
    // Boualem ne fait plus choisir la nouvelle cible au LANCEUR : c'est celui
    // qui joue Boualem qui la désigne, de son côté (`duel.boualemEnAttente`).
    // Feux de kitsune : choisissez une cible pour le montant plein, ou deux
    // cibles distinctes pour répartir le montant partagé sur chacune (les deux
    // nombres montent d'un cran quand le Lien de l'Oni est actif).
    if (carteSource?.id === 'feux-de-kitsune') {
      if (!cibleAllieeMagie) {
        setCibleAllieeMagie(entite.id);
        jouerSfx('select');
        force();
        return true;
      }
      const carteId = cibleEnCours;
      const premiereId = cibleAllieeMagie;
      setCibleEnCours(null);
      setCibleAllieeMagie(null);
      lancerMagie(carteId, entite.id, entite.id === premiereId ? null : premiereId);
      return true;
    }
    // Le Défi du Jarl : deux désignations — votre champion, puis la créature
    // adverse qui devra lui tenir tête.
    if (carteSource?.effet?.type === 'combat' && carteSource?.effet?.sourceCible === 'creature-amie') {
      if (cote === 'joueur') {
        setCibleAllieeMagie(entite.id);
        jouerSfx('select');
        force();
        return true;
      }
      const carteId = cibleEnCours;
      const championId = cibleAllieeMagie;
      setCibleEnCours(null);
      setCibleAllieeMagie(null);
      lancerMagie(carteId, entite.id, championId);
      return true;
    }
    if (carteSource?.effet?.type === 'equiper-cimetiere') {
      setCibleEnCours(null);
      setCimetiereOuvert({ cote: 'joueur', porteurId: entite.id, carteId: carteSource.id });
      return true;
    }
    lancerMagie(cibleEnCours, entite.id);
    return true;
  };

  // Ferme le menu d'actions de la créature en le consommant : la fermeture est
  // animée par `MenuActionsCreature`, et le menu ne réapparaît plus sur cette
  // créature tant que son tour n'est pas revenu.
  const consommerMenuActions = (entiteId) => {
    setMenuEffetEntiteId(null);
    if (!entiteId) return;
    setMenusActionsConsommes((precedent) => {
      if (precedent.has(entiteId)) return precedent;
      const suivant = new Set(precedent);
      suivant.add(entiteId);
      return suivant;
    });
  };

  const envoyerSiteCimetiere = (entite) => {
    const avant = prendreInstantaneChamp();
    const debut = rpgNombreDestructions(duel);
    const res = rpgEnvoyerCreatureCimetiere(duel, 'joueur', entite.id);
    if (res.ok) {
      if (modePvp) void envoyerIntentionPvp({ type: 'envoyer-cimetiere', entiteId: entite.id });
      consommerMenuActions(entite.id);
      animerModificationsChamp(avant, [], debut);
    }
    jouerSfx(res.ok ? 'select' : 'erreur');
    force();
  };
  // Le niveau d'une Structure se lit des deux côtés ; seul son propriétaire,
  // à son tour, a la commande pour la faire monter.
  const ameliorationStructure = (cote) => {
    const entite = duel[cote].structure;
    if (!entite) return null;
    const prix = rpgPrixAmelioration(entite);
    const libre = cote === 'joueur' && prix != null && monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive;
    return { niveau: rpgNiveauStructure(entite), carte: cardById(entite.carteId), prix, refus: libre ? rpgRefusAmeliorerStructure(duel, 'joueur') : null,
      onAmeliorer: libre ? ameliorerStructure : null };
  };
  const ameliorerStructure = () => {
    const res = rpgAmeliorerStructure(duel, 'joueur');
    if (res.ok) {
      if (modePvp) void envoyerIntentionPvp({ type: 'ameliorer-structure' });
      setMenuEffetEntiteId(null);
      invaliderAnnulation();
      signalerTutoriel('structure-amelioree');
    } else jouerSfx('erreur');
    force();
  };
  const defendreCreature = (entite) => {
    const res = rpgDefendre(duel, 'joueur', entite.id);
    if (res.ok) { if (modePvp) void envoyerIntentionPvp({ type: 'defendre', entiteId: entite.id }); consommerMenuActions(entite.id); }
    jouerSfx(res.ok ? 'select' : 'erreur'); force();
  };
  // Le niveau d'une créature s'achète pendant le tour de son camp : 1 or pour
  // le niveau 2, puis 2 or pour le niveau 3.
  const evolutionsCreature = (entite) => {
    if (!entite || entite.silence || !(entite.pv > 0)) return null;
    const fiche = rpgCarteEvolution(cardById(entite.carteId), entite);
    const prix = rpgPrixEvolution(fiche, entite);
    if (prix == null) return null;
    const libre = monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive;
    return { niveau: rpgNiveauEvolution(fiche, entite) + 1, prix, refus: libre ? rpgRefusEvoluerCreature(duel, 'joueur', entite.id) : null,
      onEvoluer: libre ? () => evoluerCreature(entite) : null };
  };
  const evoluerCreature = (entite) => {
    const avant = prendreInstantaneChamp();
    const debut = rpgNombreDestructions(duel);
    const res = rpgEvoluerCreature(duel, 'joueur', entite.id);
    if (res.ok) {
      if (modePvp) void envoyerIntentionPvp({ type: 'evoluer', entiteId: entite.id });
      consommerMenuActions(entite.id);
      invaliderAnnulation();
      animerModificationsChamp(avant, [], debut, [], [], false, null, true);
    }
    jouerSfx(res.ok ? 'montee_niveau_creature' : 'erreur');
    force();
  };

  // Capacité activée (la foudre du Père des corbeaux) : on désigne la
  // créature porteuse, puis la proie — alliée ou adverse (« au choix »).
  const activerCapacite = (entite) => {
    if (!monTour || phase || cibleEnCours || cibleAttaqueEnCours || combatEntrant || reponseActive) {
      jouerSfx('erreur');
      force();
      return;
    }
    if (activationEnCours === entite.id) {
      setActivationEnCours(null);
      setChampionActivationId(null);
      jouerSfx('annuler');
      force();
      return;
    }
    const activation = rpgCarteEvolution(cardById(entite.carteId), entite)?.activation;
    const formeZone = !duel.moba && zoneFormeCarte(activation?.zoneCarteId ?? activation?.sortAssocie);
    if (formeZone) {
      if (!rpgPeutActiverCapacite(duel, 'joueur', entite.id) || zoneSortEnCours) {
        jouerSfx('erreur'); force(); return;
      }
      setActivationZoneSource(entite.id);
      setZoneSortEnCours(activation.zoneCarteId ?? activation.sortAssocie);
      setZoneAncre(null);
      jouerSfx('select'); force(); return;
    }
    if (activation?.cible === 'aucune') {
      // Sans cible, l'effet couvre le camp : le relevé du champ avant/après est
      // ce qui allume les tirs de l'élément, les éclats de soin et les lueurs.
      const etatAvantAction = JSON.stringify(duel);
      const champAvantAction = prendreInstantaneChamp();
      const debutJournalDestructions = rpgNombreDestructions(duel);
      if (modePvp) rpgSyncCompteurEntites(duel);
      const res = rpgActiverCapacite(duel, 'joueur', entite.id, null, { differerResolution: !modePvp });
      if (!res.ok) {
        jouerSfx('erreur');
        force();
        return;
      }
      if (modePvp) void envoyerIntentionPvp({ type: 'activer', capacite: true, entiteId: entite.id, cibleId: null });
      conserverAnnulation(etatAvantAction);
      if (res.activationDifferee) activationDiffereeRef.current = { duel, avant: champAvantAction, debut: debutJournalDestructions, flashId: duel.flashCarteSeq, vu: false, son: 'sort' };
      else { animerModificationsChamp(champAvantAction, [], debutJournalDestructions); jouerSfx('sort'); }
      signalerTutoriel('capacite-activee', { cardId: entite.carteId, entiteId: entite.id });
      force();
      return;
    }
    if (!rpgPeutActiverCapacite(duel, 'joueur', entite.id)) {
      jouerSfx('erreur');
      force();
      return;
    }
    setChampionActivationId(null);
    setActivationEnCours(entite.id);
    jouerSfx('select');
    force();
  };

  // Tiziri : un tap direct l’engage et produit son mana d’eau, sans coût ni
  // cible. Le bouton n’est proposé qu’en solo — le protocole PvP ne véhicule
  // pas encore cette intention — et quand le moteur autorise l’engagement.
  const engagerPourMana = (entite) => {
    if (!monTour || phase || cibleEnCours || cibleAttaqueEnCours || combatEntrant || reponseActive
      || modePvp || !rpgPeutEngagerPourMana(duel, 'joueur', entite.id)) {
      jouerSfx('erreur');
      force();
      return;
    }
    const res = rpgEngagerPourMana(duel, 'joueur', entite.id);
    jouerSfx(res.ok ? 'select' : 'erreur');
    force();
  };

  const executerActivation = (sourceId, cibleId, armeCarteId = null, championId = null, cibleSecondaireId = null) => {
    const etatAvantAction = JSON.stringify(duel);
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    // Les capacités n'utilisent pas le son d'épée des attaques normales.
    const sonActivation = rpgSonActivationCreature(duel, 'joueur', cibleId, cibleSecondaireId);
    const res = rpgActiverCapacite(duel, 'joueur', sourceId, cibleId, { armeCarteId, championId, cibleSecondaireId, differerResolution: !modePvp });
    if (modePvp && res.ok) {
      void envoyerIntentionPvp({ type: 'activer', capacite: true, entiteId: sourceId, cibleId,
        ...(armeCarteId ? { armeCarteId } : {}), ...(championId ? { championId } : {}),
        ...(cibleSecondaireId ? { cibleSecondaireId } : {}) });
    }
    if (res.ok) {
      const source = duel.joueur.creatures.find(e => e.id === sourceId);
      signalerTutoriel('capacite-activee', { cardId: source?.carteId, entiteId: sourceId });
      conserverAnnulation(etatAvantAction);
      if (res.activationDifferee) activationDiffereeRef.current = { duel, avant: champAvantAction, debut: debutJournalDestructions, flashId: duel.flashCarteSeq, vu: false, son: sonActivation };
      else animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
    }
    if (!res.ok) jouerSfx('erreur');
    else if (!res.activationDifferee && sonActivation) jouerSfx(sonActivation);
    force();
  };

  const resoudreActivation = (entite) => {
    if (!idsCiblesActivation?.has(entite.id)) { jouerSfx('erreur'); force(); return; }
    const sourceId = activationEnCours;
    const source = duel.joueur.creatures.find((candidate) => candidate.id === sourceId);
    if (cardById(source?.carteId)?.activation?.effet?.choixDegats) {
      if (!championActivationId) {
        setChampionActivationId(entite.id);
        jouerSfx('select'); force(); return;
      }
      const premiereId = championActivationId;
      setChampionActivationId(null);
      setActivationEnCours(null);
      executerActivation(sourceId, premiereId, null, null, entite.id === premiereId ? null : entite.id);
      return;
    }
    if (cardById(source?.carteId)?.activation?.effet?.type === 'combat'
      && cardById(source?.carteId)?.activation?.effet?.sourceCible === 'creature-amie') {
      if (!championActivationId) {
        setChampionActivationId(entite.id);
        jouerSfx('select'); force(); return;
      }
      const championId = championActivationId;
      setChampionActivationId(null);
      setActivationEnCours(null);
      executerActivation(sourceId, entite.id, null, championId);
      return;
    }
    if (cardById(source?.carteId)?.activation?.effet?.type === 'equiper-cimetiere') {
      // Les deux choix précèdent l'annonce : fermer le cimetière annule sans
      // engager la créature ni déplacer une arme.
      setActivationEnCours(null);
      setCimetiereOuvert({ cote: 'joueur', porteurId: entite.id, activationSourceId: sourceId });
      jouerSfx('select'); force(); return;
    }
    setActivationEnCours(null);
    executerActivation(sourceId, entite.id);
  };

  const basculerAttaquant = (entite) => {
    if (attaqueJouee || !rpgPeutAttaquer(entite)) {
      expliquerCreature(entite.id);
      jouerSfx('erreur');
      force();
      return;
    }
    jouerSfx(attaquants.includes(entite.id) ? 'annuler' : 'attaque_declaree');
    const dejaSelectionnee = attaquants.includes(entite.id);
    const ids = dejaSelectionnee
      ? attaquants.filter((id) => id !== entite.id)
      : combatCollectif ? [...attaquants, entite.id] : [entite.id];
    const cibles = combatCollectif ? { ...ciblesAttaque } : {};
    if (dejaSelectionnee) delete cibles[entite.id];
    // Retirer le dernier attaquant ferme aussi le ciblage, sur PC et au doigt.
    if (!ids.length) setPhase(false);
    setAttaquants(ids);
    setCiblesAttaque(cibles);
    force();
  };

  /**
   * Le contresort de Boualem attend sa victime : c'est le camp qui JOUE
   * Boualem qui clique — jamais le lanceur du sort — et la victime peut être
   * une créature de son camp comme une créature du lanceur. Rend `true` quand
   * le clic a été consommé par cette attente.
   */
  const resoudreBoualemClic = (entite) => {
    if (duel.boualemEnAttente?.cote !== 'joueur') return false;
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    const res = rpgResoudreContresortBoualem(duel, 'joueur', entite.id);
    if (!res.ok) {
      jouerSfx('erreur');
      force();
      return true;
    }
    if (modePvp) void envoyerIntentionPvp({ type: 'resoudre-boualem', cibleId: entite.id });
    jouerSfx('select');
    animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
    if (!modePvp) reprendreSorcier();
    force();
    return true;
  };

  const cliquerCreatureJoueur = (entite) => {
    expliquerCreature(null);
    expliquerCarte(null);
    // Le déchirement est en cours : la table attend la pose qui le suit.
    if (sacrificeEnCoursRef.current) return;
    // Une créature attend sa case : seule une case libre la pose (Échap ou
    // un reclic sur la carte pour renoncer) — pas une de ses voisines.
    if (poseEnCours) { jouerSfx('erreur'); force(); return; }
    if (clicApresGlisserBloqueurRef.current === entite.id) {
      clicApresGlisserBloqueurRef.current = null;
      return;
    }
    if (resoudreBoualemClic(entite)) return;
    if (attenteDestruction && carteAttenteDestruction?.destruction?.type === 'exil-temporaire') {
      const res = rpgResoudreDestructionCiblee(duel, 'joueur', entite.id);
      if (!res.ok) { jouerSfx('erreur'); force(); return; }
      if (modePvp) void envoyerIntentionPvp({ type: 'resoudre-destruction', cibleId: entite.id });
      if (!modePvp) reprendreSorcier();
      jouerSfx('select'); force(); return;
    }
    // Choix des victimes d’invocation : aucune ne meurt avant la sélection complète.
    if (sacrificeEnCours) {
      if (entite.attaquee || cardById(entite.carteId)?.kind === 'site') {
        jouerSfx('erreur');
        force();
        return;
      }
      dechirerEtPoser(entite);
      return;
    }
    if (cibleEnCours) {
      resoudreCible(entite, 'joueur');
      return;
    }
    if (cibleArmeEnCours) {
      resoudreActivationArme(entite);
      return;
    }
    // Information seulement : le menu et les actions légales continuent leur chemin.
    if (monTour && !activationEnCours && !reponseActive && cardById(entite.carteId)?.kind !== 'site' && !rpgPeutAttaquer(entite)) expliquerCreature(entite.id);
    // Une créature dont le menu d'actions vient d'être consommé ne le rouvre
    // pas : ce clic retombe sur le jeu ordinaire (déclarer l'attaque, choisir
    // un attaquant de plus, etc.) au lieu de faire réapparaître les commandes.
    if (entite.ready && menuActionsOuvrable({
      monTour, phase, cibleAttaqueEnCours, combatEntrant, reponseActive, activationEnCours,
      menuOuvert: menuEffetEntiteId === entite.id,
      menuConsomme: menusActionsConsommes.has(entite.id),
    })) {
      setMenuEffetEntiteId(entite.id);
      jouerSfx('select');
      force();
      return;
    }
    if (menuEffetEntiteId === entite.id) setMenuEffetEntiteId(null);
    if (activationEnCours) {
      if (activationFaille && entite.id === activationEnCours) { setActivationEnCours(null); jouerSfx('annuler'); force(); return; }
      resoudreActivation(entite);
      return;
    }
    if (combatCollectif && reponseActive && combatEntrant?.coteAttaquant === 'sorcier') {
      if (!bloqueursDisponibles.some((bloqueur) => bloqueur.id === entite.id)) {
        jouerSfx('erreur');
      } else if (bloqueurSelectionne === entite.id) {
        jouerSfx('annuler');
        setBloqueurSelectionne(null);
      } else {
        jouerSfx('block_impact');
        setBloqueurSelectionne(entite.id);
        signalerTutoriel('bloqueur-selectionne', { entiteId: entite.id });
      }
      force();
      return;
    }
    if (reponseApresBlocage || !monTour) return;
    if (cardById(entite.carteId)?.kind === 'site') {
      jouerSfx('erreur');
      force();
      return;
    }
    if (!phase) {
      // Une seule phase d'attaque par tour : celle du camp est jouée, on ne
      // rouvre plus la sélection d'attaquants de ce tour.
      if (attaqueJouee) {
        expliquerCreature(entite.id);
        jouerSfx('erreur');
        force();
        return;
      }
      // Si aucune créature adverse n'est atteignable (champ vide, volantes ou
      // infiltrées hors de portée), il n'y a aucune cible à choisir : un seul
      // clic déclare directement l'attaque contre le sorcier.
      if (!combatCollectif && rpgPeutAttaquer(entite)
        && ((choix) => choix.directe && !choix.cibles.length)(rpgCiblesIndividuellesClassique(duel, 'joueur', entite.id))) {
        signalerTutoriel('attaque-declaree', { entiteId: entite.id });
        lancerAttaque('sorcier', entite.id);
        return;
      }
      if (!combatCollectif && !rpgPeutAttaquer(entite)) {
        expliquerCreature(entite.id);
        jouerSfx('erreur');
        force();
        return;
      }
      setPhase(true);
      if (rpgPeutAttaquer(entite)) {
        setAttaquants([entite.id]);
        setCiblesAttaque({});
        signalerTutoriel('attaque-declaree', { entiteId: entite.id });
      } else {
        setAttaquants([]);
        setCiblesAttaque({});
      }
      force();
      return;
    }
    basculerAttaquant(entite);
  };

  const cliquerCreatureEnnemie = (entite) => {
    // Une créature en attente de pose ne peut pas déplacer un occupant.
    if (poseEnCours) {
      jouerSfx('erreur');
      force();
      return;
    }
    // Boualem : l'effet contré peut aussi être relancé sur une créature du
    // lanceur — c'est toujours celui qui joue Boualem qui clique.
    if (resoudreBoualemClic(entite)) return;
    if (cibleEnCours) {
      resoudreCible(entite, 'ennemi');
      return;
    }
    if (activationEnCours) {
      resoudreActivation(entite);
      return;
    }
    if (cibleArmeEnCours) {
      resoudreActivationArme(entite);
      return;
    }
    // Le Ghul des cendres attend sa victime : cliquer une créature adverse
    // résout la destruction ciblée — une cible protégée est refusée d'un son
    // d'erreur et l'attente reste ouverte.
    if (duel.destructionsEnAttente?.[0]?.cote === 'joueur') {
      const champAvantAction = prendreInstantaneChamp();
      const debutJournalDestructions = rpgNombreDestructions(duel);
      const res = rpgResoudreDestructionCiblee(duel, 'joueur', entite.id);
      if (!res.ok) {
        jouerSfx('erreur');
        force();
        return;
      }
      if (modePvp) void envoyerIntentionPvp({ type: 'resoudre-destruction', cibleId: entite.id });
      jouerSfx('select');
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      if (!modePvp) reprendreSorcier();
      force();
      return;
    }
    // En duel individuel, le premier clic sur une cible légale lance
    // l'attaque. En combat collectif, la sélection reste réversible.
    if (phase && !combatCollectif) {
      if (!choixIndividuel.cibles.includes(entite.id)) { jouerSfx('erreur'); return; }
      lancerAttaque(entite.id);
      return;
    }
    if (phase) {
      const candidats = attaquants
        .map((id) => duel.joueur.creatures.find((candidate) => candidate.id === id))
        .filter((candidate) => ciblesCoupRapideLegales(candidate, 'joueur')
          .some((cible) => cible.id === entite.id));
      const dejaVisee = candidats.find((candidate) => ciblesAttaque[candidate.id] === entite.id);
      const libre = candidats.find((candidate) => !ciblesAttaque[candidate.id]);
      if (!dejaVisee && !libre) {
        jouerSfx('erreur');
        force();
        return;
      }
      const cibles = { ...ciblesAttaque };
      if (libre) cibles[libre.id] = entite.id;
      else delete cibles[dejaVisee.id];
      jouerSfx(libre ? 'select' : 'annuler');
      setCiblesAttaque(cibles);
      force();
      return;
    }
    if (reponseActive && combatEntrant?.coteAttaquant === 'sorcier' && combatEntrant.attaquants.includes(entite.id)) {
      if (bloqueurSelectionne) {
        assignerBloqueur(entite.id, bloqueurSelectionne);
      } else {
        force();
      }
      return;
    }
    if (!monTour) return;
    force();
  };

  const lancerAttaque = (cibleChoisie = null, attaquantChoisi = null) => {
    if (!combatCollectif) {
      const id = attaquantChoisi ?? attaquants[0];
      const cible = cibleChoisie ?? ciblesAttaque[id];
      if (!id || !cible) { jouerSfx('erreur'); return; }
      if (modePvp) {
        invaliderAnnulation(); setPhase(false); setAttaquants([]); setCiblesAttaque({});
        void envoyerIntentionPvp({ type: 'attaquer', declarer: true, attaquants: [id], cibleId: cible === 'sorcier' ? null : cible });
        return;
      }
      // Les réponses automatiques frappent dès la déclaration, pas lors
      // de la résolution : conserver aussi la position des cibles éliminées.
      const avantDeclaration = prendreInstantaneChamp();
      const debutDestructionsDeclaration = rpgNombreDestructions(duel);
      const res = rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', id, cible === 'sorcier' ? null : cible);
      if (!res.ok) { jouerSfx('erreur'); force(); return; }
      animerModificationsChamp(avantDeclaration, [], debutDestructionsDeclaration);
      invaliderAnnulation(); setPhase(false); setAttaquants([]); setCiblesAttaque({});
      const combat = { coteAttaquant: 'joueur', attaquants: [id], blocages: {}, repartitions: {}, ciblesAttaque: {}, cibleIndividuelle: duel.combatDeclare.cibleIndividuelle };
      if (!impactOrbe.apresImpact(() => resoudreAttaqueJoueur(combat))) resoudreAttaqueJoueur(combat);
      return;
    }
    const ids = [...new Set(attaquants)];
    const attaquantsValides = ids.length && ids.every((id) => duel.joueur.creatures
      .some((entite) => entite.id === id && rpgPeutAttaquer(entite)));
    if (!attaquantsValides) {
      jouerSfx('erreur');
      setPhase(false);
      setAttaquants([]);
      setCiblesAttaque({});
      force();
      return;
    }

    // Une créature avec Attaque ciblée doit désigner une proie si le champ adverse n'est pas vide.
    const ciblesFinales = Object.fromEntries(ids.flatMap((id) => {
      const attaquant = duel.joueur.creatures.find((entite) => entite.id === id);
      const cible = ciblesCoupRapideLegales(attaquant, 'joueur')
        .find((entite) => entite.id === ciblesAttaque[id]);
      return cible ? [[id, cible.id]] : [];
    }));
    // En solo, la résolution reçoit `attaqueDeclaree: true` après la fenêtre
    // de réponse. Valider AVANT d'ouvrir cette fenêtre et avant tout effet ou
    // animation : sinon une cible omise serait interprétée comme le sorcier.
    if (duel.sorcier.creatures.length && ids.some((id) => {
      const attaquant = duel.joueur.creatures.find((entite) => entite.id === id);
      return attaquant?.coupRapide && duel.sorcier.creatures.some(e => peutViserEnCombat(attaquant, e)) && !ciblesFinales[id];
    })) {
      jouerSfx('erreur');
      force();
      return;
    }
    // L'acier ne s'annonce que s'il va frapper : une vague qui ne tire que des
    // flèches se valide en silence, et l'Attaque ciblée ne fait entendre que sa
    // flèche à la résolution (`rpgAttackAudio.js`).
    if (rpgVagueAnnonceAcier(ids, ciblesFinales)) jouerSfx('attackers_confirm');

    if (modePvp) {
      invaliderAnnulation();
      setPhase(false);
      setAttaquants([]);
      setCiblesAttaque({});
      const champAvantAttaque = prendreInstantaneChamp();
      animerEntites(ids, 'attack', 650);
      jouerSfx('combat');
      force();
      pvpEnVolCountRef.current += 1;
      Promise.resolve(pvpRef.current?.onIntention?.({
        type: 'attaquer',
        declarer: true,
        attaquants: ids,
        ciblesAttaque: ciblesFinales,
      }))
        .then((reponse) => {
          if (reponse?.etat) {
            const avant = duelRef.current;
            duelRef.current = structuredClone(reponse.etat);
            pvpSeqAppliqueRef.current = reponse.seq ?? pvpSeqAppliqueRef.current;
            animerModificationsChamp(champAvantAttaque, ids, 0);
            for (const son of rpgSonsAttaquesRateesAnimations(reponse.etat.combatAnimations, champAvantAttaque.combatAnimationIds)) jouerSfx(son.nom, son.delai);
            if (campTouche(avant?.sorcier, reponse.etat.sorcier)) declencherImpactEcran('dealt', { attaqueDirecte: true });
            if (campTouche(avant?.joueur, reponse.etat.joueur)) declencherImpactEcran('received', { attaqueDirecte: true });
          }
        })
        .finally(() => {
          pvpEnVolCountRef.current = Math.max(0, pvpEnVolCountRef.current - 1);
          force();
        });
      return;
    }

    const avantDeclaration = prendreInstantaneChamp();
    const debutDestructionsDeclaration = rpgNombreDestructions(duel);
    if (!rpgOuvrirFenetreReponse(duel, 'joueur')) {
      return;
    }
    // Les attaquants sont désormais déclarés : une bannière (celle du Daimyō)
    // grandit ses Samouraïs tout de suite, avant même que le sorcier choisisse
    // ses bloqueurs. La résolution saura ne pas la déclencher une seconde fois.
    const bannieresAppliquees = rpgAppliquerBannieresAttaque(duel, 'joueur', ids);
    const tributDirectsPayes = Object.fromEntries(ids.filter((id) => !ciblesFinales[id]).map((id) => {
      const attaquant = duel.joueur.creatures.find((entite) => entite.id === id);
      return [id, rpgPayerTributDirect(duel, 'joueur', attaquant)];
    }));
    // Pièges de réponse automatiques (le sorcier défend) avant les blocages.
    duel.combatDeclare = { cote: 'joueur', attaquants: ids, ciblesAttaque: ciblesFinales, bannieresAppliquees, tributDirectsPayes };
    rpgDeclencherReponsesAttaqueAuto(duel, 'sorcier');
    animerModificationsChamp(avantDeclaration, [], debutDestructionsDeclaration);
    const idsVivants = (duel.combatDeclare?.attaquants ?? ids).filter((aid) => duel.joueur.creatures.some((e) => e.id === aid && e.pv > 0));
    const ciblesFinalesVivantes = Object.fromEntries(
      Object.entries(duel.combatDeclare?.ciblesAttaque ?? ciblesFinales).filter(([aid]) => idsVivants.includes(aid)),
    );
    duel.combatDeclare = null;
    if (!duel.effetCreatureEnAttente) duel.fenetreReponse = false;
    if (!idsVivants.length) {
      for (const [id, paiement] of Object.entries(tributDirectsPayes)) {
        rpgRembourserTributDirect(duel, 'joueur', duel.joueur.creatures.find((entite) => entite.id === id),
          paiement, null, 'les attaquants ont été neutralisés avant le combat');
      }
      invaliderAnnulation();
      setPhase(false);
      setAttaquants([]);
      setCiblesAttaque({});
      force();
      return;
    }
    const blocages = rpgChoisirBloqueurs(duel, 'joueur', idsVivants, ciblesFinalesVivantes);
    const attaquantsBloques = Object.entries(blocages)
      .filter(([, bloqueurs]) => bloqueurs.length > 0)
      .map(([id]) => id);
    const combat = {
      coteAttaquant: 'joueur',
      attaquants: idsVivants,
      blocages,
      attaquantsBloques,
      // Le partage est précalculé dès la déclaration : l'IA peut interposer
      // plusieurs bloqueurs sur un même attaquant (par obligation
      // de blocage posée par l'Embuscade), et une répartition vide laissait le
      // bouton « Accepter les blocages » verrouillé pour toujours — la porte
      // `repartitionValide` exige une somme égale à la force de l'attaquant,
      // tandis que la résolution, elle, ne reçoit jamais la main (null :
      // le moteur partage ses blessures tout seul).
      repartitions: recalculerRepartitions(idsVivants, blocages, 'joueur'),
      ciblesAttaque: ciblesFinalesVivantes,
      bannieresAppliquees,
      tributDirectsPayes,
    };
    invaliderAnnulation();
    setPhase(false);
    setAttaquants([]);
    setCiblesAttaque({});
    if (!attaquantsBloques.length) {
      resoudreAttaqueJoueur(combat);
      return;
    }
    animerEntites(idsVivants, 'attack', 650);
    setCombatEntrant(combat);
    force();
  };

  const declarerAttaqueAvecTous = () => {
    const ids = prets.map((entite) => entite.id);
    if (!ids.length || attaqueJouee) { jouerSfx('erreur'); return; }
    // Toute la vague est faite d'archers : pas de lames qui se lèvent, la
    // flèche parlera à la résolution (`rpgAttackAudio.js`).
    const tousAuxArcs = ids.every((id) => duel.joueur.creatures
      .find((entite) => entite.id === id)?.coupRapide);
    if (!tousAuxArcs) jouerSfx('attackers_confirm');
    setPhase(true);
    signalerTutoriel('attaque-declaree', { entites: ids });
    setAttaquants(ids);
    setCiblesAttaque({});
    force();
  };

  /** Chaque frappe conserve sa déclaration, sa réponse et sa résolution. */
  const lancerVagueDirecte = () => {
    if (!vagueAttaqueTous.length || phase || combatEntrant || !monTour || vainqueur) { jouerSfx('erreur'); return; }
    const ids = vagueAttaqueTous.map((attaque) => attaque.id);
    const tousAuxArcs = ids.every((id) => duel.joueur.creatures.find((entite) => entite.id === id)?.coupRapide);
    if (!tousAuxArcs) jouerSfx('attackers_confirm');
    signalerTutoriel('attaque-declaree', { entites: ids });
    tourAttaqueTousRef.current = duel.numeroTour;
    fileAttaqueTousRef.current = ids.slice(1);
    const premiere = vagueAttaqueTous[0];
    lancerAttaque(premiere.cibleId ?? 'sorcier', premiere.id);
  };

  /** Recalculer la cible à chaque frappe, après les réponses et les morts. */
  const poursuivreVagueDirecte = () => {
    if (!fileAttaqueTousRef.current.length) return;
    if (duel.tour !== 'joueur' || vainqueur || duel.finDeTour || tourAttaqueTousRef.current !== duel.numeroTour) {
      fileAttaqueTousRef.current = [];
      return;
    }
    if (modePvp && pvpEnVolCountRef.current > 0) return;
    if (!monTour || phase || combatEntrant || duel.combatDeclare || duel.fenetreReponse
      || duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length
      || duel.defausseEnAttente || duel.siteEnAttente || duel.renfortChoixEnAttente || duel.annonce
      || duel.boualemEnAttente || duel.joueur.manaChoixEnAttente) return;
    const prochaine = rpgProchaineAttaqueTous(duel, 'joueur', fileAttaqueTousRef.current);
    if (!prochaine) { fileAttaqueTousRef.current = []; return; }
    fileAttaqueTousRef.current = fileAttaqueTousRef.current.slice(fileAttaqueTousRef.current.indexOf(prochaine.id) + 1);
    lancerAttaque(prochaine.cibleId ?? 'sorcier', prochaine.id);
  };
  poursuiteVagueRef.current = poursuivreVagueDirecte;

  const attaquerAvecTous = () => {
    if (combatCollectif) { declarerAttaqueAvecTous(); return; }
    lancerVagueDirecte();
  };

  const annulerAttaque = () => {
    jouerSfx('annuler');
    setPhase(false);
    setAttaquants([]);
    setCiblesAttaque({});
    force();
  };

  // Le vide annule uniquement une sélection encore réversible. Un clic sur
  // une carte, une cible, une commande ou une case interactive garde son rôle.
  const cliquerVidePlateau = (event) => {
    const cible = event.target;
    if (cible.closest?.('button, a, input, select, textarea, summary, [role="button"], [role="dialog"], .rpg-card, .rpg-hand__card')) return;
    const vide = cible === event.currentTarget
      || cible.matches?.('.card-table, .card-row, .rpg-creature-slots, .rpg-hand, .rpg-hand-dock, .rpg-plateau-fond, .rpg-plateau-vignette, .rpg-plateau-moitie, .rpg-plateau-lisere')
      || cible.closest?.('.rpg-creature-slot.is-empty');
    if (!vide) return;
    // Une sélection de capacité n'a encore rien payé ni annoncé. Nettoyer
    // aussi le premier choix d'une capacité à deux cibles et son éventuelle zone.
    if ((activationEnCours || activationZoneSource || cibleArmeEnCours) && !duel.activationFlashEnAttente
      && !duel.effetCreatureEnAttente && !duel.arriveeEnAttente && !duel.renfortChoixEnAttente
      && !duel.destructionsEnAttente?.length && !duel.boualemEnAttente && !duel.siteEnAttente
      && !duel.defausseEnAttente && !sacrificeFx && !carteEnVol) {
      const sourceId = activationEnCours ?? activationZoneSource;
      setMenusActionsConsommes((anciens) => { const suivants = new Set(anciens); suivants.delete(sourceId); return suivants; });
      setActivationEnCours(null);
      setChampionActivationId(null);
      setCibleArmeEnCours(null);
      if (activationZoneSource) annulerZoneSort();
      else { jouerSfx('annuler'); force(); }
      masquerApercuSurvol();
      return;
    }
    if (annulerCarteMain()) return;
    if (!phase || combatEntrant || reponseActive || cibleEnCours || activationEnCours
      || cibleArmeEnCours || poseEnCours || zoneSortEnCours || sacrificeEnCours) return;
    annulerAttaque();
  };

  // Le Lien qui exige une cible supplémentaire détourne la désignation vers la
  // créature : la plaque du sorcier n'est plus une cible légale pour ce sort.
  const sorcierEstCibleDuSort = Boolean(carteCiblee?.cibles?.includes('sorcier'))
    && !(carteCiblee?.lien?.cible === 'creature' && modeCible === 'ennemi');

  const cliquerSorcier = () => {
    if (cibleEnCours && sorcierEstCibleDuSort) {
      jouerSfx('select');
      lancerMagie(cibleEnCours, 'sorcier');
      return;
    }
    // L'arrivée en attente qui peut frapper le visage (le Maître du marteau) :
    // la créature est déjà posée, le clic sur le sorcier referme l'attente —
    // les 3 dégâts partent au sorcier, bouclier compris.
    if (arriveeViseSorcierEnAttente) {
      const champAvantAction = prendreInstantaneChamp();
      const debutJournalDestructions = rpgNombreDestructions(duel);
      if (modePvp) rpgSyncCompteurEntites(duel);
      const estRetour = Boolean(duel.arriveeEnAttente?.retour);
      const res = rpgResoudreArriveeCiblee(duel, 'joueur', 'sorcier');
      if (!res.ok) {
        jouerSfx('erreur');
        force();
        return;
      }
      if (modePvp) void envoyerIntentionPvp({ type: 'resoudre-arrivee', cibleId: 'sorcier' });
      if (!duel.arriveeEnAttente) { setCibleEnCours(null); if (estRetour && !modePvp && !duel.transitionRetours && !duel.effetCreatureEnAttente) reprendreSorcier(); }
      else if (duel.arriveeEnAttente.retour && duel.arriveeEnAttente.cote === 'joueur') setCibleEnCours(duel.arriveeEnAttente.carteId);
      // Le souffle de l'arrivée part sur le visage frappé, pas à la pose.
      jouerSfx(sonArriveeALaDesignation(carteCiblee));
      animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
      force();
      return;
    }
    if (!combatCollectif && phase && attaquants[0]) {
      if (!choixIndividuel.directe) { jouerSfx('erreur'); return; }
      lancerAttaque('sorcier'); return;
    }
    if (!monTour) return;
    // Pendant la déclaration d'attaque, désigner le sorcier est le geste du
    // Attaque ciblée qui y renonce : les proies désignées s'effacent et toutes les
    // créatures déclarées attaquent normalement.
    if (phase && Object.keys(ciblesAttaque).length) {
      jouerSfx('annuler');
      setCiblesAttaque({});
      force();
      return;
    }
    jouerSfx('menu');
    force();
  };

  const recalculerRepartitions = (attaquantsIds, blocages, coteAttaquants) => Object.fromEntries(attaquantsIds.map((attaquantId) => {
    const attaquant = duel[coteAttaquants].creatures.find((entite) => entite.id === attaquantId);
    const idsBloqueurs = blocages[attaquantId] ?? [];
    if (!attaquant || !idsBloqueurs.length) return [attaquantId, {}];
    const quotient = Math.floor(attaquant.atk / idsBloqueurs.length);
    let reste = attaquant.atk - quotient * idsBloqueurs.length;
    return [attaquantId, Object.fromEntries(idsBloqueurs.map((bloqueurId) => {
      const amount = quotient + (reste > 0 ? 1 : 0);
      if (reste > 0) reste -= 1;
      return [bloqueurId, amount];
    }))];
  }));

  const assignerBloqueur = (attaquantId, bloqueurId) => {
    const attaquant = duel.sorcier.creatures.find((entite) => entite.id === attaquantId);
    const bloqueur = duel.joueur.creatures.find((entite) => entite.id === bloqueurId && !entite.attaquee);
    if (!reponseActive || combatEntrant?.coteAttaquant === 'joueur' || combatEntrant?.blocagesDeclares || !attaquant || !bloqueur) return;
    const retireDeCetteAttaque = (combatEntrant?.blocages[attaquantId] ?? []).includes(bloqueurId);
    // Un attaquant qui frappe une créature à l’Attaque ciblée n'est pas bloquable :
    // sa frappe a clos son attaque.
    const frappeRapide = Boolean(combatEntrant?.ciblesAttaque?.[attaquantId]);
    if (!retireDeCetteAttaque && !rpgPeutBloquerAttaquant(bloqueur, attaquant, frappeRapide)) {
      setBloqueurSelectionne(null);
      jouerSfx('erreur');
      force();
      return;
    }
    const couleursBloqueur = cardColors(cardById(bloqueur.carteId));
    if (!retireDeCetteAttaque && rpgEstProtegee(attaquant, couleursBloqueur)) {
      setBloqueurSelectionne(null);
      jouerSfx('erreur');
      force();
      return;
    }
    jouerSfx(retireDeCetteAttaque ? 'annuler' : 'block_impact');
    setBloqueurSelectionne(null);
    const blocages = Object.fromEntries(combatEntrant.attaquants.map((id) => [
      id,
      (combatEntrant.blocages[id] ?? []).filter((idBloqueur) => idBloqueur !== bloqueurId),
    ]));
    if (!retireDeCetteAttaque) blocages[attaquantId].push(bloqueurId);
    if (duel.combatDeclare?.cote === 'sorcier') duel.combatDeclare.blocages = blocages;
    setCombatEntrant({
      ...combatEntrant,
      blocages,
      repartitions: recalculerRepartitions(combatEntrant.attaquants, blocages, 'sorcier'),
    });
    if (modePvp) void envoyerIntentionPvp({ type: 'preparer-blocage', blocages });
    if (!retireDeCetteAttaque) signalerTutoriel('bloqueur-assigne', { attaquantId, bloqueurId });
    animerEntites([attaquantId, bloqueurId], retireDeCetteAttaque ? 'unblock' : 'block', 700);
  };

  const commencerGlisserBloqueur = (bloqueurId) => {
    clicApresGlisserBloqueurRef.current = bloqueurId;
    setBloqueurSelectionne(null);
    setBloqueurGlisse(bloqueurId);
  };

  const terminerGlisserBloqueur = (bloqueurId) => {
    setBloqueurGlisse(null);
    window.setTimeout(() => {
      if (clicApresGlisserBloqueurRef.current === bloqueurId) clicApresGlisserBloqueurRef.current = null;
    }, 300);
  };

  const resoudreCombatIndividuel = (cote, combat) => {
    const champAvant = prendreInstantaneChamp();
    const positionsImpact = positionsCombatClassique(tableRef.current, champAvant);
    const debutJournal = rpgNombreDestructions(duel);
    const res = rpgResoudreAttaqueIndividuelleClassique(duel, cote);
    if (!res.ok) { jouerSfx('erreur'); force(); return; }
    const id = combat.attaquants[0];
    const noms = Object.fromEntries(champAvant.map((carte) => [carte.entityId, carte.name]));
    noms['avatar:joueur'] = nomJoueurAffiche;
    noms['avatar:sorcier'] = nomSorcierAdverse;
    const impact = cinematiqueCombatClassique(combat, cote, res, positionsImpact, noms);
    const vaincu = animationsReduites() ? null : campDuCoupFinal(rpgVainqueur(duel), res.resume.frappeSorcier);
    const ralenti = vaincu ? RETARD_RALENTI : 0;
    if (vaincu) setCoupFinal({ token: `final-${sequenceImpactClassiqueRef.current}`, camp: vaincu });
    if (impact) {
      const token = ++sequenceImpactClassiqueRef.current;
      // Ces minuteries visuelles ne doivent pas être annulées par la fin d'un
      // tour IA, mais sont nettoyées au changement de partie et au démontage.
      const programmerNettoyage = (rappel, duree) => {
        const timer = window.setTimeout(() => {
          animationsVisuellesTimersRef.current = animationsVisuellesTimersRef.current.filter((idTimer) => idTimer !== timer);
          rappel();
        }, dureeAnimation(duree));
        animationsVisuellesTimersRef.current.push(timer);
      };
      setImpactsCombatClassique((courants) => [...courants,
        { ...rpgMobaDecalerChiffres(impact, courants), token }].slice(-32));
      programmerNettoyage(() => setImpactsCombatClassique((courants) => courants.filter((effet) => effet.token !== token)), 1200 + ralenti);
      if (impact.impacts.length && !animationsReduites()) {
        // Le sol reste fendu plus longtemps que le chiffre ne s'affiche.
        setPoidsVisibles((courants) => [...courants, { ...impact, token }].slice(-6));
        programmerNettoyage(() => setPoidsVisibles((courants) => courants.filter((effet) => effet.token !== token)), DUREE_POIDS + ralenti);
      }
      if (impact.projectileRate && !animationsReduites()) {
        const tir = { ...impact.projectileRate, id: `classique-rate-${token}` };
        setProjectilesVisibles((courants) => [...courants, tir].slice(-32));
        programmerNettoyage(() => setProjectilesVisibles((courants) => courants.filter((autre) => autre.id !== tir.id)), 650);
      }
    }
    // Le duel individuel n'a pas de ligne de charge, mais son bond vise tout
    // de même la créature désignée (ou le sorcier en attaque directe).
    if (!res.annule && !animationsReduites()) {
      const cibleBond = combat.blocages?.[id]?.[0] ?? combat.cibleIndividuelle?.cibleId ?? combat.ciblesAttaque?.[id] ?? 'sorcier';
      releverVecteursBond(cote, [id], { [id]: cibleBond }, champAvant);
    }
    animerModificationsChamp(champAvant, res.annule ? [] : [id], debutJournal);
    for (const son of rpgSonsResolutionCombat(res.resume)) jouerSfx(son.nom, son.delai);
    if (res.resume.frappeSorcier > 0 || res.resume.frappeSorcierAbsorbee > 0) {
      declencherImpactEcran(cote === 'joueur' ? 'dealt' : 'received', { attaqueDirecte: true });
    }
    setCombatEntrant(null); setCibleEnCours(null); setBloqueurSelectionne(null);
    if (!res.annule) signalerTutoriel(cote === 'joueur' ? 'attaque-confirmee' : 'combat-adverse-resolu', { entites: [id], attaquants: [id] });
    if (cote === 'joueur' && res.choisirNouvelleCible) {
      setPhase(true); setAttaquants([res.attaquantId]); setCiblesAttaque({});
    }
    force();
    if (cote === 'sorcier' && !rpgVainqueur(duel)) {
      const reprendre = () => declarerAttaqueSorcier(res.choisirNouvelleCible ? res.attaquantId : null);
      if (!pauseSiAttenteJoueur(reprendre)) later(reprendre, delaiReflexionSorcier());
    }
  };

  const resoudreAttaqueEnnemie = () => {
    if (!combatEntrant || duel.arriveeEnAttente) return;
    if (!combatCollectif && combatEntrant.cibleIndividuelle) {
      if (modePvp) {
        void envoyerIntentionPvp({ type: 'bloquer', blocages: {} }).then((reponse) => {
          if (reponse?.ok) { setCombatEntrant(null); setBloqueurSelectionne(null); }
        });
      } else resoudreCombatIndividuel('sorcier', combatEntrant);
      return;
    }
    const attaquantsVivants = combatEntrant.attaquants
      .filter((id) => duel.sorcier.creatures.some((entite) => entite.id === id));
    if (!attaquantsVivants.length) {
      rpgFermerFenetreReponse(duel);
      setCombatEntrant(null);
      if (modePvp) void envoyerIntentionPvp({ type: 'bloquer', blocages: {}, repartitions: null });
      else apresCombatSorcier();
      force();
      return;
    }
    const vivants = new Set(attaquantsVivants);
    // Un attaquant rapide qui frappe une créature ne reçoit pas de bloqueur :
    // sa frappe a déjà clos son attaque.
    const blocages = Object.fromEntries(Object.entries(combatEntrant.blocages)
      .filter(([id]) => vivants.has(id))
      .map(([id, idsBloqueurs]) => [id, combatEntrant.ciblesAttaque?.[id] ? [] : idsBloqueurs.filter((bloqueurId) => duel.joueur.creatures.some((entite) => entite.id === bloqueurId))]));
    const sonAttaque = rpgCombatSound(duel, attaquantsVivants, blocages);
    const sonFrappeDirecte = rpgCombatSound(duel, attaquantsVivants);
    const champAvantAttaque = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    if (modePvp) rpgSyncCompteurEntites(duel);
    const res = rpgLancerAttaque(
      duel,
      'sorcier',
      attaquantsVivants,
      blocages,
      null, // Le moteur partage les blessures après les capacités du Sahir.
      combatEntrant.attaquantsBloques ?? null,
      Object.fromEntries(Object.entries(combatEntrant.ciblesAttaque ?? {})
        .filter(([id]) => attaquantsVivants.includes(id))),
      {
        attaqueDeclaree: true,
        bannieresAppliquees: Boolean(combatEntrant.bannieresAppliquees),
        tributDirectsPayes: combatEntrant.tributDirectsPayes ?? null,
      },
    );
    if (!res.ok) {
      jouerSfx('erreur');
      force();
      return;
    }
    if (modePvp) {
      void envoyerIntentionPvp({ type: 'bloquer', blocages, repartitions: null });
    }
    const frappeDirecte = res.resume.frappeSorcier > 0;
    // La flèche de l'Attaque ciblée et le coup d'épée du corps à corps sont
    // deux sons distincts : une frappe ciblée seule ne fait plus entendre
    // l'acier (`rpgAttackAudio.js`).
    const sonsCombat = rpgSonsResolutionCombat(res.resume, { sonMelee: sonAttaque ?? 'player_attack_hit' });
    jouerSfx('combat');
    for (const son of sonsCombat) jouerSfx(son.nom, son.delai);
    if (frappeDirecte) jouerSfx(sonFrappeDirecte ?? 'degats', 0.18);
    // La ligne de charge se trace avant le bond : qui frappe qui, lisible
    // avant l'impact. Cible désignée (coup rapide), premier bloqueur, ou plaque.
    const ciblesChargeEnnemie = Object.fromEntries(attaquantsVivants.map((id) => [
      id,
      combatEntrant.ciblesAttaque?.[id] ?? (res.resume.attaquantsLiberes?.includes(id) ? 'sorcier' : blocages[id]?.[0]) ?? 'sorcier',
    ]));
    declencherLignesCharge('sorcier', attaquantsVivants, ciblesChargeEnnemie, champAvantAttaque);
    animerModificationsChamp(champAvantAttaque, attaquantsVivants, debutJournalDestructions);
    rpgFermerFenetreReponse(duel);
    if (!modePvp) duel.combatDeclare = null;
    setCombatEntrant(null);
    setCibleEnCours(null);
    if (frappeDirecte) declencherImpactEcran('received', { attaqueDirecte: true });
    signalerTutoriel('combat-adverse-resolu', { attaquants: attaquantsVivants });
    if (!modePvp) apresCombatSorcier();
    force();
  };

  const resoudreAttaqueJoueur = (combat = combatEntrant) => {
    if (!combat || combat.coteAttaquant !== 'joueur') return;
    // Phase de blocage : une fois les blocages acceptés, le sorcier a lui aussi
    // la main pour un sort de réponse avant les blessures.
    {
      const champAvantReponse = prendreInstantaneChamp();
      const debutJournalReponse = rpgNombreDestructions(duel);
      const reponse = rpgSorcierMagieRapide(duel, rng, combat);
      if (reponse) {
        const carteReponse = cardById(reponse.carteId);
        const sonReponse = sonSortAuLancement(carteReponse);
        if (sonReponse) jouerSfx(sonReponse);
        if (carteReponse?.kind === 'magie') {
          annoncerMagieSorcier(carteReponse, describeAnnouncedMagicTarget(
            carteReponse, reponse.cibleId ?? null, duel, sorcierArtId, portraitSorcierAdverse,
          ));
        } else {
          declencherGelMasse(carteReponse, 'sorcier');
        }
        animerModificationsChamp(champAvantReponse, [], debutJournalReponse);
      }
    }
    if (!combatCollectif && combat.cibleIndividuelle) {
      if (pauseSiAttenteJoueur(() => resoudreCombatIndividuel('joueur', combat))) return;
      resoudreCombatIndividuel('joueur', combat); return;
    }
    const attaquantsVivants = combat.attaquants
      .filter((id) => duel.joueur.creatures.some((entite) => entite.id === id));
    if (!attaquantsVivants.length) {
      rpgFermerFenetreReponse(duel);
      rpgDefinirPhase(duel, 'principale2');
      setCombatEntrant(null);
      force();
      return;
    }

    const bloqueursVivants = new Set(duel.sorcier.creatures
      .filter((entite) => !entite.attaquee)
      .map((entite) => entite.id));
    // Une frappe rapide clôt l'attaque de son attaquant : aucun bloqueur ne
    // s'interpose devant lui, même si une affectation traînait.
    const blocages = Object.fromEntries(attaquantsVivants.map((id) => [
      id,
      combat.ciblesAttaque?.[id]
        ? []
        : (combat.blocages[id] ?? []).filter((bloqueurId) => bloqueursVivants.has(bloqueurId)),
    ]));
    const attaquantsBloques = (combat.attaquantsBloques
      ?? combat.attaquants.filter((id) => combat.blocages[id]?.length))
      .filter((id) => attaquantsVivants.includes(id));
    const sonAttaque = rpgCombatSound(duel, attaquantsVivants, blocages);
    const sonFrappeDirecte = rpgCombatSound(duel, attaquantsVivants);
    const champAvantAttaque = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    const res = rpgLancerAttaque(
      duel,
      'joueur',
      attaquantsVivants,
      blocages,
      null, // Ne pas figer un partage calculé avant les dégâts préalables.
      attaquantsBloques,
      Object.fromEntries(Object.entries(combat.ciblesAttaque ?? {})
        .filter(([id]) => attaquantsVivants.includes(id))),
      {
        attaqueDeclaree: true,
        bannieresAppliquees: Boolean(combat.bannieresAppliquees),
        prioritesRepartition: combat.prioritesRepartition ?? null,
        tributDirectsPayes: combat.tributDirectsPayes ?? null,
      },
    );
    if (!res.ok) {
      jouerSfx('erreur');
      force();
      return;
    }

    // Une frappe ciblée siffle comme une flèche ; le corps à corps garde le
    // coup d'épée. Les deux peuvent coexister (deux attaquants), jamais se
    // remplacer (`rpgAttackAudio.js`).
    const sonsCombat = rpgSonsResolutionCombat(res.resume, { sonMelee: sonAttaque ?? 'player_attack_hit' });
    jouerSfx('combat');
    for (const son of sonsCombat) jouerSfx(son.nom, son.delai);
    if (res.resume.frappeSorcier > 0) {
      jouerSfx(sonFrappeDirecte ?? 'player_attack_hit', 0.18);
    }
    // Rien d'autre ici : une Attaque ciblée ne fait entendre que sa flèche. Le
    // repli `block_impact` qui suivait un raté était de l'acier — le joueur y
    // entendait l'épée qu'il n'avait pas demandée (`rpgAttackAudio.js`).
    // La ligne de charge se trace avant le bond : cible désignée (coup
    // rapide), premier bloqueur, ou la plaque du sorcier en attaque directe.
    const ciblesChargeJoueur = Object.fromEntries(attaquantsVivants.map((id) => [
      id,
      combat.ciblesAttaque?.[id] ?? (res.resume.attaquantsLiberes?.includes(id) ? 'sorcier' : blocages[id]?.[0]) ?? 'sorcier',
    ]));
    declencherLignesCharge('joueur', attaquantsVivants, ciblesChargeJoueur, champAvantAttaque);
    animerModificationsChamp(champAvantAttaque, attaquantsVivants, debutJournalDestructions);
    if (res.resume.frappeSorcier > 0) declencherImpactEcran('dealt', { attaqueDirecte: true });
    rpgFermerFenetreReponse(duel);
    setCombatEntrant(null);
    setCibleEnCours(null);
    signalerTutoriel('attaque-confirmee', { entites: attaquantsVivants });
    force();
  };

  const resoudreCombat = () => {
    if (!combatCollectif && combatEntrant?.cibleIndividuelle) { resoudreAttaqueEnnemie(); return; }
    if (combatEntrant?.coteAttaquant === 'sorcier' && !combatEntrant.blocagesDeclares) {
      if (!repartitionValide || !blocageForceValide) return;
      setBloqueurSelectionne(null);
      setCombatEntrant((courant) => courant && ({
        ...courant,
        blocagesDeclares: true,
        attaquantsBloques: courant.attaquants.filter((id) => courant.blocages[id]?.length),
      }));
      return;
    }
    if (combatEntrant?.coteAttaquant === 'joueur') resoudreAttaqueJoueur();
    else resoudreAttaqueEnnemie();
  };

  // Le tutoriel conserve son choix de bloqueurs. En duel
  // individuel, seuls les choix déjà ouverts ou une carte jouable retiennent
  // l'attaque ; on revérifie après chaque réponse et à l'expiration du délai.
  const resolutionAttaqueAutomatique = Boolean(!flashCarte && !impactOrbe.actif && !modePvp && !tutorielActif && !combatCollectif && combatEntrant?.coteAttaquant === 'sorcier'
    && combatEntrant.cibleIndividuelle && duel.combatDeclare?.cote === 'sorcier' && duel.fenetreReponse
    && !rpgVainqueur(duel) && !duel.annonce && !duel.arriveeEnAttente && !duel.effetCreatureEnAttente
    && !duel.destructionsEnAttente?.length && !duel.siteEnAttente && !duel.boualemEnAttente && !duel.defausseEnAttente
    && !carteEnVol && !cibleEnCours && !poseEnCours && !retourDeckEnCours && !sacrificeEnCours && !sacrificeFx
    && !apercuAppui && !apercuCatalogue && !cimetiereOuvert && !reserveAscensionOuverte && !navParametresOuvert && !messagerieVoletOuvert
    && (duel.combatDeclare?.cibleIndividuelle?.interrompueParEmbuscade
      || (!rpgEffetsReponseDisponibles(duel, 'joueur').length && !duel.joueur.main.some((id) => peutJouerCarte(cardById(id))))));
  resolutionAttaqueAutoRef.current = { possible: resolutionAttaqueAutomatique, duel,
    combat: duel.combatDeclare, resoudre: resoudreAttaqueEnnemie,
    verifier: () => Boolean(duel.fenetreReponse && !rpgVainqueur(duel) && !duel.annonce
      && !duel.arriveeEnAttente && !duel.effetCreatureEnAttente && !duel.destructionsEnAttente?.length
      && !duel.siteEnAttente && !duel.boualemEnAttente && !duel.defausseEnAttente
      && (duel.combatDeclare?.cibleIndividuelle?.interrompueParEmbuscade
        || (!rpgEffetsReponseDisponibles(duel, 'joueur').length && !duel.joueur.main.some((id) => peutJouerCarte(cardById(id)))))) };

  // Fin de tour du joueur : phase de fin. Le sorcier peut y jouer une magie
  // rapide (il garde son mana d'un tour à l'autre) ; puis le tour se ferme.
  const finDuTour = () => {
    if (!monTour || combatEntrant) { jouerSfx('erreur'); return; }
    // Le Ghul des cendres attend sa victime : le tour ne se ferme pas tant que
    // le joueur n'a pas cliqué la créature qui encaisse.
    if (duel.destructionsEnAttente?.[0]?.cote === 'joueur' || duel.siteEnAttente?.cote === 'joueur'
      || duel.boualemEnAttente?.cote === 'joueur') {
      jouerSfx('erreur'); force(); return;
    }
    if (choixManaEssaiOuvert) { jouerSfx('erreur'); return; }
    if (retourDeckEnCours || sacrificeEnCours || sacrificeEnCoursRef.current) { jouerSfx('erreur'); return; }
    // Mode sans terrains : plus de six cartes en main à la fin du tour ? Le
    // tour se suspend, le joueur CHOISIT ses défausses (l'attente du moteur),
    // et `defausserCarteMain` relance cette fermeture quand la main est à six.
    // Une défausse d'EFFET déjà en attente (le Butin d'un Chien du guet) ne
    // suspend rien : elle garde son comportement historique, refermée
    // d'office par la fermeture du tour.
    const defausseEffetEnAttente = duel.defausseEnAttente?.cote === 'joueur'
      && duel.defausseEnAttente.restant > 0
      && duel.defausseEnAttente.motif !== 'fin-de-tour';
    if (!defausseEffetEnAttente && rpgPreparerDefausseFinDeTour(duel, 'joueur') > 0) {
      if (modePvp) void envoyerIntentionPvp({ type: 'preparer-defausse-fin-tour' });
      finTourApresDefausseRef.current = true;
      jouerSfx('select');
      force();
      return;
    }
    invaliderAnnulation();
    setPhase(false);
    setAttaquants([]);
    setCiblesAttaque({});
    setCibleEnCours(null);
    setPoseEnCours(null);
    setActivationEnCours(null);
    setChampionActivationId(null);
    if (modePvp) {
      // Le serveur accorde la priorité adverse avant la fermeture du tour si
      // une Embuscade (ou un sort de réponse) est réellement jouable.
      if (rpgPeutRepondre(duel, 'sorcier')) rpgOuvrirFinDeTour(duel);
      else if (terminerTourEtDetecterDegatsJoueur()) declencherImpactEcran('received');
      void envoyerIntentionPvp({ type: 'fin-de-tour' });
      force();
      return;
    }
    rpgOuvrirFinDeTour(duel);

    const fermerTour = () => {
      if (pauseSiAttenteJoueur(fermerTour)) return;
      if (rpgVainqueur(duel)) { force(); return; }
      sorcierApresCombatRef.current = false;
      if (terminerTourEtDetecterDegatsJoueur()) declencherImpactEcran('received');
      signalerTutoriel('fin-de-tour');
      if (annoncerTutorielScripte()) {
        setApercuAppui(null);
        setApercuSurvol(null);
      }
      force();
      if (rpgVainqueur(duel) || duel.tour !== 'sorcier') return;
      const commencerSorcier = () => {
        try {
          if (pauseSiAttenteJoueur(commencerSorcier)) return;
          if (duel.tour !== 'sorcier' || rpgVainqueur(duel)) return;
          const champAvantIA = prendreInstantaneChamp();
          const debutJournalDestructions = rpgNombreDestructions(duel);
          rpgSorcierPrepareTerrain(duel);
          animerModificationsChamp(champAvantIA, [], debutJournalDestructions);
          annoncerSuivantSorcier();
        } catch (err) {
          console.error('[IA] commencerSorcier:', err);
          if (duel.tour === 'sorcier' && !rpgVainqueur(duel)) finirTourSorcier();
        }
      };
      const attenteEvolutions = dureeEvolutionsRef.current;
      dureeEvolutionsRef.current = 0;
      later(commencerSorcier, Math.max(700, delaiReflexionSorcier(), attenteEvolutions));
    };

    // L'adversaire des leçons ne joue que les actions scénarisées : les
    // sorts de réponse ne doivent pas être gaspillés à la fin du tour.
    if (tutorielActif || !rpgPeutRepondre(duel, 'sorcier')) {
      force();
      later(fermerTour, 600);
      return;
    }
    force();
    later(() => {
      try {
        const champAvant = prendreInstantaneChamp();
        const debutJournalDestructions = rpgNombreDestructions(duel);
        const degatsAvant = prendreInstantaneDegatsJoueur();
        const reponse = rpgSorcierMagieRapide(duel, rng);
        if (reponse) {
          const carte = cardById(reponse.carteId);
          const sonReponse = reponse.renvoiMain
            ? 'creature_return'
            : sonSortAuLancement(carte);
          if (sonReponse) jouerSfx(sonReponse);
          annoncerMagieSorcier(carte, describeAnnouncedMagicTarget(
            carte, reponse.cibleId ?? null, duel, sorcierArtId, portraitSorcierAdverse,
          ));
          animerModificationsChamp(champAvant, [], debutJournalDestructions,
            [reponse.renvoiEntityId]);
          if (joueurToucheDepuis(degatsAvant)) declencherImpactEcran('received');
        }
        force();
        if (!pauseSiAttenteJoueur(fermerTour)) later(fermerTour, reponse ? 1100 : 300);
      } catch (err) {
        console.error('[IA] réponse fin de tour:', err);
        if (!pauseSiAttenteJoueur(fermerTour)) later(fermerTour, 300);
      }
    }, 600);
  };

  // Fin de tour du sorcier : le joueur peut répondre, ou
  // passer. Sans réponse jouable en main, la fenêtre se referme d'elle-même.
  const passerFinTourSorcier = () => {
    if (duel.arriveeEnAttente) return;
    if (pauseSiAttenteJoueur(passerFinTourSorcier)) return;
    if (duel.finDeTour?.cote !== 'sorcier') return;
    if (transitionTourRef.current) return;
    transitionTourRef.current = true;
    later(() => {
      transitionTourRef.current = false;
      if (terminerTourEtDetecterDegatsJoueur()) declencherImpactEcran('received');
      if (modePvp) void envoyerIntentionPvp({ type: 'passer-fin-de-tour' });
      force();
    }, 600);
  };

  const passerEffetCreature = () => {
    if (!duel.effetCreatureEnAttente || duel.arriveeEnAttente || sacrificeFx) return;
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    const res = rpgResoudreEffetCreatureEnAttente(duel, 'joueur');
    if (!res.ok) { jouerSfx('erreur'); return; }
    animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
    jouerSfx('pass');
    if (modePvp) void envoyerIntentionPvp({ type: 'passer-effet' });
    const reprendre = repriseSorcierRef.current;
    repriseSorcierRef.current = null;
    force();
    if (!modePvp && reprendre) later(reprendre, delaiReflexionSorcier());
  };

  const contrerEffetCreature = (id) => {
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    const res = rpgActiverEffetReponse(duel, 'joueur', id);
    if (!res.ok) { jouerSfx('erreur'); return; }
    animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
    jouerSfx('card_countered');
    if (modePvp) void envoyerIntentionPvp({ type: 'activer-reponse', entiteId: id });
    const reprendre = repriseSorcierRef.current;
    repriseSorcierRef.current = null;
    force();
    if (!modePvp && reprendre) later(reprendre, delaiReflexionSorcier());
  };

  const finirTourSorcier = () => {
    if (pauseSiAttenteJoueur(finirTourSorcier)) return;
    sorcierApresCombatRef.current = false;
    if (rpgVainqueur(duel)) { force(); return; }
    // Les créatures restées disponibles peuvent préparer leur défense, sans
    // renoncer à une attaque que le plan de l'IA voulait encore réaliser.
    if (!tutorielActif) for (const entite of duel.sorcier.creatures) {
      if (rpgPeutDefendre(duel, 'sorcier', entite.id)) rpgDefendre(duel, 'sorcier', entite.id);
    }
    rpgOuvrirFinDeTour(duel);
    const etape = tutorielActif && etapesTutoriel.find((step) => step.id === etapeTutorielIdRef.current);
    if (etape?.skipOpponentTurn || !rpgPeutRepondre(duel, 'joueur')) {
      passerFinTourSorcier();
      return;
    }
    force();
  };

  // Après le combat du sorcier : deuxième phase principale (il peut encore
  // annoncer des cartes, le joueur répond comme d'habitude), puis fin de tour.
  const apresCombatSorcier = () => {
    try {
    if (!modePvp) duel.combatDeclare = null;
    if (rpgVainqueur(duel)) { force(); return; }
    // Le combat du sorcier vient peut-être de tuer votre Ghul : sa capacité
    // attend votre clic, le sorcier reprendra ensuite.
    if (pauseSiAttenteJoueur(apresCombatSorcier)) return;
    // Le combat individuel enchaîne les frappes depuis la phase principale.
    // Le passer en principale2 empêchait un renfort avec Rapidité (le Djinn
    // de foudre) d’attaquer et relançait indéfiniment cette même transition.
    rpgDefinirPhase(duel, combatCollectif ? 'principale2' : 'principale');
    sorcierApresCombatRef.current = true;
    later(annoncerSuivantSorcier, delaiReflexionSorcier());
    } catch (err) {
      // Une erreur de transition post-combat ne doit pas laisser le tour
      // IA suspendu : on va directement à la fin du tour.
      console.error('[IA] apresCombatSorcier:', err);
      finirTourSorcier();
    }
  };

  // Une leçon peut scénariser l'annonce du sorcier : la carte est posée sur la
  // pile sans passer par l'IA, avec sa cible réelle. Le joueur la contre ou la
  // laisse passer comme n'importe quelle annonce ; la résolution paie.
  const annoncerTutorielScripte = () => {
    if (!tutorielActif) return false;
    const etape = etapesTutoriel.find((step) => step.id === etapeTutorielIdRef.current);
    const spec = etape?.scriptedAnnonce;
    if (!spec) return false;
    if (duel.annonce) return duel.annonce.carteId === spec.cardId;
    const carte = cardById(spec.cardId);
    if (!carte || !duel.sorcier.main.includes(spec.cardId)) return false;
    if (!rpgPeutPayer(duel.sorcier, carte)) return false;
    const cibleId = spec.cible === 'creature-joueur'
      ? (spec.cibleCarteId
        ? duel.joueur.creatures.find((entite) => entite.carteId === spec.cibleCarteId)?.id
        : null) ?? duel.joueur.creatures[0]?.id ?? null
      : spec.cible === 'sorcier' ? 'sorcier' : null;
    if (spec.cible === 'creature-joueur' && !cibleId) return false;
    duel.annonce = { cote: 'sorcier', carteId: spec.cardId, cibleId, cibleAllieeId: null };
    duel.fenetreReponse = true;
    duel.log.push(`Le sorcier annonce ${carte.name}.`);
    return true;
  };

  // Le résultat attend la même file de minuteries que le tour : afficher un
  // flash de carte ne doit pas faire jouer le coup suivant en arrière-plan.
  const demanderDecisionSorcier = (type, suite) => {
    if (calculSorcierRef.current) {
      calculSorcierRef.current.abort();
      calculSorcierRef.current = null;
    }
    const controle = new AbortController();
    const session = sessionDuelRef.current;
    const instantane = rpgInstantaneIA(duel);
    calculSorcierRef.current = controle;
    const actuelle = () => !controle.signal.aborted && duelRef.current === duel
      && sessionDuelRef.current === session && duel.tour === 'sorcier' && !rpgVainqueur(duel);
    void iaWorkerRef.current.calculer(type, instantane, { signal: controle.signal }).then(valeur => {
      if (!actuelle()) { if (calculSorcierRef.current === controle) calculSorcierRef.current = null; return; }
      later(() => {
        if (calculSorcierRef.current === controle) calculSorcierRef.current = null;
        if (!actuelle()) return;
        try {
          if (!rpgInstantaneIAToujoursValide(duel, instantane)) { annoncerSuivantSorcier(); return; }
          if (pauseSiAttenteJoueur(annoncerSuivantSorcier)) return;
          suite(valeur);
        } catch (erreur) {
          console.error('[IA] résultat asynchrone:', erreur);
          finirTourSorcier();
        }
      }, 0);
    }).catch(erreur => {
      if (calculSorcierRef.current === controle) calculSorcierRef.current = null;
      if (erreur.name === 'AbortError' || !actuelle()) return;
      console.error('[IA] calcul asynchrone:', erreur);
      void (async () => {
        try {
          const { calculerDecisionIA } = await import('./rpgIAWorkerTasks.js');
          if (!actuelle()) return;
          const valeur = calculerDecisionIA({ type, instantane, graine: Math.floor(Math.random() * 4294967296) });
          later(() => {
            if (!actuelle()) return;
            try {
              if (!rpgInstantaneIAToujoursValide(duel, instantane)) { annoncerSuivantSorcier(); return; }
              if (pauseSiAttenteJoueur(annoncerSuivantSorcier)) return;
              suite(valeur);
            } catch (e) {
              console.error('[IA] secours résultat:', e);
              finirTourSorcier();
            }
          }, 0);
        } catch (e2) {
          console.error('[IA] secours calcul:', e2);
          later(finirTourSorcier, 0);
        }
      })();
    });
  };

  // Le sorcier annonce sa carte suivante. Le joueur répond, ou laisse passer.
  const annoncerSuivantSorcier = () => {
    try {
      return annoncerSuivantSorcierInterne();
    } catch (err) {
      console.error('[IA] annoncerSuivantSorcier:', err);
      finirTourSorcier();
    }
  };
  const annoncerSuivantSorcierInterne = () => {
    if (rpgVainqueur(duel)) {
      force();
      return;
    }
    if (pauseSiAttenteJoueur(annoncerSuivantSorcier)) return;
    if (annoncerTutorielScripte()) {
      setApercuAppui(null);
      setApercuSurvol(null);
      force();
      return;
    }
    if (tutorielActif && etapeTutorielIdRef.current) {
      const etape = etapesTutoriel.find((step) => step.id === etapeTutorielIdRef.current);
      if (etape && etape.kind !== 'waiting') {
        force();
        return;
      }
    }
    // Avant ses achats, le sorcier prépare d'abord son boss, puis accélère
    // l'étal pour ouvrir les cartes chères, et investit enfin dans sa Structure.
    if (!tutorielActif && !sorcierApresCombatRef.current
      && (rpgPreparerBossIA(duel, 'sorcier').ok
        || rpgAmeliorerEtalIA(duel, 'sorcier').ok
        || rpgAmeliorerStructureIA(duel, 'sorcier').ok
        || rpgEvoluerCreatureIA(duel, 'sorcier').ok)) {
      force();
      later(annoncerSuivantSorcier, delaiReflexionSorcier());
      return;
    }
    // Les scénarios à générateur injecté gardent leur chemin synchrone :
    // une fonction RNG de test ne peut pas être transférée au worker.
    if (!tutorielActif && rng === Math.random) {
      demanderDecisionSorcier('classique-annonce', ({ annonce, messages }) => {
        if (annonce) {
          duel.annonce = annonce;
          duel.fenetreReponse = true;
          duel.log.push(...messages);
        }
        poursuivreAnnonceSorcier(annonce);
      });
      return;
    }
    const annonce = (tutorielActif && etapeTutorielIdRef.current)
      ? null
      : rpgSorcierAnnonceSuivante(duel, rng);
    poursuivreAnnonceSorcier(annonce);
  };
  const poursuivreAnnonceSorcier = (annonce) => {
    if (!annonce && !tutorielActif && (rpgAmeliorerEtalIA(duel, 'sorcier').ok || rpgRenouvelerEtalIA(duel, 'sorcier').ok)) {
      force();
      later(annoncerSuivantSorcier, delaiReflexionSorcier());
      return;
    }
    if (!annonce && sorcierApresCombatRef.current) {
      // Même sélecteur que la déclaration réelle : un assaut collectif
      // jugé possible n’est pas forcément une frappe individuelle utile.
      const attaqueRestante = combatCollectif
        ? rpgChoisirAttaquants(duel, 'sorcier', { ia: duel.sorcier.ia, rng }).length > 0
        : Boolean(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier'));
      if (!attaqueRestante) {
        finirTourSorcier();
        return;
      }
      sorcierApresCombatRef.current = false;
    }
    if (!annonce) {
      // Cartes épuisées : le sorcier dépense son mana restant avant de
      // déclarer ses attaques — d'abord ses armes activables (le Bâton des
      // citernes appelle ses serpents), puis ses capacités activées (la
      // foudre du Père des corbeaux).
      const champAvantActivation = prendreInstantaneChamp();
      const debutJournalActivation = rpgNombreDestructions(duel);
      const armesActivees = rpgSorcierActiverArmes(duel).length;
      if (armesActivees) {
        animerModificationsChamp(champAvantActivation, [], debutJournalActivation);
        jouerSfx('apparition');
        force();
        later(annoncerSuivantSorcier, delaiReflexionSorcier());
        return;
      }
      const activerPuisAttaquer = (options = {}) => {
        const capacitesActivees = rpgSorcierActiverCapacitesIA(duel, rng, { differerResolution: true, ...options });
        if (capacitesActivees.length) {
          if (capacitesActivees[0].activationDifferee) {
            activationDiffereeRef.current = { duel, avant: champAvantActivation, debut: debutJournalActivation, flashId: duel.flashCarteSeq, vu: false, reprendre: annoncerSuivantSorcier };
          } else animerModificationsChamp(champAvantActivation, [], debutJournalActivation);
          force();
          return;
        }
        declarerAttaqueSorcier();
      };
      if (!tutorielActif && rng === Math.random) demanderDecisionSorcier('classique-activation', coupPrepare => activerPuisAttaquer({ coupPrepare }));
      else activerPuisAttaquer();
      return;
    }
    // L'annonce prend la scène : un aperçu déjà ouvert se range, un glisser en
    // cours ne lâche pas sa carte. Un appui long encore en cours, lui, garde sa
    // chance de s'ouvrir — l'annonce ne doit jamais rendre « muet » le geste du
    // joueur ; son volet s'affichera au-dessus du voile de l'annonce.
    touchDragRef.current?.();
    touchDragRef.current = null;
    setApercuAppui(null);
    setApercuSurvol(null);
    preparerReagencement();
    force();
  };

  // « Répondre » ferme uniquement l’aperçu : l’annonce reste en attente et
  // les sorts de réponse de la main restent jouables.
  const repondreAAnnonce = () => {
    if (!duel.annonce) { jouerSfx('erreur'); return; }
    if (tutorielActif && etapeTutoriel?.on === 'annonce-passee') {
      jouerSfx('erreur');
      return;
    }
    setApercuSurvol(null);
    // Si le focus était dans l'annonce, le ramener sur sa commande compacte
    // au lieu de l'abandonner au document lorsque la fenêtre disparaît.
    retourFocusAnnonceRef.current = Boolean(shellRef.current?.querySelector('.rpg-annonce-sort')?.contains(document.activeElement));
    signalerTutoriel('annonce-repondue', { cardId: duel.annonce.carteId });
    setApercuAnnonceDemande({ annonce: duel.annonce, ouvert: false });
  };

  const rouvrirApercuAnnonce = () => {
    if (!duel.annonce) return;
    setApercuSurvol(null);
    setApercuAnnonceDemande({ annonce: duel.annonce, ouvert: true });
  };

  const activerEffetReponseAnnonce = (id, cibleId = null) => {
    // En ligne, la main adverse est masquée dans la vue locale : seul
    // l'arbitre possède les cartes nécessaires pour valider et payer l'annonce.
    if (modePvp) {
      if (pvpEnVolCountRef.current) return;
      void envoyerIntentionPvp({ type: 'activer-reponse', entiteId: id, cibleId }).then((res) => {
        if (res?.ok === false) jouerSfx('erreur');
        else jouerSfx('card_countered');
      });
      return;
    }
    const champAvantAction = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    const resultat = rpgActiverEffetReponse(duel, 'joueur', id, { cibleId });
    if (!resultat.ok) { jouerSfx('erreur'); force(); return; }
    animerModificationsChamp(champAvantAction, [], debutJournalDestructions);
    jouerSfx('card_countered');
    setApercuSurvol(null);
    force();
    if (!resultat.reponseAttaque) later(annoncerSuivantSorcier, delaiReflexionSorcier());
  };

  // « Laisser passer » : la carte annoncée se résout (un contre du joueur peut la défaire).
  const laisserPasser = () => {
    if (duel.arriveeEnAttente || sacrificeEnCoursRef.current || carteEnVol) return;
    if (!duel.annonce) { jouerSfx('erreur'); return; }
    if (tutorielActif && etapeTutoriel && etapeTutoriel.on !== 'annonce-passee') {
      jouerSfx('erreur');
      return;
    }
    const carteAnnoncee = cardById(duel.annonce.carteId);
    // La cible est décrite AVANT la résolution : elle efface l'annonce.
    const cibleAnnoncee = describeAnnouncedMagicTarget(
      carteAnnoncee, duel.annonce.cibleId, duel, sorcierArtId, portraitSorcierAdverse,
    );
    setApercuSurvol(null);
    jouerSfx('pass');
    const annonceCourante = duel.annonce;
    const sacrifices = rpgSacrificesAnnonceSorcier(duel);
    const champ = prendreInstantaneChamp();
    const victimes = (sacrifices ?? []).map((id) => champ.find((entite) => entite.entityId === id)).filter(Boolean);
    if (victimes.length && victimes.length === sacrifices.length) {
      const token = ++sequenceAnimationRef.current;
      const effets = victimes.map((entite) => ({ ...entite, effectId: `invocation-${token}-${entite.entityId}` }));
      sacrificeEnCoursRef.current = { cote: 'sorcier', carteId: carteAnnoncee?.id, sacrificeIds: sacrifices, token, attendus: effets.map((v) => v.effectId),
        termines: new Set(), finPlanifiee: false,
        resoudre: () => {
          if (duel.annonce === annonceCourante) resoudreAnnonceSorcier(carteAnnoncee, cibleAnnoncee, sacrifices, true);
        } };
      setSacrificeFx({ victimes: effets, token });
      jouerSfx('destruction');
      const duree = animationsReduites() ? SACRIFICE_ANIMATION.reduit
        : dureeAnimation(SACRIFICE_ANIMATION.cercle + SACRIFICE_ANIMATION.pause + SACRIFICE_ANIMATION.secours);
      later(() => terminerPoseSacrifice(token), duree);
      return;
    }
    const resoudre = () => {
      if (duel.annonce === annonceCourante) resoudreAnnonceSorcier(carteAnnoncee, cibleAnnoncee, sacrifices);
    };
    if (!demarrerVolAdverse(carteAnnoncee?.id, resoudre, sacrifices ?? [])) resoudre();
  };

  // Aucune demande : un contre déjà posé sur la table (Garde du voile, Drake
  // des marées, Kraken) se déclenche seul, sinon la carte arrive.
  if (annonceSansReponse && annonceVisible && ecran === 'partie' && !flashCarte && !impactOrbe.actif
    && !carteEnVol && !duel.arriveeEnAttente
    && (!tutorielActif || !etapeTutoriel || etapeTutoriel.on === 'annonce-passee')) {
    arriveeAdverseRef.current = () => {
      if (!duel.annonce || actionVolRef.current || sacrificeEnCoursRef.current) return;
      const contre = tutorielActif ? null : choisirSourceContreIA(duel, 'joueur');
      if (contre) activerEffetReponseAnnonce(contre.id);
      else laisserPasser();
    };
  }

  const resoudreAnnonceSorcier = (carteAnnoncee, cibleAnnoncee, sacrificesPrepares = undefined, sacrificesDejaAnimes = false) => {
    try {
    // La voix et tous les effets d'arrivée accompagnent la pose, pas le rituel.
    annoncerVoixArrivee(carteAnnoncee?.id);
    const champAvant = prendreInstantaneChamp();
    const debutJournalDestructions = rpgNombreDestructions(duel);
    const degatsJoueurAvantResolution = prendreInstantaneDegatsJoueur();
    const res = rpgSorcierResoudreAnnonce(duel, { sacrificesPrepares });
    if (!res.ok) retirerVoixArrivee(carteAnnoncee?.id);
    if (res.ok) {
      const sonEffetBraise = res.renvoiMain
        ? 'creature_return'
        : sonSortAuLancement(carteAnnoncee)
          ?? rpgFoudreSoundFor(carteAnnoncee, 'arrival')
          ?? rpgFireSoundFor(carteAnnoncee, 'arrival');
      if (sonEffetBraise) jouerSfx(sonEffetBraise);
    }
    if (res.ok && joueurToucheDepuis(degatsJoueurAvantResolution)) declencherImpactEcran('received');
    if (res.ok) signalerTutoriel('annonce-passee', { cardId: carteAnnoncee?.id });
    if (res.ok && carteAnnoncee?.kind === 'magie') annoncerMagieSorcier(carteAnnoncee, cibleAnnoncee);
    if (res.ok && carteAnnoncee?.kind !== 'magie') declencherGelMasse(carteAnnoncee, 'sorcier');
    animerModificationsChamp(champAvant, [], debutJournalDestructions,
      [res.renvoiEntityId], sacrificesDejaAnimes ? sacrificesPrepares : []);
    force();
    if (duel.effetCreatureEnAttente) repriseSorcierRef.current = annoncerSuivantSorcier;
    else later(annoncerSuivantSorcier, delaiReflexionSorcier());
    } catch (err) {
      // Une erreur pendant la résolution d'une annonce (effet de carte,
      // animation, sacrifices…) ne doit pas laisser le tour IA suspendu.
      console.error('[IA] resoudreAnnonceSorcier:', err);
      if (duel.effetCreatureEnAttente) {
        // L'effet en attente devait reprendre le tour : on libère la haleine.
        duel.effetCreatureEnAttente = null;
      }
      later(annoncerSuivantSorcier, delaiReflexionSorcier());
    }
  };

  // Phase d'attaque du sorcier, une fois toutes ses cartes annoncées et résolues.
  const declarerAttaqueSorcier = (attaquantImpose = null) => {
      if (pauseSiAttenteJoueur(() => declarerAttaqueSorcier(attaquantImpose))) return;
      try {
      const etapeScript = tutorielActif && etapesTutoriel.find((step) => step.id === etapeTutorielIdRef.current);
      if (etapeScript?.skipOpponentTurn) { finirTourSorcier(); return; }
      if (!combatCollectif) {
        const cibleGuidee = etapeScript?.forceOpponentAttack
          ? duel.joueur.creatures.find((e) => e.carteId === etapeScript.targetOpponentAttack) : null;
        const attaquantGuide = cibleGuidee && duel.sorcier.creatures.find((e) => rpgPeutAttaquer(e)
          && rpgCiblesIndividuellesClassique(duel, 'sorcier', e.id).cibles.includes(cibleGuidee.id));
        const choix = attaquantGuide ? { attaquantId: attaquantGuide.id, cibleId: cibleGuidee.id }
          : rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', attaquantImpose)
            ?? (attaquantImpose ? rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier') : null);
        if (!choix) { apresCombatSorcier(); return; }
        const avantDeclaration = prendreInstantaneChamp();
        const debutDestructionsDeclaration = rpgNombreDestructions(duel);
        const res = rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId);
        if (!res.ok) { apresCombatSorcier(); return; }
        animerModificationsChamp(avantDeclaration, [], debutDestructionsDeclaration);
        setCombatEntrant({ coteAttaquant: 'sorcier', attaquants: [choix.attaquantId], blocages: {}, repartitions: {}, ciblesAttaque: {}, cibleIndividuelle: duel.combatDeclare.cibleIndividuelle });
        force(); return;
      }
      // Une leçon de défense impose son assaut : les créatures déjà en scène
      // attaquent, même si l'IA estimerait l'échange défavorable.
      const etape = etapesTutoriel.find((step) => step.id === etapeTutorielIdRef.current);
      const forces = etape?.forceOpponentAttack
        ? duel.sorcier.creatures.filter(rpgPeutAttaquer).map((entite) => entite.id)
        : [];
      const ids = forces.length
        ? forces
        : rpgChoisirAttaquants(duel, 'sorcier', { ia: duel.sorcier.ia, rng });
      if (!ids.length) {
        finirTourSorcier();
        return;
      }
      const avantDeclaration = prendreInstantaneChamp();
      const debutDestructionsDeclaration = rpgNombreDestructions(duel);
      rpgDefinirPhase(duel, 'attaque');
      rpgOuvrirFenetreReponse(duel);
      // Déclaration verrouillée : la bannière grandit ses Samouraïs avant que
      // le joueur ne voie l'assaut et choisisse ses bloqueurs.
      const bannieresAppliquees = rpgAppliquerBannieresAttaque(duel, 'sorcier', ids);
      const ciblesRapides = rpgCiblesAttaqueRapide(duel, 'sorcier', ids);
      const tributDirectsPayes = Object.fromEntries(ids.filter((id) => !ciblesRapides[id]).map((id) => {
        const attaquant = duel.sorcier.creatures.find((entite) => entite.id === id);
        return [id, rpgPayerTributDirect(duel, 'sorcier', attaquant)];
      }));
      // Même déclaration que le PvP : les effets de réaction modifient la
      // cible dans l'état du duel, pas seulement dans l'interface.
      duel.combatDeclare = { cote: 'sorcier', attaquants: ids, ciblesAttaque: ciblesRapides, bannieresAppliquees, tributDirectsPayes };
      // Les pièges de réponse se déclenchent automatiquement (comme des pièges).
      rpgDeclencherReponsesAttaqueAuto(duel, 'joueur');
      animerModificationsChamp(avantDeclaration, [], debutDestructionsDeclaration);
      const vivants = (duel.combatDeclare?.attaquants ?? []).filter((aid) => duel.sorcier.creatures.some((e) => e.id === aid && e.pv > 0));
      if (duel.combatDeclare) {
        duel.combatDeclare.attaquants = vivants;
        duel.combatDeclare.ciblesAttaque = Object.fromEntries(
          Object.entries(duel.combatDeclare.ciblesAttaque ?? {}).filter(([aid]) => vivants.includes(aid)),
        );
      }
      if (!vivants.length) {
        for (const [id, paiement] of Object.entries(tributDirectsPayes)) {
          rpgRembourserTributDirect(duel, 'sorcier', duel.sorcier.creatures.find((entite) => entite.id === id),
            paiement, null, 'les attaquants ont été neutralisés avant le combat');
        }
        duel.combatDeclare = null;
        duel.fenetreReponse = false;
        duel.phase = 'principale';
        force();
        apresCombatSorcier();
        return;
      }
      setCombatEntrant({
        coteAttaquant: 'sorcier',
        attaquants: vivants,
        blocages: {},
        repartitions: {},
        ciblesAttaque: duel.combatDeclare?.ciblesAttaque ?? {},
        bannieresAppliquees,
        tributDirectsPayes,
      });
      force();
      } catch (err) {
        // Une erreur dans la déclaration d'attaque (choix de cible, bannières,
        // cibles rapides…) ne doit pas laisser le tour IA suspendu : on passe
        // la phase de combat et le tour continue normalement.
        console.error('[IA] declarerAttaqueSorcier:', err);
        apresCombatSorcier();
      }
  };

  // Tirer une créature prête vers sa cible : même sélection que l'épée du
  // menu, mêmes cibles légales et même déclaration que le clic.
  const peutGlisserAttaque = (entite) => Boolean(!combatCollectif && monTour && !vainqueur && !combatEntrant && !reponseActive
    && !cibleEnCours && !activationEnCours && !activationZoneSource && !cibleArmeEnCours && !poseEnCours && !zoneSortEnCours
    && !retourDeckEnCours && !sacrificeEnCours && !sacrificeFx && !carteEnVol && !defausseOuverte && !choixManaEssaiOuvert
    && !duel.combatDeclare && !duel.annonce && !duel.arriveeEnAttente && !duel.effetCreatureEnAttente
    && !duel.destructionsEnAttente?.length && !duel.renfortChoixEnAttente && !duel.siteEnAttente && !duel.boualemEnAttente
    && !selectionAscension.rituel && cardById(entite.carteId)?.kind !== 'site' && pretAAgir(entite, 'joueur'));
  const elementsCiblesAttaque = (id) => {
    const table = tableRef.current;
    if (!table) return [];
    const { cibles, directe } = rpgCiblesIndividuellesClassique(duel, 'joueur', id);
    return [...cibles.map((cible) => ({ id: cible, element: table.querySelector(`.rpg-card[data-entity-id="${cible}"]`) })),
      ...(directe ? [{ id: CIBLE_SORCIER, element: table.querySelector('.rpg-wizard-plate--ennemi') }] : [])]
      .filter((cible) => cible.element);
  };
  gestesAttaqueRef.current = {
    commencer: (id) => {
      const entite = duel.joueur.creatures.find((candidate) => candidate.id === id);
      if (!entite || !peutGlisserAttaque(entite)) return false;
      annulerAppuiLong();
      masquerApercuSurvol();
      expliquerCreature(null);
      expliquerCarte(null);
      setMenuEffetEntiteId(null);
      jouerSfx('attaque_declaree');
      setPhase(true);
      setAttaquants([id]);
      setCiblesAttaque({});
      signalerTutoriel('attaque-declaree', { entiteId: id });
      force();
      return true;
    },
    cibles: elementsCiblesAttaque,
    frapper: (id, cibleId) => lancerAttaque(cibleId, id),
    abandonner: (point) => {
      // Lâcher sur une créature protégée dit pourquoi rien ne part.
      const refusee = point && duel.sorcier.creatures.some((e) => {
        const r = tableRef.current?.querySelector(`.rpg-card[data-entity-id="${e.id}"]`)?.getBoundingClientRect();
        return r && point.x >= r.left && point.x <= r.right && point.y >= r.top && point.y <= r.bottom;
      });
      if (refusee) { jouerSfx('erreur'); force(); return; }
      annulerAttaque();
    },
  };
  const commencerGlisserAttaque = (event) => {
    if (event.isPrimary === false || event.button > 0 || event.target.closest('.rpg-card__arme-bouton')) return false;
    const source = event.target.closest('.rpg-card[data-glisse-attaque]');
    if (!source) return false;
    const id = source.dataset.entityId;
    touchDragRef.current?.();
    touchDragRef.current = demarrerGlisserAttaque(event, {
      source,
      cibles: () => gestesAttaqueRef.current.cibles(id),
      onDebut: () => gestesAttaqueRef.current.commencer(id),
      onViser: setCibleVisee,
      onFrappe: (cibleId) => gestesAttaqueRef.current.frapper(id, cibleId),
      onAbandon: (point) => gestesAttaqueRef.current.abandonner(point),
    });
    return true;
  };

  const commencerGlisserTactile = (event) => {
    if (commencerGlisserAttaque(event)) return;
    if (!['touch', 'pen'].includes(event.pointerType) || event.isPrimary === false || carteEnVol) return;
    const source = event.target.closest('.rpg-hand__card.is-playable, .rpg-card.is-blocker-draggable');
    if (!source) return;
    const depuisMain = source.classList.contains('rpg-hand__card');
    const carte = cardById(source.dataset.cardId);
    if (depuisMain && !peutJouerCarte(carte)) return;
    touchDragRef.current?.();
    const bloqueurId = source.dataset.entityId;
    // Main à gauche du champ (`rpg-duel-paysage.css`) : la carte part de côté.
    const libre = depuisMain && window.getComputedStyle(source).getPropertyValue('--main-glisser-libre').trim() === '1';
    touchDragRef.current = startRpgTouchDrag(event, {
      source,
      libre,
      targetAt: (x, y) => {
        const element = document.elementFromPoint(x, y);
        if (!element || !tableRef.current?.contains(element)) return null;
        if (!depuisMain) return element.closest('.is-blocker-target');
        // Une créature glissée au doigt sur une case libre vise CETTE case :
        // les cases sont éteintes aux pointeurs (`elementFromPoint` ne les
        // voit pas), leur géométrie parle donc directement.
        if (cartePrendUneCase(carte)) {
          const numero = emplacementLibreAuPoint(x, y);
          if (numero !== null) {
            return tableRef.current
              ?.querySelector(`.card-row--equipe .rpg-creature-slot[data-creature-slot="${numero + 1}"]`) ?? null;
          }
        }
        // Dropping back in the hand or on HUD/overlays must not play a card.
        if (element.closest('.rpg-hand-dock, button:not(.rpg-card), nav, [role="dialog"], .rpg-controls, .rpg-bottombar, .rpg-combat-window')) return null;
        return element.closest('.card-table');
      },
      onStart: () => {
        masquerApercuSurvol();
        if (depuisMain) commencerGlisserCarte({ currentTarget: source, preventDefault() {} }, carte);
        else commencerGlisserBloqueur(bloqueurId);
      },
      onHover: (over) => { if (depuisMain) setSurZoneDepot(over); },
      onDrop: (target) => {
        if (depuisMain) {
          const numero = Number(target?.dataset?.creatureSlot);
          deposerCarteSurTable(
            { preventDefault() {} },
            target?.classList?.contains('rpg-creature-slot') && Number.isInteger(numero) ? numero - 1 : null,
          );
        }
        else assignerBloqueur(target.dataset.entityId, bloqueurId);
      },
      onEnd: () => {
        if (depuisMain) terminerGlisserCarte();
        else terminerGlisserBloqueur(bloqueurId);
      },
    });
  };

  const combatPourFleches = vainqueur ? null : combatEntrant ?? (phase
    ? { coteAttaquant: 'joueur', attaquants, ciblesAttaque, blocages: {}, ...(!combatCollectif && ciblesAttaque[attaquants[0]] ? { cibleIndividuelle: { cibleId: ciblesAttaque[attaquants[0]] === 'sorcier' ? null : ciblesAttaque[attaquants[0]] } } : {}) }
    : attenteBlocageAdverse ? { coteAttaquant: 'joueur', ...duel.combatDeclare } : null);
  const flechesAttaque = rpgCiblesFlechesAttaque(duel, combatPourFleches, { selectionEnCours: Boolean(phase && !combatEntrant) });

  const bloqueursDisponibles = combatCollectif ? duel.joueur.creatures.filter((e) => !e.attaquee && !estEtourdie(e) && !(e.gelToursRestants > 0)) : [];
  const bloqueursSelectionnes = new Set(Object.values(combatEntrant?.blocages ?? {}).flat());
  const piochesJoueur = animationsPioche.filter((animation) => animation.side === 'joueur');
  const piochesSorcier = animationsPioche.filter((animation) => animation.side === 'sorcier');
  const tokenPiocheJoueur = piochesJoueur.at(-1)?.token ?? null;
  const tokenPiocheSorcier = piochesSorcier.at(-1)?.token ?? null;

  /* ── Piles de cartes homonymes (au doigt seulement) ─────────────────────────
     La zone de jeu tactile est étroite : deux exemplaires identiques y coûtent
     deux emplacements pour une seule décision. Comme les terrains, les cartes
     qui partagent un nom forment une pile unique avec son compteur ×N. La pile
     agit sur l'exemplaire pertinent — le premier prêt, disponible, ciblé,
     attaquant ou bloqueur — ; toucher le compteur déplie le groupe pour
     choisir soi-même, et tout groupe dont un exemplaire participe à l'action
     en cours se déplie de lui-même afin que les flèches de blocage, les halos
     de cible et les destructions retrouvent leur carte.
     Sur grand écran rien ne change : chaque carte garde son emplacement. Le
     mode essai (sans terrains) refuse lui la superposition : chaque carte,
     en main comme sur le champ, garde sa place et son identité. */
  const empilerCartes = viewport.mobile && duel.modeMana !== RPG_MODE_MANA_ESSAI;
  const groupesMain = trierMainAvecRenvois(duel.joueur.main, empilerCartes, tourbillonsEau);
  // La main s'ouvre en deux autour du médaillon du joueur, posé au centre sous
  // ses emplacements : la moitié des cartes à sa gauche, le reste à sa droite —
  // l'écart est la cale qui réserve sa largeur (voir `rpg-avatars-plateau.css`,
  // règle 6). La coupe tombe donc **au plus bas** : la moitié droite reçoit la
  // carte de plus quand la main est impaire.
  const coupeMain = Math.floor(groupesMain.length / 2);
  // Une main impaire est bancale : une moitié compte une carte de plus, et la
  // cale — qui se pose au milieu du contenu — glisse d'une demi-carte hors de
  // l'axe de la table. Le médaillon du joueur restait alors à moitié sous la
  // carte voisine. Une carte fantôme, invisible et de même largeur, remet les
  // deux moitiés à égalité (styles : `rpg-avatars-plateau.css`, règle 6).
  const caleFantome = groupesMain.length % 2 === 1;
  // Exemplaires impliqués dans l'action en cours : leur groupe se déplie seul,
  // pour que le joueur voie chaque carte concernée (et que les flèches de
  // blocage, les halos de cible et les destructions trouvent leur élément).
  const idsActionEnCours = new Set([
    ...flechesAttaque.flatMap(({ attaquantId, cibleId }) => [attaquantId, cibleId].filter(Boolean)),
    ...attaquants,
    ...(combatEntrant?.attaquants ?? []),
    ...Object.values(combatEntrant?.blocages ?? {}).flat(),
    ...Object.values(combatEntrant?.ciblesAttaque ?? {}),
    // La proie d’une attaque ciblée brille en rouge dès sa désignation, avant le
    // lancement de l'attaque : sa pile doit se déplier comme les autres.
    ...Object.values(ciblesAttaque),
    ...(sortJoue?.cible?.targetIds ?? []),
    ...idsVisesParAnnonce,
    ...(bloqueurSelectionne ? [bloqueurSelectionne] : []),
    ...(cibleAttaqueEnCours ? [cibleAttaqueEnCours] : []),
    ...Object.keys(animationsEntites ?? {}),
    ...Object.keys(missVisibles ?? {}),
    ...Object.keys(critiquesVisibles ?? {}),
    ...Object.keys(boucliersVisibles ?? {}),
  ]);
  // Au doigt, la clé identifie une pile ; sur grand écran, elle identifie
  // un exemplaire. Partager la clé carteId entre deux exemplaires laisserait
  // des cartes fantômes (avec leur ancien état engagé) après une destruction.
  // Une rangée dessine les occupants de **son** camp : ses créatures et celles
  // qui ont avancé chez elle par une trouée (`campPose`, `rpgChamp.js`). Les
  // envahisseurs voyagent en piles d'un seul exemplaire : deux cartes
  // identiques de deux camps ne se confondent jamais en une pile.
  const champEnPiles = (cote, campPose = null) => {
    // Une rangée ne dessine que les créatures qui **s'y tiennent** : celles du
    // camp qui la possède (`campPoseDe`) et les envahisseurs de l'autre camp.
    // Sans ce tri, une créature qui avait franchi la trouée restait aussi dans
    // sa propre rangée : la figurine ne bougeait pas et une copie apparaissait
    // sur la case cliquée (le moteur, lui, avait bien déplacé l'entité).
    const entites = (duel[cote]?.creatures ?? [])
      .filter((entite) => (duel.moba || cardById(entite.carteId)?.kind !== 'site')
        && (!campPose || campPoseDe(entite, cote) === campPose));
    const etrangeres = campPose
      ? envahisseurs(duel, campPose).map((entite) => ({ carteId: entite.carteId, entites: [entite] }))
      : [];
    return {
      indexParId: new Map(entites.map((entite, index) => [entite.id, index])),
      piles: (empilerCartes
        ? groupEntitesParCarte(entites)
        : entites.map((entite) => ({ carteId: entite.carteId, entites: [entite] }))).concat(etrangeres),
    };
  };
  // La clé d'une pile inclut son camp : l'Ashigaru du joueur et celui du
  // sorcier ne se déplient pas ensemble.
  const clePile = (cote, pile) => `${cote}:${campDeLaCreature(duel, pile.entites[0]) ?? cote}:${rpgSignaturePile(pile.entites[0])}`;
  // Une pile homonyme se garde par son nom et son état visuel ; une créature armée, seule dans sa
  // pile, par son identifiant — deux créatures armées identiques restent deux
  // clés distinctes.
  const clePileRendu = (pile) => (empilerCartes && !armesPortees(pile.entites[0]).length
    ? rpgSignaturePile(pile.entites[0])
    : pile.entites[0].id);
  const basculerPile = (cle) => {
    jouerSfx('pile');
    setPilesDeployees((actuel) => {
      const suivant = new Set(actuel);
      if (suivant.has(cle)) suivant.delete(cle);
      else suivant.add(cle);
      return suivant;
    });
  };
  const pileDeployee = (cote, pile) => pile.entites.length < 2
    || Boolean(selectionAscension.rituel && cote === 'joueur')
    || pile.entites.some((entite) => idsActionEnCours.has(entite.id))
    || pilesDeployees.has(clePile(cote, pile));
  const teteDePile = (cote, pile) => {
    const liste = pile.entites;
    if (liste.length < 2) return liste[0];
    if (cote === 'joueur') {
      if (reponseActive && !reponseApresBlocage) {
        const bloqueur = liste.find((entite) => bloqueursDisponibles.some((disponible) => disponible.id === entite.id));
        if (bloqueur) return bloqueur;
      }
      if (cibleEnCours && ['allie', 'tous'].includes(modeCible)) {
        const cible = liste.find((entite) => !rpgEstProtegee(entite, cardColors(carteCiblee))
          && !(carteCiblee?.arrivee && rpgEstProtegeeDesSorts(entite, cardColors(carteCiblee), 'effet-creature')));
        if (cible) return cible;
      }
      const prete = liste.find((entite) => rpgPeutAttaquer(entite) && !attaquants.includes(entite.id));
      return prete
        ?? liste.find((entite) => !entite.attaquee && !attaquants.includes(entite.id))
        ?? liste[0];
    }
    if (cibleEnCours && ['ennemi', 'tous'].includes(modeCible)) {
      return liste.find((entite) => !rpgEstProtegee(entite, cardColors(carteCiblee))
        && !(carteCiblee?.arrivee && rpgEstProtegeeDesSorts(entite, cardColors(carteCiblee), 'effet-creature'))) ?? liste[0];
    }
    if (cibleAttaqueEnCours && !combatCollectif) return liste.find((entite) => choixIndividuel.cibles.includes(entite.id)) ?? liste[0];
    if (cibleAttaqueEnCours) {
      const legales = ciblesCoupRapideLegales(
        duel.joueur.creatures.find((attaquant) => attaquant.id === cibleAttaqueEnCours),
        'joueur',
      );
      return liste.find((entite) => legales.some((cible) => cible.id === entite.id)) ?? liste[0];
    }
    if (combatEntrant && combatEntrant.coteAttaquant !== 'joueur') {
      return liste.find((entite) => combatEntrant.attaquants.includes(entite.id)) ?? liste[0];
    }
    if (combatEntrant) {
      return liste.find((entite) => combatEntrant.attaquants.includes(entite.id)) ?? liste[0];
    }
    return liste[0];
  };
  // La place réservée à la carte qui vole, ou à celle que l'adversaire annonce.
  const poseVisee = duel.moba || !lignesActives(duel) ? null
    : carteEnVol ? creerPoseVisee({ cote: carteEnVol.cote ?? 'joueur', carteId: carteEnVol.carteId, sansIds: carteEnVol.sansIds })
      : annonceVisible ? creerPoseVisee({ cote: duel.annonce.cote, carteId: duel.annonce.carteId, sansIds: duel.annonce.sacrificeIds, etat: 'annonce' })
        : null;
  const repereRangee = (camp, colonnes) => (poseVisee?.cote === camp && !poseVisee.reserve
    ? <RepereDePose pose={poseVisee} colonne={colonnes?.get(POSE_VISEE_ID)} /> : null);
  const campEnnemi = champEnPiles('sorcier', 'sorcier');
  const campJoueur = champEnPiles('joueur', 'joueur');
  const sitesLateraux = (cote) => duel.moba ? [] : (duel[cote]?.creatures ?? [])
    .filter((entite) => cardById(entite.carteId)?.kind === 'site');
  const sitesEnnemi = sitesLateraux('sorcier');
  const sitesJoueur = sitesLateraux('joueur');
  // Une carte de la table peut-elle être désignée par ce qui est en cours ?
  // La même règle vaut pour les rangées et pour les réserves latérales.
  const ciblableEnnemie = (entite) => Boolean(
    idsCiblesDestruction.has(entite.id)
    || idsCiblesBoualem.has(entite.id)
    || (cibleEnCours && ['ennemi', 'tous'].includes(modeCible)
      && (carteCiblee?.kind !== 'magie' || rpgSortViseUneZone(carteCiblee) || rpgCibleSortVisible(entite))
      && !attenteAbordage
      && (!duel.arriveeEnAttente || rpgCibleArriveeAPortee(duel, 'joueur', entite))
      && (!(carteCiblee?.arrivee?.attaquanteSeulement || duel.arriveeEnAttente?.interceptionAttaque) || (duel.arriveeEnAttente?.attaquants ?? []).includes(entite.id))
&& !(carteCiblee?.effet?.type === 'destruction-arme' && !armesPortees(entite).length)
      && (duel.arriveeEnAttente?.interceptionAttaque || !rpgEstProtegee(entite, cardColors(carteCiblee)))
      && rpgCibleEmbuscadeLegale(duel, 'joueur', carteCiblee, entite)
      && !(carteCiblee?.arrivee && rpgEstProtegeeDesSorts(entite, cardColors(carteCiblee), 'effet-creature'))
      && !(carteCiblee?.effet?.type === 'retour-main' && cardById(entite.carteId)?.kind === 'site')
      && cibleRespecteCoutMax(carteCiblee, entite)
      && !(carteCiblee?.effet?.type === 'destruction-cible' && cardById(entite.carteId)?.kind === 'site' && !rpgSiteEveille(entite)))
    || (attenteAbordage && cibleAbordageLegale(entite))
    || Boolean(idsCiblesActivation?.has(entite.id))
    || (!combatCollectif && phase && choixIndividuel.cibles.includes(entite.id))
    || (combatCollectif && cibleAttaqueEnCours && ciblesCoupRapideLegales(
      duel.joueur.creatures.find((attaquant) => attaquant.id === cibleAttaqueEnCours),
      'joueur',
    ).some((cible) => cible.id === entite.id))
  );
  const ciblableAlliee = (entite) => Boolean(
    idsCiblesBoualem.has(entite.id) || idsCiblesDestruction.has(entite.id)
    || (sacrificeEnCours && !entite.attaquee && cardById(entite.carteId)?.kind !== 'site')
    || (cibleEnCours && ['allie', 'tous'].includes(modeCible)
      && (carteCiblee?.kind !== 'magie' || rpgSortViseUneZone(carteCiblee) || rpgCibleSortVisible(entite))
      // La créature qui vient d'arriver n'est jamais sa
      // propre cible, sauf quand l'arrivée l'autorise
      // (`cibleSoi`, par exemple la Tour de sable).
      && (entite.id !== duel.arriveeEnAttente?.entiteId
        || Boolean(carteCiblee?.arrivee?.cibleSoi))
      && (!duel.arriveeEnAttente || rpgCibleArriveeAPortee(duel, 'joueur', entite))
      && (carteCiblee?.arrivee?.type === 'exil-temporaire' || !rpgEstProtegee(entite, cardColors(carteCiblee)))
      && (!(carteCiblee?.arrivee?.type === 'exil-temporaire' || carteCiblee?.arrivee?.donneDefenseur) || cardById(entite.carteId)?.kind !== 'site' || (rpgSiteEveille(entite) && !carteCiblee?.arrivee?.donneDefenseur))
      && (!carteEstArme(carteCiblee) || rpgArmeCompatible(carteCiblee, entite))
      && !(carteCiblee?.arrivee && rpgEstProtegeeDesSorts(entite, cardColors(carteCiblee), 'effet-creature'))
      && !(carteCiblee?.effet?.type === 'retour-main' && cardById(entite.carteId)?.kind === 'site')
      && cibleRespecteCoutMax(carteCiblee, entite)
      && !(carteCiblee?.effet?.type === 'destruction-cible' && cardById(entite.carteId)?.kind === 'site' && !rpgSiteEveille(entite)))
    || Boolean(idsCiblesActivation?.has(entite.id))
  );
  const rendreSitesLateraux = (cote, sites) => {
    if (duel.moba) return null;
    const structure = duel[cote].structure ?? sites.find((entite) => Boolean(cardById(entite.carteId)?.structure));
    const site = sites.find((entite) => !cardById(entite.carteId)?.structure);
    const coteCarte = cote === 'joueur' ? 'joueur' : 'ennemi';
    // La carte tenue (glissée ou en attente de sa case) éclaire sa réserve.
    const carteTenue = cote === 'joueur' ? cardById(carteGlissee ?? poseEnCours?.carteId) : null;
    const familleVisee = carteTenue?.kind !== 'site' ? null : carteTenue.structure ? 'structure' : 'site';
    // La Structure du deck est hors d'atteinte : ni cible ni attaque, seulement
    // son niveau, et la commande pour l'améliorer.
    const amelioration = ameliorationStructure(cote);
    const rendreStructure = (entite) => (
      <TableCard entite={entite} cote={coteCarte} amelioration={amelioration}
        actionFx={animationsEntites[entite.id]}
        effetMenuOuvert={cote === 'joueur' && menuEffetEntiteId === entite.id}
        onFermerMenuEffet={() => setMenuEffetEntiteId(null)}
        onClick={() => { if (amelioration?.onAmeliorer) { jouerSfx('select'); setMenuEffetEntiteId((ouvert) => (ouvert === entite.id ? null : entite.id)); } }}
        onHoverCard={afficherApercuSurvol} onLeaveHoverCard={quitterCarteSurvol} />
    );
    const rendreSlot = (famille, entite, libelle) => (
      <div className={`rpg-sites-lateraux__slot rpg-sites-lateraux__slot--${famille}`} key={famille} data-site-slot={famille} data-visee={!entite && familleVisee === famille ? 'true' : undefined} data-pose={poseVisee?.cote === cote && poseVisee.reserve === famille ? poseVisee.etat : undefined} aria-label={libelle}>
        <span className="rpg-sites-lateraux__label">{libelle}</span>
        {entite && entite === duel[cote].structure ? rendreStructure(entite) : entite ? <TableCard entite={entite} cote={coteCarte} atterrie={vientDeVoler(cote, entite)}
          playerTurn={tourDuJoueur && !attaqueJouee && !vainqueur}
          // Un renfort d'allié ne vise jamais un bâtiment, sauf l'exil temporaire.
          canTarget={cote === 'joueur' ? ciblableAlliee(entite) && (!cibleEnCours || modeCible !== 'allie' || carteCiblee?.arrivee?.type === 'exil-temporaire') : ciblableEnnemie(entite)}
          spellTarget={Boolean(sortJoue?.cible.targetIds.includes(entite.id)) || idsVisesParAnnonce.has(entite.id) || combatEntrant?.cibleIndividuelle?.cibleId === entite.id}
          actionFx={animationsEntites[entite.id]}
          effetNefaste={effetsNefastes[entite.id] ?? null}
          onEnvoyerCimetiere={cote === 'joueur' && monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive ? () => envoyerSiteCimetiere(entite) : null}
          effetMenuOuvert={cote === 'joueur' && menuEffetEntiteId === entite.id}
          onFermerMenuEffet={() => setMenuEffetEntiteId(null)}
          onClick={() => (cote === 'joueur' ? cliquerCreatureJoueur(entite) : cliquerCreatureEnnemie(entite))}
          onHoverCard={afficherApercuSurvol} onLeaveHoverCard={quitterCarteSurvol} />
          : <div className="rpg-sites-lateraux__empty" aria-label={`${libelle}, emplacement libre`}><span>＋</span><small>Emplacement libre</small></div>}
        {poseVisee?.cote === cote && poseVisee.reserve === famille && <RepereDePose pose={poseVisee} />}
      </div>
    );
    return <aside className={`rpg-sites-lateraux rpg-sites-lateraux--${cote === 'joueur' ? 'joueur' : 'ennemi'}`}
      aria-label={cote === 'joueur' ? 'Vos structures et sites légendaires' : 'Structures et sites légendaires adverses'}>
      {rendreSlot('structure', structure, 'Structure')}
      {rendreSlot('site', site, 'Site légendaire')}
    </aside>;
  };
  // Mode essai : la colonne (1 à 5) de la case de chaque créature.
  // La case de chaque carte — la sienne comme celle d'un envahisseur — lue sur
  // la rangée qu'elle occupe réellement.
  const casesParId = (campPose) => (duel.modeMana === RPG_MODE_MANA_ESSAI
    ? new Map(occupantsDeCamp(duel, campPose).map(({ entite, index }) => [entite.id, index + 1]))
    : null);
  const casesEnnemi = casesParId('sorcier');
  const casesJoueur = casesParId('joueur');
  // Les cases tactiques restent internes (elles déterminent portée et ligne),
  // mais les cartes visibles forment deux groupes centrés, façon jeu de cartes :
  // à chaque arrivée, l'ordre de pose se décale naturellement vers la gauche.
  const casesVisuellesParId = (campRendu, cote, cases) => {
    if (!cases || !lignesActives(duel)) return cases;
    const visibles = campRendu.piles.flatMap((pile) => (
      pileDeployee(cote, pile) ? pile.entites : [teteDePile(cote, pile)]
    ));
    const camp = cote === 'joueur' ? 'joueur' : 'sorcier';
    return colonnesCentrees({
      visibles,
      cases,
      largeur: largeurEntite,
      pose: poseVisee?.cote === camp ? poseVisee : null,
      ordre: duel[camp].creatures.map((entite) => entite.id),
    });
  };
  const casesVisuellesEnnemi = casesVisuellesParId(campEnnemi, 'ennemi', casesEnnemi);
  const casesVisuellesJoueur = casesVisuellesParId(campJoueur, 'joueur', casesJoueur);
  // **Disponible** : la carte a quelque chose à faire ce tour-ci — frapper une
  // cible légale ou toucher le sorcier. Le liseré doré
  // (`.is-pret`) ne promet donc plus une action qui n'existe pas.
  const pretAAgir = (entite, proprietaire) => {
    if (!entite || !rpgPeutAttaquer(entite)) return false;
    // Le duel collectif (PvP historique) et les champs sans lignes n'ont pas
    // de ciblage individuel : la lecture d'origine reste la bonne.
    if (combatCollectif || !lignesActives(duel)) return true;
    const choix = rpgCiblesIndividuellesClassique(duel, proprietaire, entite.id);
    return Boolean(choix.directe || choix.cibles.length);
  };
  // Les deux nombres d'un sort à cible double (les Feux de kitsune) se lisent
  // sur l'effet **réellement résolu** : le Lien de l'Oni les monte, et l'invite
  // doit annoncer les mêmes chiffres que le moteur.
  const chiffresDoubleCible = (carte) => {
    const effet = effetLie(carte, lienSatisfait(carte, duel.joueur.creatures)) ?? {};
    return { unique: effet.amount ?? 0, partage: effet.secondAmount ?? 2 };
  };
  const feuxKitsune = chiffresDoubleCible(carteCiblee);
  const reserveAscensionDisponible = Boolean(monTour && !phase && !combatEntrant && !carteEnVol
    && !cibleEnCours && !activationEnCours && !poseEnCours && !retourDeckEnCours
    && !sacrificeEnCours && !sacrificeFx && !choixManaEssaiOuvert && !defausseOuverte);
  const inviteActionJoueur = (choixManaEssaiOuvert || Boolean(vainqueur))
    ? null
    : retourDeckEnCours
      ? {
        cle: `retour-deck:${retourDeckEnCours.carteId}`,
        classe: 'rpg-sacrifice-prompt',
        texte: `Invocation — choisissez ${retoursAuDeckInvocation(cardById(retourDeckEnCours.carteId), duel, 'joueur', false, retourDeckEnCours.normale ? false : undefined)} carte(s) de votre main à remettre dans le deck pour ${cardById(retourDeckEnCours.carteId)?.name ?? 'cette carte'} (${retourDeckChoisis.length} choisie(s)), puis validez. Recliquer la carte à invoquer annule.`,
      }
      : sacrificeEnCours
      ? {
        cle: `sacrifice:${sacrificeEnCours}`,
        classe: 'rpg-sacrifice-prompt',
        texte: `Invocation — choisissez ${sacrificesInvocation(cardById(sacrificeEnCours), duel, 'joueur')} sacrifice(s) parmi vos créatures dégagées pour ${cardById(sacrificeEnCours)?.name ?? 'cette carte'} (${sacrificesChoisis.length} choisi(s)). Recliquez pour désélectionner.`,
      }
      : poseEnCours
        ? {
          cle: `pose:${poseEnCours.carteId}:${poseEnCours.handIndex}`,
          classe: 'rpg-target-prompt',
          ciblageVisuel: true,
          texte: `${cardById(poseEnCours.carteId)?.name ?? 'Votre créature'} rejoindra automatiquement son groupe centré.`,
        }
      : defausseOuverte
        ? {
          cle: `defausse:${duel.defausseEnAttente.motif ?? 'effet'}:${duel.defausseEnAttente.restant}`,
          classe: 'rpg-discard-prompt',
          texte: duel.defausseEnAttente.motif === 'fin-de-tour'
            ? `Fin du tour : cliquez une carte pour la défausser (${duel.defausseEnAttente.restant} restante${duel.defausseEnAttente.restant > 1 ? 's' : ''})`
            : `Cliquez une carte pour la défausser (${duel.defausseEnAttente.restant})`,
        }
        : attenteBoualemVisible
          ? {
            cle: `boualem:${attenteBoualem.cibleId}:${attenteBoualem.sourceCarteId ?? 'capacite'}`,
            classe: 'rpg-target-prompt',
            ciblageVisuel: true,
            texte: attenteBoualem.montant
              ? `Boualem contre l’effet : cliquez la créature qui subira ${attenteBoualem.montant} blessure${attenteBoualem.montant > 1 ? 's' : ''} — la vôtre ou celle du lanceur`
              : 'Boualem contre l’effet : cliquez la créature qui le subira — la vôtre ou celle du lanceur, c’est vous qui choisissez',
          }
        : attenteDestructionVisible
          ? {
            cle: `destruction:${attenteDestruction.carteId}`,
            classe: 'rpg-target-prompt',
            ciblageVisuel: true,
            texte: carteAttenteDestruction?.destruction?.type === 'exil-temporaire' ? `${carteAttenteDestruction.name} : choisissez une créature alliée à protéger jusqu’à la fin du tour` : `${carteAttenteDestruction?.name ?? 'Capacité de destruction'} : cliquez la créature adverse qui subira ${carteAttenteDestruction?.destruction?.amount ?? 1} dégât${(carteAttenteDestruction?.destruction?.amount ?? 1) > 1 ? 's' : ''}`,
          }
        : (duel.magieGratuite?.cote === 'joueur' && !cibleEnCours)
          ? {
            cle: 'magie-gratuite',
            classe: 'rpg-target-prompt',
            texte: 'Kraken : lancez un sort de votre main — ou renoncez',
          }
        : cibleEnCours
          ? {
            cle: `cible:${cibleEnCours}:${cibleAllieeMagie ?? '1'}:${attenteAbordage ? 'abordage' : 'cible'}`,
            classe: 'rpg-target-prompt',
            ciblageVisuel: true,
            // L'arme ACCROCHÉE ne demande plus de porteur : le Grappin a mordu,
            // reste à désigner sa prise — une créature adverse, au seuil de
            // l'attente. L'invite d'équipement ne revient donc que tant que
            // l'arme attend encore son porteur.
            texte: duel.arriveeEnAttente?.interceptionAttaque
              ? 'Choisissez l’attaquant dont le Veilleur intercepte l’Attaque ciblée'
              : attenteAbordage && carteEstArme(carteCiblee)
              ? `${carteCiblee.name} accroché — choisissez la créature adverse à prendre en cale (coût ${duel.arriveeEnAttente?.abordage} ou moins)`
              : carteCiblee?.id === 'empereur-du-colisee' && duel.arriveeEnAttente?.carteId === carteCiblee.id
                ? 'Choisissez une créature alliée ou adverse de coût 4 ou moins à détruire'
              : carteEstArme(carteCiblee)
                ? `Choisissez une créature alliée à équiper avec ${carteCiblee.name}`
                // Boualem n'apparaît plus ici : quand il contre un sort, la
                // nouvelle cible est choisie par celui qui le JOUE, pas par le
                // lanceur — c'est l'invite `attenteBoualem` qui guide ce clic.
                : carteCiblee?.id === 'feux-de-kitsune'
                  ? (cibleAllieeMagie
                    ? `Choisissez une deuxième créature adverse (${feuxKitsune.partage} dégâts chacune), ou annulez pour infliger ${feuxKitsune.unique} à une cible`
                    : `Choisissez une créature adverse : ${feuxKitsune.unique} dégâts, ou sélectionnez-en une seconde pour ${feuxKitsune.partage} dégâts chacune`)
                  : (carteCiblee?.effet?.type === 'combat' && carteCiblee?.effet?.sourceCible === 'creature-amie')
                  ? (cibleAllieeMagie
                    ? 'Choisissez la créature adverse à affronter'
                    : `Choisissez votre créature pour ${carteCiblee.name}`)
                  : modeCible === 'allie'
                    ? `Choisissez une créature alliée pour ${carteCiblee?.name ?? 'cet effet'}`
                    : modeCible === 'ennemi'
                      ? (arriveeViseSorcierEnAttente
                        ? `${carteCiblee?.name ?? 'Cet effet'} : choisissez une créature ou le sorcier adverse`
                        : `Choisissez une cible adverse pour ${carteCiblee?.name ?? 'cet effet'}${carteCiblee?.kind === 'magie' ? ' — un bouclier adverse peut bloquer le sort et se briser' : ''}`)
                      : `Choisissez une cible pour ${carteCiblee?.name ?? 'cet effet'}`,
          }
          : cibleArmeEnCours
            ? {
              cle: `arme:${cibleArmeEnCours.entiteId}:${cibleArmeEnCours.armeId}:${cibleArmeEnCours.mode ?? 'seul'}`,
              classe: 'rpg-target-prompt',
              ciblageVisuel: true,
              texte: `Choisissez une cible pour ${armeById(cibleArmeEnCours.armeId)?.name ?? 'votre arme'}`,
            }
            : activationEnCours
              ? {
                cle: `activation:${activationEnCours}`,
                classe: 'rpg-target-prompt',
              ciblageVisuel: true,
                ...(sourceActivationCarte?.activation?.effet?.ouSorcier ? { action: { label: 'Me soigner', onClick: () => { const sourceId = activationEnCours; setActivationEnCours(null); executerActivation(sourceId, 'sorcier'); } } } : {}),
                texte: activationFaille ? 'Choisissez la ligne de mêlée ou À distance pour téléporter la créature' : sourceActivationCarte?.activation?.effet?.ouSorcier ? 'Choisissez une créature alliée ou votre sorcier à soigner' : activationDuel
                  ? (championActivationId ? 'Choisissez la créature adverse à affronter' : 'Choisissez votre champion pour le défi')
                  : sourceActivationCarte?.activation?.effet?.choixDegats
                    ? (championActivationId ? 'Choisissez une seconde cible pour 2 dégâts chacune, ou retouchez la première pour 4 dégâts' : 'Choisissez une créature adverse pour Feux de kitsune')
                    : `Choisissez une cible pour ${sourceActivationCarte?.name ?? 'la capacité activée'}`,

              }
              : terrainManaChoix
                ? {
                  cle: `mana:${terrainManaChoix.terrainId}`,
                  classe: 'rpg-mana-prompt',
                  texte: 'Choisissez la couleur de mana à produire',
                }
                : (combatEntrant && reponseActive)
                  ? {
                    cle: `combat:${combatEntrant.coteAttaquant}:${bloqueurSelectionne ?? 'aucun'}:${blocageForceValide ? 'force-ok' : 'force'}`,
                    classe: 'rpg-combat-prompt',
                    ciblageVisuel: Boolean(combatCollectif && bloqueurSelectionne && !combatEntrant.blocagesDeclares),
                    texte: !combatCollectif && combatEntrant.cibleIndividuelle
                      ? `La créature ${duel.sorcier.creatures.find(e => e.id === combatEntrant.attaquants[0])?.name ?? 'adverse'} déclare une attaque contre ${combatEntrant.cibleIndividuelle.cibleId ? (duel.joueur.creatures.find(e => e.id === combatEntrant.cibleIndividuelle.cibleId)?.name ?? 'une créature') : 'vous'} — jouez une réponse ou résolvez`
                      : combatEntrant.coteAttaquant === 'joueur'
                      ? 'Blocages déclarés — jouez une réponse ou acceptez les blocages'
                      : combatEntrant.blocagesDeclares
                        ? 'Blocages déclarés — jouez une réponse ou résolvez le combat'
                      : !blocageForceValide
                        ? 'Blocage forcé — assignez chaque créature marquée à un attaquant qu’elle peut bloquer'
                        : bloqueurSelectionne
                            ? 'Choisissez la créature attaquante à bloquer'
                            : 'Choisissez vos bloqueurs ou résolvez le combat',
                  }
                  : (monTour && phase && !combatEntrant)
                    ? {
                      cle: `attaque:${cibleAttaqueEnCours ?? 'aucune'}:${attaquants.length}`,
                      classe: 'rpg-attack-prompt',
                      ciblageVisuel: Boolean(combatCollectif ? cibleAttaqueEnCours : attaquants.length && (choixIndividuel.directe || choixIndividuel.cibles.length)),
                      texte: !combatCollectif ? (attaquants.length
                        ? inviteAttaqueIndividuelle
                        : 'Choisissez une créature attaquante')
                        : attaqueCibleeSansCibleLegale
                        ? 'Attaque ciblée — aucune créature adverse ne peut être visée ; retirez cet attaquant'
                        : cibleAttaqueEnCours
                          ? (textePrioriteDefenseur(prioriteDefenseur) ?? 'Attaque ciblée — choisissez une créature adverse avant de confirmer')
                          : attaquants.length > 0
                          ? `${attaquants.length} attaquant${attaquants.length > 1 ? 's' : ''} choisi${attaquants.length > 1 ? 's' : ''}${Object.keys(ciblesAttaque).length ? ` · ${Object.keys(ciblesAttaque).length} cible${Object.keys(ciblesAttaque).length > 1 ? 's' : ''} désignée${Object.keys(ciblesAttaque).length > 1 ? 's' : ''}` : ''} — confirmez l’attaque`
                          : 'Choisissez vos créatures attaquantes',
                    }
                    : null;

  const boutonZoneSort = activationZoneSource ? 'Activer' : cartePrendUneCase(cardById(zoneSortEnCours)) ? 'Poser' : 'Lancer';
  const selectionMainId = poseEnCours?.carteId ?? retourDeckEnCours?.carteId ?? (!activationZoneSource ? zoneSortEnCours : null)
    ?? (duel.joueur.main.includes(cibleEnCours) ? cibleEnCours : null);
  const aideMainActive = Boolean(selectionMainId && !duel.arriveeEnAttente && !duel.effetCreatureEnAttente && !sacrificeFx && !selectionAscension.rituel);
  const instructionMain = !aideMainActive ? null : retourDeckEnCours
    ? `Choisissez les cartes à remettre au deck : ${retourDeckChoisis.length} / ${retoursAuDeckInvocation(cardById(retourDeckEnCours.carteId), duel, 'joueur', false, retourDeckEnCours.normale ? false : undefined)}.`
    : poseEnCours ? 'La créature rejoindra automatiquement son groupe centré.'
    : carteEstArme(cardById(selectionMainId)) ? 'Choisissez une créature alliée à équiper.'
    : inviteActionJoueur?.texte;
  const raisonMain = carteExpliquee ? raisonIndisponible(cardById(carteExpliquee)) : null;
  const entiteExpliquee = monTour && !vainqueur && !aideMainActive && !raisonMain && !cibleEnCours && !activationEnCours && !sacrificeEnCours
    ? duel.joueur.creatures.find(e => e.id === creatureExpliquee) : null;
  // L'entraîneur guide un pouvoir ⚡ : ne pas répondre « cette créature ne peut pas attaquer ».
  const pouvoirChoisi = !duel.premierDuel ? null : activationEnCours ?? activationZoneSource
    ?? (duel.joueur.creatures.some((e) => e.id === menuEffetEntiteId) && rpgPeutActiverCapacite(duel, 'joueur', menuEffetEntiteId) ? menuEffetEntiteId : null);
  const raisonCreature = !pouvoirChoisi && entiteExpliquee && (attaqueJouee || !rpgPeutAttaquer(entiteExpliquee)) && (etatActionCreature(entiteExpliquee)?.description
    ?? (attaqueJouee ? 'La phase d’attaque de ce tour est déjà jouée.' : 'Attaque indisponible dans la situation actuelle.'));
  const armeChoisie = aideMainActive && carteEstArme(cardById(selectionMainId));
  // L'attaquante que le joueur a déjà choisie, ou dont il vient d'ouvrir le menu.
  const attaquanteChoisie = (phase && attaquants[0]) || (duel.joueur.creatures.some((e) => e.id === menuEffetEntiteId && rpgPeutAttaquer(e)) ? menuEffetEntiteId : null);
  const conseilDuel = duel.premierDuel && (!aideMainActive || armeChoisie) && !raisonMain && !raisonCreature && !vainqueur && !annonceTour && !carteEnVol && !flashCarte && !duel.renfortChoixEnAttente ? conseilPremierDuel({
    ...situationPremierDuel(duel, (id) => !raisonIndisponible(cardById(id))),
    monTour: monTour && !duel.annonce && !combatEntrant,
    reponse: fenetreSort || fenetreEffetCreature,
    finAdverse: fenetreFinTour,
    armeChoisie,
    attaque: monTour && !duel.annonce && !duel.premierTour && !attaqueJouee ? conseilAttaque(duel, 'joueur', attaquanteChoisie) : null,
    cibles: phase && attaquants.length ? choixIndividuel : null,
    menuOuvert: Boolean(attaquanteChoisie),
    pouvoir: monTour && !duel.annonce && !phase && !duel.activationFlashEnAttente && !duel.renfortChoixEnAttente
      ? conseilPouvoir(duel, 'joueur', pouvoirChoisi, [...menusActionsConsommes]) : null,
    menuPouvoir: menuEffetEntiteId,
    visee: activationZoneSource ? (zoneAncre ? 'activer' : 'rangee') : activationEnCours ? (championActivationId ? 'seconde' : 'cible') : null,
    premiereCible: championActivationId,
  }) : null;


  return (
    <div
      ref={shellRef}
      className={`rpg-battle${selectionAscension.rituel ? ' is-ascension-selecting' : ''}${viewport.mobile ? ' rpg-battle--touch' : ''}${pleinEcran ? ' is-immersive' : ''}${rpgAnimationsReduites(animReduite) ? ' is-reduced' : ''}`}
      data-scene="duel"
      data-main-ciblage={aideMainActive ? 'true' : undefined}
      style={{ ...DOS_DE_CARTE_STYLE, '--rpg-anim-scale': String(vitesseAnim),
        // Durée de l'éclatement du perdant : la feuille s'en sert pour retarder
        // l'extension du plateau et l'arrivée du bilan (voir rpg-battle.css).
        '--rpg-eclat-maxi': `${DUREE_ECLATEMENT_MAX}ms`,
        // Temps de la réplique dite avant l'éclatement : la feuille retarde
        // d'autant le masque du médaillon, l'atténuation du camp perdant,
        // l'extension du plateau et l'ouverture du bilan.
        '--rpg-replique-delai': `${attenteCoupFinal + DUREE_REPLIQUE}ms` }}
      onClickCapture={selectionAscension.intercepterClick}
      onPointerDownCapture={selectionAscension.intercepterPointer}
      onContextMenuCapture={selectionAscension.intercepterContexte}
      onKeyDownCapture={selectionAscension.intercepterClavier}
      onClick={cliquerVidePlateau}
      onPointerDown={demarrerAppuiLongCarte}
      data-mode-mana={duel.modeMana ?? undefined}
      data-anim-vitesse={String(vitesseAnim)}
      onContextMenu={surMenuContextuel}
    >
      {duel.renfortChoixEnAttente?.cote === 'joueur' && (() => {
        const cartes = rpgCartesRenfortChoisi(duel, 'joueur');
        const disponibles = cartes.filter((c) => c.admissible);
        const source = cardById(duel.renfortChoixEnAttente.sourceCarteId);
        const idConsigne = duel.renfortChoixEnAttente.origine === 'activation' ? (source?.activation?.sortAssocie ?? source?.id) : source?.id;
        const choisir = (index) => {
          if (modePvp && pvpEnVolCountRef.current > 0) return;
          if (modePvp) void envoyerIntentionPvp({ type: 'choisir-renfort', index });
          else {
            const result = rpgResoudreRenfortChoisi(duel, 'joueur', index);
            if (!result.ok) { jouerSfx('erreur'); return; }
            force();
            reprendreSorcier();
          }
        };
        return <div className="rpg-renfort-choix" role="dialog" aria-modal="true" aria-labelledby="rpg-renfort-choix-titre" aria-describedby="rpg-renfort-choix-consigne">
          <section className="rpg-renfort-choix__panel">
            <header className="rpg-renfort-choix__header">
            <span className="rpg-renfort-choix__eyebrow" aria-hidden="true">✦ Choix de carte</span>
            <h2 id="rpg-renfort-choix-titre">{source?.name} · Choisissez {duel.renfortChoixEnAttente.recherche ? 'une carte' : 'une créature'}</h2>
            <p id="rpg-renfort-choix-consigne">{idConsigne === 'porteur-de-la-plume' ? 'Choisissez une créature de coût 2 ou 3 dans votre deck pour la mettre dans votre cimetière.' : idConsigne === 'convoi-des-dunes' ? 'Choisissez une créature Braise, Sable ou Ténèbres dans votre cimetière pour la renvoyer en main.' : idConsigne === 'dune-marchante' ? 'Choisissez une créature avec un effet dans votre deck pour l’ajouter à votre main.' : idConsigne === 'tiziri-du-djurdjura' ? 'Choisissez une créature avec un effet, de coût 3 ou moins, dans votre deck pour l’ajouter à votre main.' : idConsigne === 'sahir-des-braises' ? 'Choisissez un Djinn de coût 4 ou moins dans votre deck pour l’invoquer spécialement.' : duel.renfortChoixEnAttente.recherche ? 'Choisissez une créature ayant un effet d’arrivée, de mort ou activé dans votre deck pour l’ajouter à votre main.' : idConsigne === 'appel-des-marees' ? 'Voici les trois cartes du dessus. Choisissez une créature Eau de coût 3 ou moins ; les autres vont sous le deck.' : idConsigne === 'ralliement-des-neiges' ? 'Choisissez une créature de coût 5 dans votre main.' : idConsigne === 'veilleur-des-cendres' ? 'Choisissez une créature Ténèbres, Neige ou Braise de coût 3 ou moins dans votre cimetière.' : ['reanimation', 'reveil-de-la-horde', 'passeur-au-masque-de-chacal', 'retour-des-ensevelis'].includes(idConsigne) ? 'Choisissez une créature admissible dans votre cimetière.' : idConsigne === 'djinn-des-cendres-vengeresses' ? 'Choisissez un Djinn de coût 3 ou moins dans votre cimetière.' : idConsigne === 'gardienne-des-sables-ensevelis' ? 'Choisissez une créature de coût 3 ou moins dans votre cimetière.' : idConsigne === 'valkyrie-de-la-derniere-aurore' ? 'Choisissez une créature Viking dans votre cimetière.' : idConsigne === 'colosse-du-verre-ardent' ? `Choisissez jusqu’à ${duel.renfortChoixEnAttente.restant} Djinn${duel.renfortChoixEnAttente.restant > 1 ? 's' : ''} de coût 3 ou moins dans votre cimetière.` : 'Choisissez une créature Braise de coût 3 dans votre main. Elle sera détruite à la fin du tour.'}</p>
            </header>
            <div className="rpg-renfort-choix__cartes" role="region" aria-label="Cartes proposées" tabIndex={cartes.length ? 0 : undefined}>{cartes.map((c) => <button key={c.index} type="button" className="rpg-renfort-choix__carte" autoFocus={c.index === disponibles[0]?.index} disabled={!c.admissible} onClick={() => choisir(c.index)}>
              <span className="rpg-cadre-vignette"><img src={cardArt(c.id)} alt="" /><RpgFaceCarte carte={cardById(c.id)} /></span><strong>{cardById(c.id)?.name}</strong>{(cardById(c.id)?.cost != null || !c.admissible) && <small>{cardById(c.id)?.cost != null ? `Coût ${cardById(c.id).cost}` : ''}{c.admissible ? '' : `${cardById(c.id)?.cost != null ? ' · ' : ''}Non admissible`}</small>}
            </button>)}</div>
            {(!disponibles.length || source?.id === 'colosse-du-verre-ardent') && <footer className="rpg-renfort-choix__footer">
              {!disponibles.length && <button type="button" autoFocus className="rpg-btn rpg-btn--primary" onClick={() => choisir(null)}>{duel.renfortChoixEnAttente.recherche ? 'Aucune carte admissible · Continuer' : 'Aucune invocation possible · Continuer'}</button>}
              {disponibles.length > 0 && source?.id === 'colosse-du-verre-ardent' && <button type="button" className="rpg-btn rpg-btn--ghost" onClick={() => choisir(null)}>Terminer sans invoquer davantage</button>}
            </footer>}
          </section>
        </div>;
      })()}
      <EffetsSprite />
      <RpgChargementEtage demande={preparationEtage} avatarId={avatarDeProfil(profilJoueur)?.id ?? null} nomJoueur={nomProfilJoueur} onPlaySfx={jouerSfx} onPret={terminerPreparationEtage} onAnnuler={annulerPreparationEtage} />
      <RpgPlongee plongee={plongee} onFin={finirPlongee} />
      {dialogueAvantDuel}
      <CimetiereVols vols={volsCimetiere} />
      {/* Le duel est gagné : une pièce d'or en vol se lirait comme le coup. */}
      {!coupFinal && <GainsOr pieces={piecesOr} />}
      <SfxReactifsDuel
        vainqueur={vainqueur}
        attenteFin={attenteCoupFinal ? dureeAnimation(attenteCoupFinal) : 0}
        phaseDuelActive={phaseDuelActive}
        cartesEnDestruction={cartesEnDestruction}
        impactEcran={impactEcran}
        jouerSfx={jouerSfx}
      />

      <div
        ref={tableRef}
        inert={sacrificeFx || selectionAscension.apercuId || duel.renfortChoixEnAttente?.cote === 'joueur' ? true : undefined}
        onPointerDownCapture={() => unlockSfx()}
        className={`card-table card-table--plateau-${plateau.id}${plateauDecoupe ? ' card-table--decoupee' : ''}${carteGlissee ? ' is-card-dragging' : ''}${carteGlissee && cartePrendUneCase(cardById(carteGlissee)) ? ' is-dragging-creature' : ''}${poseEnCours ? ' is-choix-emplacement' : ''}${zoneSortEnCours ? ' is-choix-zone' : ''}${surZoneDepot ? ' is-drop-target' : ''}${bloqueurGlisse ? ' is-blocker-dragging' : ''}${carteEnVol ? ' is-card-flight-active' : ''}${impactEcran ? ` ${impactEcran.mode === 'combat' ? 'rpg-combat-screen-shake' : 'rpg-screen-shake'}--${impactEcran.variante}` : ''}${impactEcran?.mode === 'received' ? ` rpg-screen-hit--${impactEcran.variante}` : ''}`}
        data-screen-impact={impactEcran?.mode ?? undefined}
        data-screen-attaque-directe={impactEcran?.attaqueDirecte ? 'true' : undefined}
        data-anim-reduite={rpgAnimationsReduites(animReduite) ? 'true' : undefined}
        data-anim-vitesse={String(vitesseAnim)}
        data-screen-impact-token={impactEcran?.token ?? undefined}
        data-plateau-joueur={plateau.id}
        data-plateau-adversaire={plateauAdverse.id}
        data-territoire-joueur={territoire.partJoueur}
        data-camp-musical={campMusical}
        data-plateau-musical={plateauMusiqueId}
        data-territoire-dominant={territoire.dominant}
        data-territoire-termine={vainqueur ? 'true' : undefined}
        data-vainqueur={vainqueur ?? undefined}
        data-eclat-actif={eclatementActif ? 'true' : undefined}
        data-apercu-carte={apercuCarte ?? undefined}
        aria-busy={carteEnVol ? 'true' : undefined}
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}${plateau.fichier})`,
          '--rpg-frontiere': vainqueur ? `${territoire.frontiere}%` : `calc(${territoire.frontiere}% + var(--rpg-ligne-milieu-decalage, 0px))`,
        }}
        aria-label={plateauDecoupe
          ? `Table de jeu du duel de sorciers — ${plateauAdverse.nom} côté sorcier, ${plateau.nom} côté joueur — territoire joueur ${territoire.partJoueur} %`
          : `Table de jeu du duel de sorciers — ${plateau.nom}`}
        onPointerDown={commencerGlisserTactile}
        onPointerOver={viserAuSurvol}
        onPointerLeave={(event) => { if (event.pointerType === 'mouse' && !event.buttons) setCibleVisee(null); }}
        onFocus={viserAuSurvol}
        onDragOver={survolerTablePourDepot}
        onDragLeave={quitterZoneDepot}
        onDrop={deposerCarteSurTable}
      >
        {/* Pas de journal sur mobile : la place va au plateau et à ses boutons. */}
        {!viewport.mobile && <CombatFeed events={duel.combatFeed} />}
        <RpgTextesEtatDisparus duel={duel} surfaceRef={tableRef} />
        <RpgGuideCibles surfaceRef={tableRef} actif={Boolean(!vainqueur && (cibleEnCours || cibleAttaqueEnCours || activationEnCours))}
          sourceId={cibleAttaqueEnCours ?? activationEnCours ?? (duel.arriveeEnAttente?.carteId === cibleEnCours ? duel.arriveeEnAttente.entiteId : null)} />
        <RpgVerdictScene vainqueur={vainqueur} />
        {/* Le jumeau de la peinture : le flou d'un aperçu ne peut pas être posé
            sur `.card-table` (il emporterait l'aperçu lui-même), ni sur sa
            `background-image`. Ce calque en reprend donc la peinture par
            `background-image: inherit` — transparent au repos, il ne remplace le
            décor que le temps de l'aperçu, flou (voir `rpg-battle.css`).
            `aria-hidden` : il ne montre rien que la table ne montre déjà. */}
        <span className="rpg-plateau-fond" aria-hidden="true" />
        {/* La vignette du plateau : deux dégradés noirs, en haut et en bas du
            cadre. Elle passe **derrière** tout ce que la table pose — la main
            comprise, qui la recouvre de ses cartes — et ne prend jamais le
            pointeur : c'est un fond, pas un voile. Voir « La vignette du
            plateau » dans `rpg-battle.css`. */}
        <span className="rpg-plateau-vignette" aria-hidden="true" />
        {prixPvFlash && <span key={`prix-pv-${prixPvFlash}`} className="rpg-prix-pv-vignette" aria-hidden="true" />}
        {plateauDecoupe ? <><RpgBordurePlateau plateau={plateauAdverse.id} cote="adverse" /><RpgBordurePlateau plateau={plateau.id} cote="joueur" /></> : <RpgBordurePlateau plateau={plateau.id} />}
        {/* Les peintures restent plein cadre : la découpe franche du terrain
            adverse suit la frontière du territoire, marquée par un trait doré.
            Aucun déplacement des cartes, des zones de dépôt ou des commandes. */}
        {plateauDecoupe && (
          <>
            <div
              className={`rpg-plateau-moitie rpg-plateau-moitie--joueur rpg-plateau-moitie--plateau-${plateau.id}`}
              style={{ backgroundImage: `url(${import.meta.env.BASE_URL}${plateau.fichier})` }}
              aria-hidden="true"
            />
            <div
              className={`rpg-plateau-moitie rpg-plateau-moitie--adverse rpg-plateau-moitie--plateau-${plateauAdverse.id}`}
              style={{ backgroundImage: `url(${import.meta.env.BASE_URL}${plateauAdverse.fichier})` }}
              aria-hidden="true"
            />
            <div className="rpg-plateau-lisere" aria-hidden="true" />
          </>
        )}
        {plateauDecoupe ? <>
          <RpgAmbiancePlateau plateau={plateauAdverse.id} cote="adverse" />
          <RpgAmbiancePlateau plateau={plateau.id} cote="joueur" />
        </> : <RpgAmbiancePlateau plateau={plateau.id} />}
        {!vainqueur && rpgVieCritique(duel.sorcier.pv, duel.sorcier.pvMax) && <RpgDangerVie cote="adverse" />}
        {!vainqueur && rpgVieCritique(duel.joueur.pv, duel.joueur.pvMax) && <RpgDangerVie cote="joueur" />}
        {/* Le décor 3D se met en pause sous un aperçu ou un volet : il est
            masqué ou flouté, et un canvas animé ne vaut pas la peine d'être
            recomposé à chaque image derrière un voile sur mobile. */}
        <RpgTableScene3D plateau={plateau} cote={plateauDecoupe ? 'joueur' : 'entier'} enabled={decor3dVisible} paused={animReduite || Boolean(effetDeZoneEnCours || carteGlissee || carteEnVol || bloqueurGlisse || apercuCarte || choixManaEssaiOuvert || retourDeckEnCours || navMenuOuvert || navParametresOuvert || messagerieVoletOuvert)} />
        {plateauDecoupe && (
          <RpgTableScene3D plateau={plateauAdverse} cote="adverse" enabled={decor3dVisible}
            paused={animReduite || Boolean(effetDeZoneEnCours || carteGlissee || carteEnVol || bloqueurGlisse || apercuCarte || choixManaEssaiOuvert || retourDeckEnCours || navMenuOuvert || navParametresOuvert || messagerieVoletOuvert)} />
        )}
        <RpgDecorAnime plateau={plateau.id} cote={plateauDecoupe ? 'joueur' : 'entier'} />
        {plateauDecoupe && <RpgDecorAnime plateau={plateauAdverse.id} cote="adverse" />}
        <RpgRiviereNil plateau={plateau.id} cote={plateauDecoupe ? 'joueur' : 'entier'} />
        {plateauDecoupe && <RpgRiviereNil plateau={plateauAdverse.id} cote="adverse" />}
        {plateau.id === 'champ-de-bataille-viking' && <RpgPlumesVikings cote={plateauDecoupe ? 'joueur' : 'entier'} />}
        {plateauDecoupe && plateauAdverse.id === 'champ-de-bataille-viking' && <RpgPlumesVikings cote="adverse" />}
        {plateau.id === 'champ-de-bataille-viking' && <RpgBraisesVikings cote={plateauDecoupe ? 'joueur' : 'entier'} />}
        {plateauDecoupe && plateauAdverse.id === 'champ-de-bataille-viking' && <RpgBraisesVikings cote="adverse" />}
        <RpgDecorTactile surfaceRef={tableRef} plateau={plateau.id} adverse={plateauDecoupe ? plateauAdverse.id : null} actif={!rpgAnimationsReduites(animReduite)} />
        <nav className="rpg-duel-nav" aria-label="Navigation du duel" inert={selectionAscension.rituel ? true : undefined}>
          <strong>LE SABLIER</strong>
          {modePvp && (
            <span className="rpg-duel-nav__pvp">
              <span className="rpg-duel-nav__pvp-dot" aria-hidden="true" />
              EN LIGNE{pvp?.code ? ` · ${pvp.code}` : ''}
              <HorlogePvp
                echeance={pvp?.echeance}
                statut={pvp?.statut}
                vainqueur={vainqueur}
                pvpRef={pvpRef}
                pvpHorlogeExpireeRef={pvpHorlogeExpireeRef}
              />
            </span>
          )}
          {tutorielActif && <span className="rpg-duel-nav__tutorial">PARTIE D’ENTRAÎNEMENT</span>}
          {etageHistoire && (
            <span className="rpg-duel-nav__story" title={regleSemaine?.texte}>
              <span className="rpg-duel-nav__story-mode">{regleSemaine ? regleSemaine.nom.toUpperCase() : 'CONQUÊTE'}</span>{!regleSemaine && <span className="rpg-duel-nav__story-floor"> · {etageHistoire.nom}</span>}
            </span>
          )}
          <div
            className={`rpg-duel-nav__menu${navMenuOuvert ? ' is-open' : ''}`}
            id="rpg-duel-nav-menu"
          >
            {modePvp ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setNavMenuOuvert(false);
                    setNavParametresOuvert(false);
                    pvp?.onQuitter?.();
                  }}
                >
                  ← Salon
                </button>
                {!vainqueur && pvp?.onAbandon && (
                  confirmerAbandonPvp ? (
                    <>
                      <button
                        type="button"
                        className="rpg-duel-nav__abandon is-confirm"
                        disabled={pvp?.occupe}
                        onClick={() => {
                          setConfirmerAbandonPvp(false);
                          setNavMenuOuvert(false);
                          pvp.onAbandon();
                        }}
                      >
                        Confirmer l’abandon
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmerAbandonPvp(false)}
                      >
                        Continuer
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="rpg-duel-nav__abandon"
                      disabled={pvp?.occupe}
                      onClick={() => setConfirmerAbandonPvp(true)}
                    >
                      Abandonner
                    </button>
                  )
                )}
              </>
            ) : (
              <>
                <button type="button" onClick={() => { setNavMenuOuvert(false); setNavParametresOuvert(false); setEcran(histoireEtageId ? 'tours' : 'jouer'); }}>Menu</button>
                <button type="button" onClick={() => { setNavMenuOuvert(false); setNavParametresOuvert(false); setEcran('decks'); }}>Deck</button>
                <button type="button" onClick={() => { setNavMenuOuvert(false); setNavParametresOuvert(false); setEcran('catalogue'); }}>Catalogue</button>
              </>
            )}
            <button
              type="button"
              className={`rpg-duel-nav__settings-tab${navParametresOuvert ? ' is-open' : ''}`}
              aria-expanded={navParametresOuvert}
              aria-controls="rpg-duel-nav-settings"
              onClick={() => setNavParametresOuvert((ouvert) => !ouvert)}
            >
              Paramètres
            </button>
            <div
              id="rpg-duel-nav-settings"
              className={`rpg-duel-nav__settings${navParametresOuvert ? ' is-open' : ''}`}
              role="region"
              aria-label="Paramètres"
            >
              <div className="rpg-duel-nav__setting-row">
                <span className="rpg-duel-nav__setting-label">Option 3D</span>
                <button
                  type="button"
                  className={`rpg-duel-nav__decor3d${decor3dVisible ? ' is-on' : ''}`}
                  onClick={basculerDecor3d}
                  aria-pressed={decor3dVisible}
                  title={decor3dActif ? 'Désactiver le décor 3D de la table' : 'Activer le décor 3D de la table'}
                  aria-label={decor3dActif ? 'Désactiver le décor 3D de la table' : 'Activer le décor 3D de la table'}
                >
                  <span aria-hidden="true">3D</span>
                  <span className="rpg-duel-nav__decor3d-state">
                    {decor3dVisible ? 'Activé' : 'Désactivé'}
                  </span>
                </button>
              </div>
              <RpgReglageFluiditeDuel />
              <VolumesDuel sonActif={sonActif} volumeSfx={volumeSfx} volumeVoix={volumeVoix} volumeMusique={volumeMusique}
                changerVolumeSfx={changerVolumeSfx} changerVolumeVoix={changerVolumeVoix} changerVolumeMusique={changerVolumeMusique} />
              <button
                type="button"
                className={`rpg-duel-nav__sound${sonActif ? ' is-on' : ''}`}
                onClick={basculerSon}
                aria-pressed={sonActif}
                title={sonActif ? 'Couper le son (M)' : 'Activer le son (M)'}
                aria-label={sonActif ? 'Couper tous les sons' : 'Activer tous les sons'}
              >
                <span aria-hidden="true">{sonActif ? '♫' : '♪'}</span>
                <span className="rpg-duel-nav__sound-state">{sonActif ? 'Son activé' : 'Son coupé'}</span>
              </button>
              {desktopMode && desktopAccount && onSignOut && (
                <div className="rpg-duel-nav__account">
                  <p className="rpg-duel-nav__account-label">
                    Compte PC · <strong>{desktopAccountName(desktopAccount)}</strong>
                  </p>
                  <button
                    type="button"
                    className="rpg-duel-nav__signout rpg-settings__signout"
                    onClick={async () => {
                      try { await onSignOut(); } catch { /* la session locale est déjà coupée */ }
                    }}
                  >
                    <span aria-hidden="true">⏻</span> Se déconnecter
                  </button>
                </div>
              )}
            </div>
            {/* La messagerie reste ouvrable en pleine partie : un défi du
                Sablier reçu pendant un duel se lit sans quitter la table —
                le panneau du jeu s'ouvre en voile au-dessus de la table
                (`RpgMessageriePanel.jsx`), le duel reprend à la fermeture. */}
            <RpgMessagerieBouton
              variante="duel"
              onActivate={() => { setNavMenuOuvert(false); setNavParametresOuvert(false); }}
              onOuvrir={() => setMessagerieVoletOuvert(true)}
            />
          </div>
          {/* Au doigt, la barre de navigation se replie dans ce bouton hamburger ;
              à la souris, le menu reste déroulé en ligne (voir `rpg-mobile.css`). */}
          <button
            type="button"
            className={`rpg-duel-nav__burger${navMenuOuvert ? ' is-open' : ''}`}
            aria-expanded={navMenuOuvert}
            aria-controls="rpg-duel-nav-menu"
            aria-label={navMenuOuvert ? 'Fermer le menu du duel' : 'Ouvrir le menu du duel'}
            onClick={() => setNavMenuOuvert((ouvert) => {
              if (ouvert) setNavParametresOuvert(false);
              return !ouvert;
            })}
          >
            <span aria-hidden="true" className="rpg-duel-nav__burger-icon">{navMenuOuvert ? '✕' : '☰'}</span>
          </button>
          {!modePvp && !tutorielActif && !vainqueur && (
            <RpgRaccourcisDuel onRecommencer={recommencerDuel} onRetourTour={etageHistoire ? revenirALaTour : null} />
          )}
        </nav>

        {/* La messagerie, en pleine partie : le voile se pose au-dessus de la
            table — discussions et défis du Sablier sans quitter le duel
            (`RpgMessageriePanel.jsx`). */}
        {messagerieVoletOuvert && (
          <RpgMessageriePanel
            variante="volet"
            onFermer={() => setMessagerieVoletOuvert(false)}
          />
        )}

        {/* Bandeau d'ouverture de tour : le camp qui prend la main se nomme au
            centre de la table pendant 1,5 s, puis s'efface (`AnnonceTour`). */}
        <RpgFlashCarte evenement={flashCarte} />
        <AnnonceTour annonce={annonceTour} />
        <RpgVagueTour annonce={!vainqueur ? annonceTour : null} />
        {/* Pour une zone, le bandeau guide seul : la bulle couvrirait les rangées à choisir. */}
        <RpgAideMain nom={raisonCreature ? entiteExpliquee.name : cardById(raisonMain ? carteExpliquee : selectionMainId)?.name} raison={raisonMain || raisonCreature}
          instruction={zoneSortEnCours || conseilDuel ? null : instructionMain} annulable={aideMainActive} />
        <AnnonceActionJoueur invite={aideMainActive && !inviteActionJoueur?.action ? null : inviteActionJoueur} decalee={Boolean(annonceTour)} />
        {/* Les sorts joués s'annoncent aux lecteurs d'écran, sans fiche sur le plateau. */}
        {(sortJoue || sortJoueSorcier) && (
          <>
            {sortJoueSorcier && <SpellAnnouncement annonce={sortJoueSorcier} camp="sorcier" />}
            {sortJoue && <SpellAnnouncement annonce={sortJoue} />}
          </>
        )}
        {carteEnVol?.cote === 'sorcier' && carteEnVol.phase === 'flying' && (
          <span className="rpg-card-flight rpg-card-flight--adverse is-flying" data-rpg-card-flight="adverse"
            data-rpg-flight-card-id={carteEnVol.carteId} style={styleDeVol(carteEnVol)} aria-hidden="true">
            <img src={cardArt(cardById(carteEnVol.carteId))} alt="" />
          </span>
        )}
        {sorcierReflechit && <span className="sr-only" role="status" aria-live="polite">Le sorcier réfléchit à son prochain coup.</span>}
        <p className="sr-only" aria-live="polite">{Object.values(critiquesVisibles).map((effet) => `${effet.position?.name ?? 'Créature'} : coup critique ×${effet.fois}`).join(' ; ')}</p>
        <p className="sr-only" aria-live="polite">{Object.values(missVisibles).map((effet) => `${effet.position?.name ?? 'Créature'} : attaque ratée`).join(' ; ')}</p>

        {/* Soins : quand VOS PV remontent, les bords de la table s'éclairent
            d'un vert doux — le pendant du voile rouge des coups reçus. La zone
            d'état dit aux lecteurs d'écran qui regagne combien de PV. */}
        {soinJoueur && <span key={soinJoueur.token} className="rpg-soin-ecran" aria-hidden="true" />}
        <p className="sr-only" role="status" aria-live="polite">
          {annonceSoins(soinsVisibles, {
            nomAdversaire: nomSorcierAdverse,
            nomCreature: (id) => [...duel.joueur.creatures, ...duel.sorcier.creatures]
              .find((entite) => entite.id === id)?.name ?? null,
          })}
        </p>

        {/* Les attaques gardent leur annonce accessible, sans flèche de ciblage. */}
        {flechesAttaque.length > 0 && <p className="sr-only">{flechesAttaque.map((fleche) => `${fleche.attaquant} vise ${fleche.cible ?? (fleche.coteDefense === 'joueur' ? 'vous' : nomSorcierAdverse)}`).join(' ; ')}</p>}
        {combatEntrant && <BlockerArrows tableRef={tableRef} assignments={combatEntrant.blocages} />}
        {modePvp && (mulliganAttenteAdverse || attenteBlocageAdverse || pvp?.erreur) && (
          <div className={`rpg-pvp-table-status${pvp?.erreur ? ' is-error' : ''}`} role="status" aria-live="polite">
            <span className="rpg-pvp-table-status__dot" aria-hidden="true" />
            <span>
              {pvp?.erreur
                ? `Action refusée (${pvp.erreur}) — synchronisation en cours…`
                : mulliganAttenteAdverse
                  ? `En attente de ${nomSorcierAdverse} (début de la partie)…`
                  : `${nomSorcierAdverse} choisit ses bloqueurs…`}
            </span>
          </div>
        )}
        <FaceDownHand count={nbMainAdverse} drawAnimations={piochesSorcier} etal={etalVisible}
          etalNiveau={etalAmeliorable ? rpgNiveauEtal(duel.sorcier) : null}
          boss={bossEnReserve(duel) ? <RpgBossReserve duel={duel} onOpen={(carte) => ouvrirApercuCatalogue(carte, { surface: 'BOSS DE LA TOUR' })} /> : null} />

        <ZoneReserveAscension duel={duel} cote="sorcier" className="rpg-ascension-placement rpg-ascension-placement--sorcier" ouverte={reserveAscensionOuverte === 'sorcier' && !selectionAscension.rituel} onOpen={ouvrirReserveAscension} />
        <div className="rpg-card-piles rpg-card-piles--opponent" aria-label="Zones du sorcier">
          <CardPile count={nbDeckAdverse} label="Paquet" variant="deck" drawing={piochesSorcier.length > 0} drawToken={tokenPiocheSorcier} />
          <CardPile
            count={duel.sorcier.cimetiere.length}
            label="Cimetière"
            variant="graveyard"
            cartes={duel.sorcier.cimetiere}
            topCard={duel.sorcier.cimetiere.at(-1)}
            onHoverCard={afficherApercuSurvol}
            onLeaveHoverCard={quitterCarteSurvol}
            onClick={() => ouvrirCimetiere('sorcier')}
          />
        </div>

        <div role="group" className={`rpg-wizard-plate rpg-wizard-plate--ennemi${(cibleEnCours && (sorcierEstCibleDuSort || arriveeViseSorcierEnAttente)) || (!combatCollectif && phase && choixIndividuel.directe) || porteeSurvol?.directe ? ' is-ciblable' : ''}${sortJoue?.cible.targetPlate === 'sorcier' ? ' is-spell-target' : ''}${classeSoinPlaque(soinSorcier)}`} onClick={cliquerSorcier}
          data-tutorial-target={cibleTutoriel('opponent-health') ? 'opponent-health' : undefined}
          data-soin={soinSorcier ? soinSorcier.montant : undefined}
          data-menace-letale={menaceLetaleActive ? 'true' : undefined}
          title={modePvp ? nomSorcierAdverse : 'Le sorcier adverse'}
          aria-label={`${nomSorcierAdverse} : ${duel.sorcier.pv} points de vie, ${duel.sorcier.or ?? 0} pièces d’or${duel.sorcier.bouclier ? `, ${duel.sorcier.bouclier} de bouclier` : ''}`}>
          <button type="button" className="rpg-wizard-plate__cible-adverse" aria-label={`Viser ${nomSorcierAdverse} — ${duel.sorcier.pv} points de vie`}
            aria-description={decrireIssue(issuesAttaque.get(CIBLE_SORCIER))} />
          <RpgIssueAttaque issue={issuesAttaque.get(CIBLE_SORCIER)} />
          <span className={`rpg-wizard-plate__avatar rpg-wizard-plate__avatar--ennemi${eclatementPlateauEnnemi ? ' is-eclatant' : ''}`} data-scene-avatar="ennemi" aria-hidden="true">{!vainqueur && rpgVieCritique(duel.sorcier.pv, duel.sorcier.pvMax) && <span className="rpg-avatar-alerte-vie" />}<img src={avatarPlateauAdverse} data-personnage={personnageSorcier ?? undefined} alt="" />{eclatementPlateauEnnemi && <RpgAvatarEclatement image={avatarPlateauAdverse} camp="ennemi" replique={repliqueAdverse} retard={attenteCoupFinal} />}</span>
          <RpgGoldCounter cote="sorcier" montant={duel.sorcier.or ?? 0} label="Or adverse" /><span className="rpg-wizard-plate__enemy-name">{nomSorcierAdverse}</span>
          <span className="rpg-wizard-plate__identity">
            <strong>{modePvp ? nomSorcierAdverse : etageHistoire ? etageHistoire.nom : tutorielActif ? 'SORCIER D’ENTRAÎNEMENT' : 'LE SORCIER'}</strong>
            <small>{etageHistoire ? etageHistoire.fonction : tutorielActif ? 'Partie guidée · sans pression' : `${deckAdverseAffiche.name} · ${deckColorLabel(deckAdverseAffiche)}`}</small>
          </span>
          <RpgZonesMobile cimetiere={duel.sorcier.cimetiere} deckCount={nbDeckAdverse} adverse onOpenGraveyard={() => ouvrirCimetiere('sorcier')} />
          <PlaqueVie
            pv={duel.sorcier.pv}
            pvMax={duel.sorcier.pvMax}
            danger={!vainqueur && rpgVieCritique(duel.sorcier.pv, duel.sorcier.pvMax)}
            bouclier={duel.sorcier.bouclier}
            soin={soinSorcier}
            base={RPG_PV_SORCIER_BASE}
          />

          {sorcierReflechit && (
            <span className="rpg-wizard-plate__thinking" aria-hidden="true">
              <i /> {modePvp ? `${nomSorcierAdverse} réfléchit…` : 'Le sorcier réfléchit…'}
            </span>
          )}
          <span className="rpg-wizard-plate__zones"><span className="rpg-wizard-plate__zone">Main · {nbMainAdverse}</span><span className="rpg-mobile-zones"><span className="rpg-wizard-plate__zone-sep"> · </span><span className="rpg-wizard-plate__zone">Paquet {nbDeckAdverse}</span><span className="rpg-wizard-plate__zone-sep"> · </span><span className="rpg-wizard-plate__zone">Cimetière {duel.sorcier.cimetiere.length}<RpgBrumeCimetiere cartes={duel.sorcier.cimetiere} /></span></span></span>
          {soinSorcier && <EclatSoin key={soinSorcier.token} />}
        </div>
        <div className="rpg-table-zones rpg-table-zones--ennemi" role="group" aria-label={`Zones adverses : main ${nbMainAdverse}, paquet ${nbDeckAdverse}, cimetière ${duel.sorcier.cimetiere.length}`}>
          <span className="rpg-table-zones__item">Main <b>{nbMainAdverse}</b></span>
          <span className="rpg-table-zones__item"><span className="rpg-table-zones__long">Paquet</span><span className="rpg-table-zones__court" aria-hidden="true">Paq</span> <b>{nbDeckAdverse}</b></span>
          <span className="rpg-table-zones__item"><span className="rpg-table-zones__long">Cimetière</span><span className="rpg-table-zones__court" aria-hidden="true">Cim</span> <b>{duel.sorcier.cimetiere.length}</b></span>
        </div>

        {duel.modeMana === RPG_MODE_MANA_ESSAI ? (
          null
        ) : (
        <div className="rpg-terrains rpg-terrains--ennemi" aria-label="Terrains du sorcier">
          {groupTerrainStacks(duel.sorcier.terrains).map((groupe) => {
            const terrain = groupe.terrain;
            const carte = cardById(terrain.carteId);
            return (
              <button
                type="button"
                key={groupe.carteId}
                aria-label={`${carte?.name ?? 'Terrain adverse'}, ${groupe.count} terrain${groupe.count > 1 ? 's' : ''}, ${groupe.available} disponible${groupe.available > 1 ? 's' : ''}, ${groupe.tapped} engagé${groupe.tapped > 1 ? 's' : ''}`}
                className={`rpg-terrain rpg-terrain-stack${groupe.count > 1 ? ' is-stacked' : ''}${groupe.tapped > 0 && groupe.available > 0 ? ' is-partially-tapped' : ''} rpg-terrain--type-terrain rpg-terrain--elem-${carte?.element ?? 'sable'} ${cardFrameClass(carte)} ${cardMotifClass(carte)}${groupe.available === 0 && groupe.tapped > 0 ? ' is-tapped' : ''}`}
                style={cardFrameStyle(carte)}
                data-card-id={terrain.carteId}
                data-terrain-id={terrain.id}
                data-terrain-count={groupe.count}
                data-available-count={groupe.available}
                data-tapped-count={groupe.tapped}
                onMouseEnter={(event) => afficherApercuSurvol(carte, event)}
                onMouseLeave={quitterCarteSurvol}
              >
                <img src={cardArt(terrain.carteId)} alt="" />
                <RpgCadreCarte carte={carte} table />
                {groupe.count > 1 && <span className="rpg-terrain-stack__count" aria-hidden="true">×{groupe.count}</span>}
                {groupe.count > 1 && groupe.tapped > 0 && (
                  <span className="rpg-terrain-stack__engagement" aria-hidden="true">↻{groupe.tapped}</span>
                )}
              </button>
            );
          })}
        </div>
        )}

        {rendreSitesLateraux('sorcier', sitesEnnemi)}
        <div className="card-row card-row--ennemi" aria-label="Champ du sorcier"
          data-lignes={lignesActives(duel) ? 'true' : undefined}
          data-tutorial-target={cibleTutoriel('enemy-field') ? 'enemy-field' : undefined}>
          {duel.modeMana === RPG_MODE_MANA_ESSAI && (
            <CreatureSlots
              duel={duel}
              camp={duel.sorcier}
              cote="ennemi"
              maximum={champMax(duel)}
              deuxLignes={lignesActives(duel)}
              zoneSort={campZoneSortPermis('sorcier') ? { cases: casesZoneSort('sorcier') } : null}
              onChoisirZone={campZoneSortPermis('sorcier') ? (index) => choisirZoneSort('sorcier', index) : null}
            />
          )}
          {repereRangee('sorcier', casesVisuellesEnnemi)}
          {campEnnemi.piles.length ? campEnnemi.piles.map((pile) => {
            const cle = clePile('ennemi', pile);
            const deployee = pileDeployee('ennemi', pile);
            const affichees = deployee ? pile.entites : [teteDePile('ennemi', pile)];
            const nom = cardById(pile.carteId)?.name ?? 'ces créatures';
            return (
              <Fragment key={clePileRendu(pile)}>
                {deployee && pile.entites.length > 1 && (
                  <button
                    type="button"
                    className="rpg-card-stack__toggle"
                    onClick={() => basculerPile(cle)}
                    aria-label={`Replier les ${pile.entites.length} ${nom} identiques`}
                  >
                    ×{pile.entites.length}
                  </button>
                )}
                {affichees.map((entite) => {
                  const i = campEnnemi.indexParId.get(entite.id) ?? 0;
                  // Une carte du joueur qui a percé se dessine dans la rangée
                  // du sorcier : elle garde son camp pour tout le reste.
                  const proprietaire = campDeLaCreature(duel, entite) ?? 'sorcier';
                  const coteCarte = proprietaire === 'joueur' ? 'joueur' : 'ennemi';
                  const carte = (
                    <TableCard
                      key={entite.id}
                      entite={entite}
                      armeFx={armesAjoutees[`${proprietaire}:${entite.id}`]}
                      armeDepartFx={armesRetirees[`${proprietaire}:${entite.id}`] ?? (!deployee ? pile.entites.map((membre) => armesRetirees[`${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`]).find(Boolean) : null)}
                      envolTransitionFx={effetsEnvol[`${proprietaire}:${entite.id}`] ?? (!deployee ? pile.entites.map((membre) => effetsEnvol[`${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`]).find(Boolean) : null)}
                      ticsAfflictionsFx={deployee ? ticsAfflictions[`${proprietaire}:${entite.id}`] : ticsPourPile(ticsAfflictions, pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      signauxTexte={rpgSignauxTexte(duel, deployee ? [`${proprietaire}:${entite.id}`] : pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      defenseVisuelleFx={deployee ? defenseVisuelle[`${proprietaire}:${entite.id}`] : defenseVisuellePourPile(defenseVisuelle, pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      retourTenaciteFx={deployee ? retoursTenaciteFx[`${proprietaire}:${entite.id}`] : retourTenacitePourPile(retoursTenaciteFx, pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      cote={coteCarte}
                      playerTurn={tourDuJoueur && !attaqueJouee && !vainqueur}
                      attractionDefenseur={attractions.get(`${proprietaire}:${entite.id}`)}
                      issueAttaque={issuesAttaque.get(entite.id) ?? null}
                      apresCombat={apresCombatDe(entite.id)}
                      statutDefenseur={proprietaire === 'sorcier' ? (prioriteDefenseur?.prioritaires.has(entite.id) ? 'prioritaire' : prioriteDefenseur?.protegees.has(entite.id) ? 'protegee' : null) : null}
                      lienActif={lienActifSurTable(entite, 'sorcier')}
                      caseEssai={casesEnnemi?.get(entite.id) ?? null}
                      caseVisuelle={casesVisuellesEnnemi?.get(entite.id) ?? null}
                      pretAAgir={pretAAgir(entite, proprietaire)}
                      sacrificeEnAnimation={sacrificeFx?.entiteArriveeId === entite.id || Boolean(sacrificeFx?.victimes.some(v => v.entityId === entite.id))}
                      entreeDifferee={sacrificeFx?.entiteArriveeId === entite.id}
                      atterrie={vientDeVoler('sorcier', entite)}
                      active={Boolean(combatEntrant?.coteAttaquant !== 'joueur' && combatEntrant?.attaquants.includes(entite.id))}
                      declaredAttacker={Boolean(combatEntrant?.coteAttaquant !== 'joueur' && combatEntrant?.attaquants.includes(entite.id))}
                      blocking={bloqueursSelectionnes.has(entite.id)}
                      spellTarget={Boolean(sortJoue?.cible.targetIds.includes(entite.id)) || idsVisesParAnnonce.has(entite.id) || idsCiblesDestruction.has(entite.id) || idsCiblesBoualem.has(entite.id)}
                      sortBloqueParBouclier={Boolean(cibleEnCours && ['ennemi', 'tous'].includes(modeCible)
                          && (carteCiblee?.kind !== 'magie' || rpgSortViseUneZone(carteCiblee) || rpgCibleSortVisible(entite))
                        && !attenteAbordage && carteCiblee?.kind === 'magie'
                        && !rpgSortViseUneZone(carteCiblee)
                        && cardById(entite.carteId)?.kind !== 'site'
                        && !rpgEstProtegee(entite, cardColors(carteCiblee))
                        && !rpgEstProtegeeDesSorts(entite, cardColors(carteCiblee))
                        && cibleRespecteCoutMax(carteCiblee, entite)
                        && !(carteCiblee.effet?.type === 'destruction-arme' && !armesPortees(entite).length)
                        && !(carteCiblee.effet?.type === 'destruction-cible' && cardById(entite.carteId)?.kind === 'site' && !rpgSiteEveille(entite))
                        && rpgSortBloqueParBouclier(entite, carteCiblee))}
                      coupRapideCible={Object.values(combatEntrant?.ciblesAttaque ?? {}).includes(entite.id) || Object.values(ciblesAttaque).includes(entite.id)}
                      canTarget={ciblableEnnemie(entite)}
                      canReceiveBlocker={Boolean(combatCollectif && reponseActive && !combatEntrant?.blocagesDeclares && combatEntrant?.coteAttaquant !== 'joueur' && combatEntrant?.attaquants.includes(entite.id) && !combatEntrant?.ciblesAttaque?.[entite.id])}
                      onAssignBlocker={assignerBloqueur}
                      actionFx={animationsEntites[entite.id]}
                      effetNefaste={effetsNefastes[entite.id] ?? (!deployee ? pile.entites.map((membre) => effetsNefastes[membre.id]).find(Boolean) : null)}
                      soin={soinDeCarte(entite, pile, deployee)}
                      miss={missDeCarte(entite, pile, deployee)}
                      critiqueFx={critiqueDeCarte(entite, pile, deployee)}
                      bouclierFx={bouclierDeCarte(entite, pile, deployee)}
                      porteeVisible={Boolean(porteeSurvol?.cibles?.has(entite.id))}
                      onInspectWeapon={(arme, event) => {
                        // Brise-lame vise le porteur : cliquer l'arme désigne
                        // aussi ce porteur, sans changer les règles du sort.
                        if (cibleEnCours && carteCiblee?.effet?.type === 'destruction-arme') {
                          if (proprietaire === 'joueur') cliquerCreatureJoueur(entite);
                          else cliquerCreatureEnnemie(entite);
                          return;
                        }
                        carteSourceApercuRef.current = event.currentTarget;
                        ouvrirApercuCatalogue(arme, { surface: 'LE SABLIER' });
                      }}
                      onHoverCard={afficherApercuSurvol}
                      onLeaveHoverCard={quitterCarteSurvol}
                      ascensionSelection={selectionAscension.pourCreature(duel, 'sorcier', entite, reserveAscensionDisponible)}
                      activationDispo={proprietaire === 'joueur' && monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive && rpgPeutActiverCapacite(duel, 'joueur', entite.id)}
                      actionsArme={proprietaire === 'joueur' ? actionsArmePourCreature(entite) : []}
                      onActiver={proprietaire === 'joueur' ? () => { consommerMenuActions(entite.id); activerCapacite(entite); } : null}
                      onDefendre={proprietaire === 'joueur' && monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive && cardById(entite.carteId)?.kind !== 'site' ? () => defendreCreature(entite) : null}
                      defensePossible={rpgPeutDefendre(duel, 'joueur', entite.id)}
                      onEnvoyerCimetiere={proprietaire === 'joueur' && monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive && cardById(entite.carteId)?.kind === 'site' ? () => envoyerSiteCimetiere(entite) : null}
                      effetMenuOuvert={proprietaire === 'joueur' && menuEffetEntiteId === entite.id}
                      onFermerMenuEffet={() => setMenuEffetEntiteId(null)}
                      onClick={() => (proprietaire === 'joueur' ? cliquerCreatureJoueur(entite) : cliquerCreatureEnnemie(entite))}
                    />
                  );
                  if (deployee || pile.entites.length < 2) {
                    return carte;
                  }
                  return (
                    <span
                      className="rpg-card-stack"
                      key={entite.id}
                      data-entites-pile={pile.entites.map((membre) => membre.id).join(' ')}
                      data-ligne={casesEnnemi ? (casesEnnemi.get(entite.id) ? ligneDeCase(casesEnnemi.get(entite.id) - 1) : ligneDePose()) : undefined}
                      style={{
                        ...cardFrameStyle(cardById(pile.carteId)),
                        ...(casesEnnemi?.get(entite.id) ? {
                          '--case-essai': casesEnnemi.get(entite.id),
                          '--case-col': casesVisuellesEnnemi?.get(entite.id) ?? ((casesEnnemi.get(entite.id) - 1) % RPG_LIGNES_CASES) + 1,
                          '--largeur-visuelle': 6 * largeurEntite(entite),
                        } : {}),
                      }}
                    >
                      {carte}
                      <button
                        type="button"
                        className="rpg-card-stack__count"
                        onClick={() => basculerPile(cle)}
                        aria-label={`Déplier les ${pile.entites.length} ${nom} identiques`}
                      >
                        ×{pile.entites.length}
                      </button>
                    </span>
                  );
                })}
              </Fragment>
            );
          }) : null}
        </div>
        {rendreSitesLateraux('joueur', sitesJoueur)}
        <div className="card-row card-row--equipe" aria-label="Votre champ de bataille"
          data-lignes={lignesActives(duel) ? 'true' : undefined}
          data-tutorial-target={cibleTutoriel('player-field') ? 'player-field' : undefined}>
          {duel.modeMana === RPG_MODE_MANA_ESSAI && (
            <CreatureSlots
              duel={duel}
              camp={duel.joueur}
              cote="joueur"
              maximum={champMax(duel)}
              deuxLignes={lignesActives(duel)}
              choixEmplacement={Boolean(poseEnCours || activationFaille)}
              choixLigneAutomatique={Boolean(activationFaille)}
              casesPoseLegales={activationFaille ? [...(idsCiblesActivation ?? [])].map(id => Number(id.slice(7))) : poseEnCours ? casesLibresJoueur(cardById(poseEnCours.carteId)) : null}
              ligneChoisissable={poseEnCours ? ligneChoisissable(poseEnCours.carteId) : null}
              nomCartePose={activationFaille ? 'le Capitaine — téléportation' : poseEnCours ? cardById(poseEnCours.carteId)?.name ?? null : null}
              onChoisirEmplacement={activationFaille ? (index) => { const sourceId = activationEnCours; setActivationEnCours(null); executerActivation(sourceId, `faille:${index}`); } : choisirEmplacement}
              emplacementSurvole={emplacementSurvole}
              zoneSort={campZoneSortPermis('joueur') ? { cases: casesZoneSort('joueur') } : null}
              onChoisirZone={campZoneSortPermis('joueur') ? (index) => choisirZoneSort('joueur', index) : null}
            />
          )}
          {repereRangee('joueur', casesVisuellesJoueur)}
          {campJoueur.piles.length ? campJoueur.piles.map((pile) => {
            const cle = clePile('joueur', pile);
            const deployee = pileDeployee('joueur', pile);
            const affichees = deployee ? pile.entites : [teteDePile('joueur', pile)];
            const nom = cardById(pile.carteId)?.name ?? 'ces créatures';
            return (
              <Fragment key={clePileRendu(pile)}>
                {deployee && pile.entites.length > 1 && (
                  <button
                    type="button"
                    className="rpg-card-stack__toggle"
                    onClick={() => basculerPile(cle)}
                    aria-label={`Replier les ${pile.entites.length} ${nom} identiques`}
                  >
                    ×{pile.entites.length}
                  </button>
                )}
                {affichees.map((entite) => {
                  const i = campJoueur.indexParId.get(entite.id) ?? 0;
                  // Symétriquement : une créature du sorcier qui a percé se
                  // dessine chez nous.
                  const proprietaire = campDeLaCreature(duel, entite) ?? 'joueur';
                  const coteCarte = proprietaire === 'joueur' ? 'joueur' : 'ennemi';
                  const carte = (
                    <TableCard
                      atterrie={vientDeVoler('joueur', entite)}
                      key={entite.id}
                      entite={entite}
                      armeFx={armesAjoutees[`${proprietaire}:${entite.id}`]}
                      armeDepartFx={armesRetirees[`${proprietaire}:${entite.id}`] ?? (!deployee ? pile.entites.map((membre) => armesRetirees[`${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`]).find(Boolean) : null)}
                      envolTransitionFx={effetsEnvol[`${proprietaire}:${entite.id}`] ?? (!deployee ? pile.entites.map((membre) => effetsEnvol[`${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`]).find(Boolean) : null)}
                      ticsAfflictionsFx={deployee ? ticsAfflictions[`${proprietaire}:${entite.id}`] : ticsPourPile(ticsAfflictions, pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      signauxTexte={rpgSignauxTexte(duel, deployee ? [`${proprietaire}:${entite.id}`] : pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      defenseVisuelleFx={deployee ? defenseVisuelle[`${proprietaire}:${entite.id}`] : defenseVisuellePourPile(defenseVisuelle, pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      retourTenaciteFx={deployee ? retoursTenaciteFx[`${proprietaire}:${entite.id}`] : retourTenacitePourPile(retoursTenaciteFx, pile.entites.map((membre) => `${campDeLaCreature(duel, membre) ?? proprietaire}:${membre.id}`))}
                      cote={coteCarte}
                      playerTurn={tourDuJoueur && !attaqueJouee && !vainqueur}
                      attractionDefenseur={attractions.get(`${proprietaire}:${entite.id}`)}
                      lienActif={lienActifSurTable(entite, 'joueur')}
                      caseEssai={casesJoueur?.get(entite.id) ?? null}
                      caseVisuelle={casesVisuellesJoueur?.get(entite.id) ?? null}
                      pretAAgir={pretAAgir(entite, proprietaire)}
                      active={attaquants.includes(entite.id) || Boolean(reponseApresBlocage && combatEntrant?.attaquants.includes(entite.id))}
                      selected={sacrificesChoisis.includes(entite.id) || attaquants.includes(entite.id) || Boolean(reponseApresBlocage && combatEntrant?.attaquants.includes(entite.id))}
                      // En combat individuel, choisir la créature n'annonce rien :
                      // la lueur rouge et l'inclinaison attendent la cible
                      // désignée (`lancerAttaque`), sinon un simple pas ferait
                      // croire à une attaque engagée.
                      declaredAttacker={Boolean((phase && attaquants.includes(entite.id) && (combatCollectif || ciblesAttaque[entite.id]))
                        || (reponseApresBlocage && combatEntrant?.attaquants.includes(entite.id)))}
                      spellTarget={Boolean(sortJoue?.cible.targetIds.includes(entite.id)) || idsVisesParAnnonce.has(entite.id) || idsCiblesBoualem.has(entite.id) || idsCiblesDestruction.has(entite.id) || Boolean(!combatCollectif && combatEntrant?.cibleIndividuelle?.cibleId === entite.id)}
                      blocking={bloqueursSelectionnes.has(entite.id)}
                      selectedBlocker={bloqueurSelectionne === entite.id}
                      coupRapideCible={Object.values(combatEntrant?.ciblesAttaque ?? {}).includes(entite.id)}
                      canTarget={ciblableAlliee(entite)}
                      sacrificeEnAnimation={Boolean(sacrificeFx?.victimes.some(v => v.entityId === entite.id))}
                      sacrificeTarget={Boolean(sacrificeEnCours && !entite.attaquee && cardById(entite.carteId)?.kind !== 'site')}
                      activationDispo={Boolean(monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours
                        && !combatEntrant && !reponseActive
                        && (activationEnCours === entite.id || rpgPeutActiverCapacite(duel, 'joueur', entite.id)))}
                      actionsArme={actionsArmePourCreature(entite)}
                      onActiver={() => { consommerMenuActions(entite.id); activerCapacite(entite); }}
                      evolution={proprietaire === 'joueur' && cardById(entite.carteId)?.kind !== 'site' ? evolutionsCreature(entite) : null}
                      onDefendre={monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive && proprietaire === 'joueur' && cardById(entite.carteId)?.kind !== 'site' ? () => defendreCreature(entite) : null}
                      defensePossible={rpgPeutDefendre(duel, 'joueur', entite.id)}
                      onEnvoyerCimetiere={monTour && !phase && !cibleEnCours && !cibleAttaqueEnCours && !combatEntrant && !reponseActive && proprietaire === 'joueur' && cardById(entite.carteId)?.kind === 'site' ? () => envoyerSiteCimetiere(entite) : null}
                      effetMenuOuvert={menuEffetEntiteId === entite.id}
                      onFermerMenuEffet={() => setMenuEffetEntiteId(null)}
                      apresCombat={apresCombatDe(entite.id)}
                      glisseAttaque={proprietaire === 'joueur' && peutGlisserAttaque(entite)}
                      canDragBlocker={Boolean(combatCollectif && reponseActive && !reponseApresBlocage && bloqueursDisponibles.some((bloqueur) => bloqueur.id === entite.id))}
                      draggedBlocker={bloqueurGlisse === entite.id}
                      onStartBlockerDrag={commencerGlisserBloqueur}
                      onEndBlockerDrag={terminerGlisserBloqueur}
                      actionFx={animationsEntites[entite.id]}
                      effetNefaste={effetsNefastes[entite.id] ?? (!deployee ? pile.entites.map((membre) => effetsNefastes[membre.id]).find(Boolean) : null)}
                      soin={soinDeCarte(entite, pile, deployee)}
                      miss={missDeCarte(entite, pile, deployee)}
                      critiqueFx={critiqueDeCarte(entite, pile, deployee)}
                      bouclierFx={bouclierDeCarte(entite, pile, deployee)}
                      engagementManaDispo={!modePvp && monTour
                        && rpgPeutEngagerPourMana(duel, 'joueur', entite.id)}
                      onEngagerMana={() => engagerPourMana(entite)}
                      onInspectWeapon={(arme, event) => {
                        // Brise-lame vise le porteur : cliquer l'arme désigne
                        // aussi ce porteur, sans changer les règles du sort.
                        if (cibleEnCours && carteCiblee?.effet?.type === 'destruction-arme') {
                          if (proprietaire === 'joueur') cliquerCreatureJoueur(entite);
                          else cliquerCreatureEnnemie(entite);
                          return;
                        }
                        carteSourceApercuRef.current = event.currentTarget;
                        ouvrirApercuCatalogue(arme, { surface: 'LE SABLIER' });
                      }}
                      onHoverCard={afficherApercuSurvol}
                      onLeaveHoverCard={quitterCarteSurvol}
                      ascensionSelection={selectionAscension.pourCreature(duel, 'joueur', entite, reserveAscensionDisponible)}
                      onClick={() => (proprietaire === 'joueur' ? cliquerCreatureJoueur(entite) : cliquerCreatureEnnemie(entite))}
                    />
                  );
                  if (deployee || pile.entites.length < 2) {
                    return carte;
                  }
                  return (
                    <span
                      className="rpg-card-stack"
                      key={entite.id}
                      data-entites-pile={pile.entites.map((membre) => membre.id).join(' ')}
                      data-ligne={casesJoueur ? (casesJoueur.get(entite.id) ? ligneDeCase(casesJoueur.get(entite.id) - 1) : ligneDePose()) : undefined}
                      style={{
                        ...cardFrameStyle(cardById(pile.carteId)),
                        ...(casesJoueur?.get(entite.id) ? {
                          '--case-essai': casesJoueur.get(entite.id),
                          '--case-col': casesVisuellesJoueur?.get(entite.id) ?? ((casesJoueur.get(entite.id) - 1) % RPG_LIGNES_CASES) + 1,
                          '--largeur-visuelle': 6 * largeurEntite(entite),
                        } : {}),
                      }}
                    >
                      {carte}
                      <button
                        type="button"
                        className="rpg-card-stack__count"
                        onClick={() => basculerPile(cle)}
                        aria-label={`Déplier les ${pile.entites.length} ${nom} identiques`}
                      >
                        ×{pile.entites.length}
                      </button>
                    </span>
                  );
                })}
              </Fragment>
            );
          }) : null}
        </div>

        <RpgReponsesSurPlateau surfaceRef={tableRef}
          entites={!apercuAnnonceOuvert && !selectionAscension.rituel ? reponsesSurPlateau.filter(e => !cardById(e.carteId)?.activation?.reponseAttaque) : []}
          onActiver={fenetreEffetCreature ? contrerEffetCreature : activerEffetReponseAnnonce} />

        {slashesContreAttaque.map((effet) => (
          <span
            key={effet.id}
            className="rpg-counterattack-slashes"
            aria-hidden="true"
            style={{
              left: `${effet.left}px`,
              top: `${effet.top}px`,
              width: `${effet.width}px`,
              height: `${effet.height}px`,
              '--rpg-slash-epaisseur': `${Math.max(3, Math.min(effet.width, effet.height) * 0.045)}px`,
            }}
          >
            <i className="rpg-counterattack-slashes__slash rpg-counterattack-slashes__slash--a" />
            <i className="rpg-counterattack-slashes__slash rpg-counterattack-slashes__slash--b" />
          </span>
        ))}

        {Object.entries(missVisibles).map(([id, effet]) => {
          const encorePresent = [...duel.joueur.creatures, ...duel.sorcier.creatures].some((entite) => entite.id === id);
          const position = effet.position;
          if (encorePresent || !position) return null;
          return <span className="rpg-miss-disparue" key={`${id}-${effet.token}`} style={{ left: position.left, top: position.top, width: position.width, height: position.height }}><RpgMissVisuel /></span>;
        })}

        {Object.entries(critiquesVisibles).map(([id, effet]) => {
          const encorePresent = [...duel.joueur.creatures, ...duel.sorcier.creatures].some((entite) => entite.id === id);
          const position = effet.position;
          if (encorePresent || !position) return null;
          return <span className="rpg-critique-disparue" key={`${id}-${effet.token}`} style={{ left: position.left, top: position.top, width: position.width, height: position.height }}><RpgCritiqueVisuel /></span>;
        })}

        {cartesEnDestruction.map((effet) => (
          <FantomeCarteDetruite
            key={effet.effectId}
            effet={effet}
            effetNefaste={effetsNefastes[effet.entityId]}
            tableRef={tableRef}
            onTermine={(effectId) => setCartesEnDestruction((current) => current
              .filter((autre) => autre.effectId !== effectId))}
          />
        ))}

        {/* Braise : la roue de feu tourne autour de la créature brûlée. */}
        {rouesFeu.map((effet) => (
          <RoueDeFeu
            key={effet.effectId}
            effet={effet}
            onTermine={(effectId) => setRouesFeu((current) => current.filter((autre) => autre.effectId !== effectId))}
          />
        ))}

        {/* Le tonnerre de toutes les cartes de foudre. */}
        {tonnerres.map((effet) => <RpgTonnerre key={`tonnerre-${effet.id}`} effet={effet} />)}
        {glitchsArrivee.map(effet => <RpgGlitchArrivee key={`glitch-${effet.id}`} effet={effet} />)}

        {/* Renvoi ou exil : le tourbillon ou le trou noir se referme sur l'ancienne place. */}
        {tourbillonsEau.map((effet) => (
          <TourbillonEau
            key={effet.effectId}
            effet={effet}
            effetNefaste={effetsNefastes[effet.entityId]}
            onTermine={(effectId) => setTourbillonsEau((current) => current.filter((autre) => autre.effectId !== effectId))}
          />
        ))}

        {/* Sable de zone : le mur de poussière descend sur tout un côté du
            plateau, de la carte au décor. */}
        {tempetesSableZone.map((effet) => (
          <TempeteSableZone
            key={effet.effectId}
            effet={effet}
            onTermine={(effectId) => setTempetesSableZone((current) => current.filter((autre) => autre.effectId !== effectId))}
          />
        ))}

        {/* Sable d'une carte : la lame de poussière descend sur la créature frappée. */}
        {tempetesSable.map((effet) => (
          <TempeteSable
            key={effet.effectId}
            effet={effet}
            onTermine={(effectId) => setTempetesSable((current) => current.filter((autre) => autre.effectId !== effectId))}
          />
        ))}

        {/* Gel de masse : Verglas / Brume / Blizzard / Géant — tempête qui couvre le plateau. */}
        {gelMasseFx && (
          <RpgMassFreezeFx effet={gelMasseFx} />
        )}

        {/* Ténèbres : la balance des Heures s'incline du côté qui perd des PV. */}
        {balancesTenebres.map((effet) => (
          <BalanceTenebres
            key={effet.effectId}
            effet={effet}
            onTermine={(effectId) => setBalancesTenebres((current) => current.filter((autre) => autre.effectId !== effectId))}
          />
        ))}

        {poidsVisibles.map((impact) => <RpgPoidsCoups key={impact.token} impact={impact} surfaceRef={tableRef} />)}
        {/* Même cinématique de contact que le MOBA, dans le repère de la table. */}
        {impactsCombatClassique.map((impact) => impact.positions && <Fragment key={impact.token}>
          {impact.choc && <span className="moba__exchange-clash rpg-classique-exchange-clash" aria-hidden="true" style={{ left: impact.choc.x, top: impact.choc.y }}><i /><i /></span>}
          <svg className={`moba__impact-cinema rpg-classique-impact-cinema${impact.tirCible ? ' is-targeted' : ''}`} viewBox={`0 0 ${impact.positions.width} ${impact.positions.height}`} preserveAspectRatio="none" aria-hidden="true">
            {impact.source && impact.destination && <>
              <circle className="moba__impact-source" cx={impact.source.x} cy={impact.source.y} r="17" />
              {!impact.tirCible && !impact.cibleAvatar && <line className="moba__impact-trail" x1={impact.source.x} y1={impact.source.y} x2={impact.destination.x} y2={impact.destination.y} pathLength="1" />}
            </>}
            {impact.impacts.map((marque, index) => marque.point && <g key={`${marque.id}-${index}`} className={`moba__impact-mark${marque.critique ? ' is-critical' : ''}`} transform={`translate(${marque.point.x} ${marque.point.y})`}>
              <ellipse className="rpg-impact-ombre" cy="18" rx="37" ry="11" />
              <ellipse className="rpg-impact-onde" cy="18" rx="37" ry="11" />
              <circle className="moba__impact-burst" r="22" />
              <text className="moba__impact-number" x={marque.decalageX || undefined} y={marque.chiffreDessous ? 50 : -18} textAnchor="middle">−{marque.montant}</text>
            </g>)}
          </svg>
        </Fragment>)}
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">{impactsCombatClassique.map((impact) => impact.annonce).filter(Boolean).join(' ; ')}</p>

        {sortsZoneVisibles.map(effet => <RpgSortZoneFx key={effet.id} effet={effet} />)}
        {coupsVisibles.map((effet) => <RpgCoups key={effet.id} effet={effet} />)}
        {mortsVisibles.map((effet) => <RpgMorts key={effet.id} effet={effet} />)}

        {attenteCoupFinal > 0 && <RpgCoupFinal key={coupFinal.token} coup={coupFinal} surfaceRef={tableRef} />}
        <RpgFailleSpatiale duel={duel} surfaceRef={tableRef} />
        <RpgCiblesAvantImpactOrbe attentes={impactOrbe.attentes} />
        {projectilesVisibles.map((tir) => <RpgProjectileCombat key={tir.id} tir={tir} />)}

        {/* Ténèbres : le fil de sable du Tribut, de la créature à la plaque qui paye. */}
        {filsTribut.map((effet) => (
          <TributFil key={effet.effectId} effet={effet} />
        ))}

        {/* Ligne de charge : le trait de sable qui annonce chaque attaque avant le bond. */}
        {lignesCharge.map((effet) => (
          <LigneCharge key={effet.effectId} effet={effet} />
        ))}

        {/* Déchirement du sacrifice : la carte désignée se fend en deux
            moitiés à son emplacement, AVANT que la nouvelle créature ne soit
            posée à sa place (`dechirerEtPoser` enchaîne les deux temps). */}
        {sacrificeFx?.phase !== 'vol' && sacrificeFx?.victimes.map((victime) => (
          <div
            key={victime.effectId}
            className={`rpg-card-tear-fx ${cardFrameClass(cardById(victime.cardId))} ${cardMotifClass(cardById(victime.cardId))}`}
            data-rpg-tear-id={victime.entityId}
            data-sacrifice-fx="dechirement"
            role="status"
            aria-label={`${victime.name} se déchire : sacrifice en cours.`}
            style={{
              ...cardFrameStyle(cardById(victime.cardId)),
              left: `${victime.left}px`,
              top: `${victime.top}px`,
              width: `${victime.width}px`,
              height: `${victime.height}px`,
              '--rpg-fx-rotation': `${victime.angle}rad`,
              '--rpg-sacrifice-retard': `${SACRIFICE_ANIMATION.retardDechirement}ms`,
              '--rpg-sacrifice-dechirement': `${SACRIFICE_ANIMATION.dechirement}ms`,
            }}
          >
            <span className="rpg-card-tear-fx__half rpg-card-tear-fx__half--gauche" aria-hidden="true">
              <img src={cardArt(victime.cardId)} alt="" />
            </span>
            <span className="rpg-card-tear-fx__half rpg-card-tear-fx__half--droite" aria-hidden="true">
              <img src={cardArt(victime.cardId)} alt="" />
            </span>
            <b aria-hidden="true">{victime.name}</b>
          </div>
        ))}

        {/* Cercle magique du sacrifice : runes et halo au pied de la créature
            sacrifiée, le temps de la déchirure. */}
        {sacrificeFx?.phase !== 'vol' && sacrificeFx?.victimes.map((victime) => (
          <CercleMagique
            key={victime.effectId}
            onTermine={terminerCercleSacrifice}
            effet={{
              entityId: victime.entityId,
              effectId: victime.effectId,
              left: victime.left,
              top: victime.top,
              width: victime.width,
              height: victime.height,
              angle: victime.angle,
            }}
          />
        ))}

        {duel.modeMana === RPG_MODE_MANA_ESSAI ? (
          null
        ) : (
        <div className="rpg-terrains rpg-terrains--joueur" aria-label="Vos terrains : ils ne produisent plus de mana">
          {groupTerrainStacks(duel.joueur.terrains).map((groupe) => {
            const terrain = groupe.terrain;
            const carte = cardById(terrain.carteId);
            const couleursProduites = terrainManaColors(terrain.carteId);
            const terrainInactif = true;
            const choixOuvert = terrainManaChoix?.terrainId === terrain.id;
            return (
              <button
                key={groupe.carteId}
                type="button"
                className={`rpg-terrain rpg-terrain-stack${groupe.count > 1 ? ' is-stacked' : ''}${groupe.tapped > 0 && groupe.available > 0 ? ' is-partially-tapped' : ''} rpg-terrain--joueur rpg-terrain--type-terrain rpg-terrain--elem-${carte?.element ?? 'sable'} ${cardFrameClass(carte)} ${cardMotifClass(carte)}${groupe.available === 0 && groupe.tapped > 0 ? ' is-tapped' : ''}${couleursProduites.length > 1 ? ' is-flexible-mana' : ''}`}
                style={cardFrameStyle(carte)}
                data-card-id={terrain.carteId}
                data-terrain-id={terrain.id}
                data-terrain-count={groupe.count}
                data-available-count={groupe.available}
                data-tapped-count={groupe.tapped}
                data-mana-colors={couleursProduites.join(' ')}
                data-tutorial-target={tutorielActif && etapeTutorielId === 'mana' ? 'mana-terrain' : undefined}
                aria-disabled={terrainInactif}
                aria-haspopup={couleursProduites.length > 1 ? 'dialog' : undefined}
                aria-expanded={couleursProduites.length > 1 ? choixOuvert : undefined}
                aria-controls={couleursProduites.length > 1 ? 'rpg-terrain-mana-choice' : undefined}
                aria-label={`${carte?.name ?? 'Terrain'}, ${groupe.count} terrain${groupe.count > 1 ? 's' : ''}, ${groupe.available} disponible${groupe.available > 1 ? 's' : ''}, ${groupe.tapped} engagé${groupe.tapped > 1 ? 's' : ''}${terrainInactif ? ', ne produit plus de mana' : ''}`}
                onClick={(event) => {
                  if (!terrainInactif) demanderCouleurMana(event, terrain);
                }}
                onMouseEnter={(event) => afficherApercuSurvol(carte, event)}
                onMouseLeave={quitterCarteSurvol}
                onFocus={(event) => afficherApercuSurvol(carte, event)}
                onBlur={masquerApercuSurvol}
              >
                <img src={cardArt(terrain.carteId)} alt="" />
                <RpgCadreCarte carte={carte} table />
                {groupe.count > 1 && <span className="rpg-terrain-stack__count" aria-hidden="true">×{groupe.count}</span>}
                {groupe.count > 1 && groupe.tapped > 0 && (
                  <span className="rpg-terrain-stack__engagement" aria-hidden="true">↻{groupe.tapped}</span>
                )}
              </button>
            );
          })}
        </div>
        )}
        {terrainManaChoix && (
          <div
            id="rpg-terrain-mana-choice"
            className="rpg-terrain-mana-choice"
            role="dialog"
            aria-label={`Choisir le mana produit par ${terrainManaChoix.nom}`}
            style={{ left: `${terrainManaChoix.left}px`, top: `${terrainManaChoix.top}px` }}
          >
            <strong>{terrainManaChoix.nom} · choisir un mana</strong>
            <div className="rpg-terrain-mana-choice__options">
              {terrainManaChoix.couleurs.map((couleur, index) => (
                <button
                  key={couleur}
                  type="button"
                  autoFocus={index === 0}
                  className={`rpg-terrain-mana-choice__option rpg-terrain-mana-choice__option--${couleur}`}
                  onClick={() => {
                    const terrainId = terrainManaChoix.terrainId;
                    setTerrainManaChoix(null);
                    engager(terrainId, couleur);
                  }}
                >
                  <i aria-hidden="true">{ELEMENT_GLYPHS[couleur] ?? '◇'}</i>{couleurLabel(couleur)}
                </button>
              ))}
            </div>
            <button type="button" className="rpg-terrain-mana-choice__cancel" onClick={() => setTerrainManaChoix(null)}>Annuler</button>
          </div>
        )}

        <ZoneReserveAscension duel={duel} cote="joueur" className="rpg-ascension-placement rpg-ascension-placement--joueur" ouverte={reserveAscensionOuverte === 'joueur' && !selectionAscension.rituel} disponible={reserveAscensionDisponible} onOpen={ouvrirReserveAscension} />
        <div className="rpg-card-piles rpg-card-piles--player" aria-label="Vos zones de cartes">
          <CardPile
            count={duel.joueur.cimetiere.length}
            label="Cimetière"
            variant="graveyard"
            cartes={duel.joueur.cimetiere}
            topCard={duel.joueur.cimetiere.at(-1)}
            onHoverCard={afficherApercuSurvol}
            onLeaveHoverCard={quitterCarteSurvol}
            onClick={() => ouvrirCimetiere('joueur')}
          />
          <CardPile count={nbDeckJoueur} label="Paquet" variant="deck" drawing={piochesJoueur.length > 0} drawToken={tokenPiocheJoueur} />
        </div>

        <div role="group" aria-label={`${nomJoueurAffiche} : ${duel.joueur.pv} points de vie, ${duel.joueur.or ?? 0} pièces d’or, prochain tour : +${rpgProchainRevenuOr(duel)} or, sources actives incluses, ${nbDeckJoueur} cartes dans le paquet, ${duel.joueur.cimetiere.length} au cimetière${duel.joueur.bouclier ? `, ${duel.joueur.bouclier} de bouclier` : ''}`}
          className={`rpg-wizard-plate rpg-wizard-plate--joueur${inviteActionJoueur?.ciblageVisuel && inviteActionJoueur.action ? ' is-ciblable' : ''}${sortJoue?.cible.targetPlate === 'joueur' || annonceViseVotrePlate ? ' is-spell-target' : ''}${classeSoinPlaque(soinJoueur)}`} title="Vous"
          data-soin={soinJoueur ? soinJoueur.montant : undefined}
          data-tutorial-target={cibleTutoriel('player-health') ? 'player-health' : undefined}>
          <span className={`rpg-wizard-plate__avatar rpg-wizard-plate__avatar--joueur${eclatementPlateauJoueur ? ' is-eclatant' : ''}`} data-scene-avatar="joueur" aria-hidden="true">{!vainqueur && rpgVieCritique(duel.joueur.pv, duel.joueur.pvMax) && <span className="rpg-avatar-alerte-vie" />}<img src={avatarPlateauJoueur} alt="" />{eclatementPlateauJoueur && <RpgAvatarEclatement image={avatarPlateauJoueur} camp="joueur" replique={repliqueJoueur} retard={attenteCoupFinal} />}</span>
          <RpgGoldCounter cote="joueur" montant={duel.joueur.or ?? 0} label="Votre or" prochainRevenu={rpgProchainRevenuOr(duel)} /><span className="rpg-wizard-plate__profile-name">{nomJoueurAffiche}</span>
          <span className="rpg-wizard-plate__identity"><strong>{modePvp ? nomJoueurAffiche : 'VOUS'}</strong><small>{deckJoueurAffiche.name} · {deckColorGlyph(deckJoueurAffiche)} {deckColorLabel(deckJoueurAffiche)}</small></span>
          <RpgZonesMobile cimetiere={duel.joueur.cimetiere} deckCount={nbDeckJoueur} onOpenGraveyard={() => ouvrirCimetiere('joueur')} />
          <PlaqueVie
            pv={duel.joueur.pv}
            pvMax={duel.joueur.pvMax}
            danger={!vainqueur && rpgVieCritique(duel.joueur.pv, duel.joueur.pvMax)}
            bouclier={duel.joueur.bouclier}
            soin={soinJoueur}
            base={RPG_PV_JOUEUR}
          />

          <span className="rpg-wizard-plate__zones"><span className="rpg-wizard-plate__zone">Main · {duel.joueur.main.length}</span><span className="rpg-mobile-zones"><span className="rpg-wizard-plate__zone-sep"> · </span><span className="rpg-wizard-plate__zone">Paquet {nbDeckJoueur}</span><span className="rpg-wizard-plate__zone-sep"> · </span><span className="rpg-wizard-plate__zone">Cimetière {duel.joueur.cimetiere.length}<RpgBrumeCimetiere cartes={duel.joueur.cimetiere} /></span></span></span>
          {soinJoueur && <EclatSoin key={soinJoueur.token} />}
          {inviteActionJoueur?.ciblageVisuel && inviteActionJoueur.action && <button type="button" className="rpg-wizard-plate__cible-soin" aria-label={inviteActionJoueur.action.label} title={inviteActionJoueur.action.label} onClick={inviteActionJoueur.action.onClick}><span aria-hidden="true">✚</span></button>}
        </div>
        <div className="rpg-table-zones rpg-table-zones--joueur" role="group" aria-label={`Vos zones : main ${duel.joueur.main.length}, paquet ${nbDeckJoueur}, cimetière ${duel.joueur.cimetiere.length}`}>
          <span className="rpg-table-zones__item">Main <b>{duel.joueur.main.length}</b></span>
          <span className="rpg-table-zones__item"><span className="rpg-table-zones__long">Paquet</span><span className="rpg-table-zones__court" aria-hidden="true">Paq</span> <b>{nbDeckJoueur}</b></span>
          <span className="rpg-table-zones__item"><span className="rpg-table-zones__long">Cimetière</span><span className="rpg-table-zones__court" aria-hidden="true">Cim</span> <b>{duel.joueur.cimetiere.length}</b></span>
        </div>

        <div className="rpg-bottombar" inert={selectionAscension.rituel ? true : undefined}>
          <div className="rpg-console-log" aria-live="polite">
            <div className="rpg-console-log__header">&gt; Journal du duel</div>
            <ol className="rpg-log">
              {duel.log.slice(-8).map((line, index, arr) => (
                <li
                  key={`${duel.log.length - arr.length + index}-${line}`}
                  className={`rpg-log__line${index === arr.length - 1 ? ' is-latest' : ''}`}
                >
                  {index === arr.length - 1 ? '▶ ' : '· '}{line}
                </li>
              ))}
            </ol>
          </div>
          <RpgReponseAttaque duel={duel} sources={reponsesSurPlateau.filter(e => cardById(e.carteId)?.activation?.reponseAttaque)} onActiver={activerEffetReponseAnnonce} onPasser={resoudreCombat} />
          <div className="rpg-actions">
            {!vainqueur && phase && combatCollectif && (
              <p className="rpg-actions__hint is-attack" role="status">Sélectionnez vos attaquants, puis confirmez l’attaque.</p>
            )}
            {!vainqueur && combatEntrant && !resolutionAttaqueAutomatique && (
              <p className="rpg-actions__hint is-attack" role="status">{!combatCollectif && combatEntrant.cibleIndividuelle ? 'Attaque en cours — résolvez quand vous êtes prêt.' : combatEntrant.coteAttaquant === 'joueur' ? 'Bloqueurs adverses assignés — résolvez le combat.' : combatEntrant.blocagesDeclares ? 'Bloqueurs déclarés — résolvez le combat.' : 'Déclarez vos bloqueurs, puis confirmez.'}</p>
            )}
            {!vainqueur && cibleEnCours && (
              <p className="rpg-actions__hint is-target" role="status">Choisissez une cible sur le plateau.</p>
            )}
            {!modePvp && combatEntrant?.coteAttaquant === 'joueur' && apercuBlocages.some((echange) => echange.bloqueurs.length > 1) && (
              <details className="rpg-repartition-menu">
                <summary>Répartition</summary>
                <div className="rpg-repartition-menu__contenu">
                  {apercuBlocages.filter((echange) => echange.bloqueurs.length > 1).map((echange) => (
                    <div className="rpg-repartition-choix" key={echange.id} role="group" aria-label={`Répartition de ${echange.attaquant}`}>
                      <strong>{echange.attaquant}</strong>
                      <button type="button" aria-pressed={!combatEntrant.prioritesRepartition?.[echange.id]} onClick={() => setCombatEntrant((courant) => courant && ({ ...courant, prioritesRepartition: { ...courant.prioritesRepartition, [echange.id]: null } }))}>Équilibrer</button>
                      {echange.bloqueurs.map((bloqueur) => (
                        <button type="button" key={bloqueur.id} aria-pressed={combatEntrant.prioritesRepartition?.[echange.id] === bloqueur.id} onClick={() => setCombatEntrant((courant) => courant && ({ ...courant, prioritesRepartition: { ...courant.prioritesRepartition, [echange.id]: bloqueur.id } }))}>Tout sur {bloqueur.nom}</button>
                      ))}
                    </div>
                  ))}
                </div>
              </details>
            )}
            <div className="rpg-actions__row">
              <div className="rpg-actions__combat" role="group" aria-label="Actions de combat">
                {phase && (
                  <>
                    {combatCollectif && <button type="button" className="rpg-btn rpg-btn--attaque rpg-btn--confirmer-attaque"
                      data-tutorial-target={cibleTutoriel('confirm-attack') ? 'confirm-attack' : undefined}
                      data-key-hint="Espace"
                      data-attaque-totale={puissanceAttaquants > 0 ? puissanceAttaquants : undefined}
                      data-attaque-letale={menaceLetaleActive ? 'true' : undefined}
                      title={attaqueCibleeSansCibleLegale ? 'Aucune cible légale : retirez cet attaquant' : cibleAttaqueEnCours ? 'Choisissez une créature adverse pour chaque Attaque ciblée' : puissanceAttaquants > 0 ? `Puissance totale : ${puissanceAttaquants} ATQ ; jusqu’à ${puissanceDirecte} sur le sorcier avant blocages${menaceLetaleActive ? ' (létal potentiel)' : ''} · Raccourci : Espace` : 'Raccourci clavier : Espace'}
                      disabled={!attaquants.length || Boolean(cibleAttaqueEnCours) || attaqueCibleeSansCibleLegale} onClick={() => lancerAttaque()}>
                      <CombatActionIcon type="confirm" /> Confirmer l’attaque ({attaquants.length})
                    </button>}
                  </>
                )}
                {combatEntrant && !resolutionAttaqueAutomatique && (
                  <button
                    type="button"
                    className="rpg-btn rpg-btn--attaque rpg-btn--resolve-combat"
                    data-tutorial-target={cibleTutoriel('resolve-combat') ? 'resolve-combat' : undefined}
                    data-key-hint="Espace"
                    onClick={resoudreCombat}
                    disabled={combatCollectif ? (!combatEntrant.blocagesDeclares && (!repartitionValide || !blocageForceValide)) : Boolean(duel.arriveeEnAttente || duel.effetCreatureEnAttente || duel.destructionsEnAttente?.length || duel.siteEnAttente || duel.boualemEnAttente || duel.defausseEnAttente)}
                    title={!blocageForceValide
                      ? 'Blocage forcé : assignez chaque créature marquée à un attaquant qu’elle peut légalement bloquer'
                      : 'Raccourci clavier : Espace'}
                  >
                    {!combatCollectif && combatEntrant.cibleIndividuelle ? '⚔ Résoudre l’attaque' : combatEntrant.coteAttaquant === 'joueur' ? '✓ Accepter les blocages' : combatEntrant.blocagesDeclares ? '⚔ Résoudre le combat' : '✓ Déclarer les bloqueurs'}
                  </button>
                )}
                {cibleEnCours && duel.arriveeEnAttente?.cote === 'joueur' && !attenteSiteBimini && !duel.arriveeEnAttente.retour && (
                  <button type="button" className="rpg-btn rpg-btn--ghost" onClick={() => {
                    // Une créature déjà posée reste en jeu : seul son effet
                    // d’arrivée renonce à sa cible, sans annuler la pose.
                    setCibleEnCours(null);
                    carteCibleeHandIndexRef.current = null;
                    if (duel.arriveeEnAttente?.cote === 'joueur') {
                      duel.arriveeEnAttente = null;
                      if (modePvp) void envoyerIntentionPvp({ type: 'renoncer-arrivee' });
                    }
                    force();
                  }}>
                    Renoncer à la cible
                  </button>
                )}
                {duel.magieGratuite?.cote === 'joueur' && !cibleEnCours && (
                  <button type="button" className="rpg-btn rpg-btn--ghost" onClick={() => {
                    // Renoncer à la faveur du Kraken : l'attente se referme,
                    // la main redevient ordinaire.
                    duel.magieGratuite = null;
                    if (modePvp) void envoyerIntentionPvp({ type: 'renoncer-magie-gratuite' });
                    jouerSfx('annuler');
                    force();
                  }}>
                    Renoncer à la magie gratuite
                  </button>
                )}
                {sacrificeEnCours && (
                  <button
                    type="button"
                    className="rpg-btn rpg-btn--ghost rpg-btn--sacrifice-cancel"
                    onClick={() => {
                      setSacrificeEnCours(null);
                      setSacrificesChoisis([]);
                      jouerSfx('annuler');
                      force();
                    }}
                  >
                    Renoncer
                  </button>
                )}

              </div>
            </div>
            {fenetreSort && !apercuAnnonceOuvert && !carteEnVol && (
              <div
                className={`rpg-annonce-sort__compact${reponsesSurPlateau.length ? ' has-reponse-sur-plateau' : ''}`}
                role="group"
                aria-label={`Réponse à la carte annoncée : ${carteAnnoncee?.name ?? 'carte inconnue'}`}
              >
                <span className="rpg-annonce-sort__compact-label">
                  <span>En attente</span>
                  <b>{carteAnnoncee?.name ?? 'Carte annoncée'}</b>
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-annonce-sort__compact-preview"
                  aria-label={`Voir l’aperçu de ${carteAnnoncee?.name ?? 'la carte annoncée'}`}
                  ref={(bouton) => {
                    if (bouton && retourFocusAnnonceRef.current) {
                      retourFocusAnnonceRef.current = false;
                      bouton.focus({ preventScroll: true });
                    }
                  }}
                  onClick={rouvrirApercuAnnonce}
                >
                  Voir l’aperçu
                </button>
                <button
                  type="button"
                  className="rpg-btn rpg-annonce-sort__pass rpg-annonce-sort__compact-pass"
                  data-tutorial-target={cibleTutoriel('pass-annonce') ? 'pass-annonce' : undefined}
                  aria-label={`Laisser passer ${carteAnnoncee?.name ?? 'la carte annoncée'}`}
                  disabled={Boolean(tutorielActif && etapeTutoriel && etapeTutoriel.on !== 'annonce-passee')}
                  onClick={laisserPasser}
                >
                  <span aria-hidden="true">➜</span>
                  <span>Laisser passer</span>
                </button>
              </div>
            )}
            {fenetreEffetCreature && (
              <div className="rpg-annonce-sort__compact rpg-effet-creature" role="group"
                aria-label={`Effet de ${cardById(duel.effetCreatureEnAttente.carteId)?.name ?? 'créature'} : jouez une réponse ou passez`}>
                <span className="rpg-annonce-sort__compact-label">
                  <span>Effet de créature ciblé</span>
                  <b>{cardById(duel.effetCreatureEnAttente.carteId)?.name}{duel.effetCreatureEnAttente.cibleId ? ` → ${[...duel.joueur.creatures, ...duel.sorcier.creatures].find((entite) => entite.id === duel.effetCreatureEnAttente.cibleId)?.name ?? 'cible'}` : ''}</b>
                </span>
                <button type="button" className="rpg-btn rpg-annonce-sort__pass rpg-annonce-sort__compact-pass"
                  aria-label="Laisser passer l’effet de créature ciblé" disabled={Boolean(duel.arriveeEnAttente)}
                  onClick={passerEffetCreature}>
                  <span aria-hidden="true">➜</span><span>Passer</span>
                </button>
              </div>
            )}
            {/* Fin du tour du sorcier : même colonne d'actions que la réponse ci-dessus,
                au-dessus de la main — et non en tête de table, où le bloc tombait. */}
            {fenetreFinTour && (
              <div className="rpg-annonce-sort__compact rpg-fin-tour" role="group"
                aria-label="Fin du tour du sorcier : passez pour commencer votre tour">
                <span className="rpg-annonce-sort__compact-label">
                  <span>Fin du tour du sorcier</span>
                  <b>À vous ensuite</b>
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-annonce-sort__pass rpg-annonce-sort__compact-pass"
                  aria-label="Passer et commencer votre tour"
                  onClick={() => { jouerSfx('pass'); passerFinTourSorcier(); }}
                >
                  <span aria-hidden="true">➜</span>
                  <span>Passer</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {apercuAnnonceOuvert && (
          <section
            className={`rpg-annonce-sort${carteAnnoncee?.kind === 'magie' ? ' rpg-annonce-sort--magie' : ''}`}
            data-tutorial-target={cibleTutoriel('spell-announcement') ? 'spell-announcement' : undefined}
            role="status"
            aria-live="polite"
            aria-label={`Le sorcier annonce ${carteAnnoncee?.name ?? 'une carte'}${cibleAnnoncee ? `. Cible : ${cibleAnnoncee.nom}` : ''}.`}
          >
            <div className="rpg-annonce-sort__panel">
              <HoverCardPreview
                carte={carteAnnoncee}
                cible={cibleAnnoncee}
                variante="annonce"
                controls={(
                  <div className="rpg-annonce-sort__controls">
                    {!repondreAnnonceDesactive && rpgEffetsReponseDisponibles(duel, 'joueur').map((entite) => (
                      <button key={entite.id} type="button" className="rpg-btn rpg-annonce-sort__respond" onClick={() => activerEffetReponseAnnonce(entite.id)}>
                        Contrer avec {entite.name} — {cardById(entite.carteId)?.activation?.nom}
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`rpg-btn rpg-annonce-sort__respond${aReponseJouableEnMain ? ' is-response-available' : ''}`}
                      data-tutorial-target={cibleTutoriel('respond-annonce') ? 'respond-annonce' : undefined}
                      aria-label={`Répondre à ${carteAnnoncee?.name ?? 'la carte annoncée'}`}
                      disabled={repondreAnnonceDesactive}
                      autoFocus={focusAnnoncePossible && !repondreAnnonceDesactive}
                      onClick={repondreAAnnonce}
                    >
                      <span aria-hidden="true">✦</span>
                      <span>Répondre</span>
                    </button>
                    <button
                      type="button"
                      className="rpg-btn rpg-annonce-sort__pass"
                      data-tutorial-target={cibleTutoriel('pass-annonce') ? 'pass-annonce' : undefined}
                      aria-label={`Laisser passer ${carteAnnoncee?.name ?? 'la carte annoncée'}`}
                      disabled={passerAnnonceDesactive}
                      autoFocus={focusAnnoncePossible && repondreAnnonceDesactive && !passerAnnonceDesactive}
                      onClick={laisserPasser}
                    >
                      <span aria-hidden="true">➜</span>
                      <span>Laisser passer</span>
                    </button>
                  </div>
                )}
              />
            </div>
          </section>
        )}

        {/* Phases et commandes de tour réunies à droite du plateau. */}
        <div className="rpg-turn-rail" role="group" aria-label="Déroulé du tour" inert={selectionAscension.rituel ? true : undefined}>
          <div className={`rpg-turn-indicator ${classeIndicateurTour}`} role="status" aria-live="polite">
            <span className="rpg-turn-indicator__lamp" aria-hidden="true" />
            <strong>Tour {rpgNumeroTour(duel)} · {indicateurTour}</strong>
          </div>
          <PhaseTrack
            current={phaseDuelActive}
            jouees={(() => {
              const indexPhase = RPG_PHASE_STEPS.findIndex((step) => step.id === phaseDuelActive);
              return RPG_PHASE_STEPS
                .filter((_, i) => i < indexPhase)
                .map((step) => step.id)
                .filter((id) => id !== 'attaque' || attaqueJouee);
            })()}
          />
          <div className="rpg-actions__turn" role="group" aria-label="Actions de tour">
            {!phase && (combatCollectif || attaqueTousDisponible) && (
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn--attaque rpg-btn--attaque-tous${attaqueJouee ? ' is-jouee' : ''}`}
                    data-tutorial-target={cibleTutoriel('attack-all') ? 'attack-all' : undefined}
                    data-key-hint={attaqueJouee ? undefined : 'A'}
                    data-attaque-directe={!combatCollectif ? 'tous' : undefined}
                    data-attaque-totale={!attaqueJouee && puissancePrets > 0 ? puissancePrets : undefined}
                    title={attaqueJouee ? undefined : `Puissance prête : ${puissancePrets} ATQ · Raccourci : A${combatCollectif ? '' : ' · Cibles légales choisies automatiquement, Défenseurs prioritaires'}`}
                    disabled={!monTour || attaqueJouee || !prets.length || Boolean(combatEntrant) || Boolean(sacrificeEnCours) || defausseOuverte}
                    onClick={attaquerAvecTous}
                  >
                    <CombatActionIcon type="attack-all" /> {attaqueJouee ? 'Attaque jouée ce tour' : `Attaquer avec tous (${combatCollectif ? prets.length : vagueAttaqueTous.length})`}
                  </button>
            )}
            {annulationDisponible && monTour && !phase && !cibleEnCours && !combatEntrant && !defausseOuverte && (
              <button
                type="button"
                className="rpg-btn rpg-btn--undo"
                aria-label="Annuler la dernière action"
                data-key-hint="Z"
                title="Raccourci clavier : Z ou Ctrl+Z"
                onClick={annulerDerniereAction}
              >
                ↶ Annuler la dernière action
              </button>
            )}
            <button type="button" className={`rpg-btn rpg-btn--endturn${flipTourNeuf ? ' is-tour-neuf' : ''}`}
              data-tour-epuise={tourEpuise ? 'true' : undefined}
              data-tutorial-target={cibleTutoriel('end-turn') ? 'end-turn' : undefined}
              data-key-hint="Espace"
              title="Raccourci clavier : Espace"
              onClick={finDuTour}
              disabled={!monTour || phase || Boolean(cibleEnCours) || Boolean(combatEntrant) || Boolean(sacrificeEnCours) || choixManaEssaiOuvert}>
              <span className="rpg-btn--endturn__label">⧗ Fin du tour</span>
            </button>
          </div>
        </div>

        <div
          className={`rpg-hand-dock${etalVisible ? ' rpg-etal' : ''}${combatEntrant || fenetreSort || fenetreFinTour || fenetreEffetCreature ? ' is-open' : ''}`}
          aria-label={etalVisible ? 'Votre étal' : 'Votre main'}
          data-etal-cartes={etalVisible ? groupesMain.length : undefined}
          inert={apercuAnnonceOuvert || selectionAscension.rituel ? true : undefined}
          data-tutorial-target={cibleTutoriel('hand') ? 'hand' : undefined}
        >
          {etalVisible && <RpgEtalDecor niveau={etalAmeliorable ? rpgNiveauEtal(duel.joueur) : null} />}
          {zoneSortEnCours && (
            <div className={`rpg-zone-sort${zoneAncre ? ' is-ancree' : ''}`} role="group"
              aria-label={activationZoneSource ? 'Zone de la capacité' : 'Zone du sort'}>
              <span className="rpg-zone-sort__titre">{cardById(zoneSortEnCours)?.name ?? 'Sort de zone'}</span>
              <span className="rpg-zone-sort__libelle" aria-live="polite">
                {zoneAncre ? libelleZone(zoneAncre) : (zoneFormeCarte(zoneSortEnCours) === 'rangee' ? 'touchez une rangée' : 'touchez une case')}
              </span>
              <button type="button" className="rpg-zone-sort__valider" onClick={() => validerZoneSort()}>
                {boutonZoneSort}
              </button>
              <button type="button" className="rpg-zone-sort__annuler" onClick={annulerZoneSort}>
                Renoncer
              </button>
            </div>
          )}
          <div
            className={`rpg-hand${caleFantome ? ' is-main-impaire' : ''}`}
            style={{ '--hand-count': Math.max(1, groupesMain.length) }}
          >
            {caleFantome && <span className="rpg-hand__cale-fantome" aria-hidden="true" />}
            {groupesMain.map((groupe, position) => {
              const carteId = groupe.carteId;
              const i = groupe.indices[0];
              const exemplaires = groupe.indices.length;
              const carte = cardById(carteId);
              if (!carte) return null;
              // L'éventail : la carte connaît sa place dans la rangée — un
              // nombre signé, nul au centre — et son carré, qui donne la
              // descente en arc des bords. La feuille de style en fait un
              // angle, une ouverture et une inclinaison (voir « L'éventail de
              // la main » dans `rpg-battle.css`).
              const eventail = position - (groupesMain.length - 1) / 2;
              const estTerrain = carte.kind === 'terrain';
              const estCreature = carte.kind === 'creature' || carte.kind === 'hero';
              // Chaque sort porte le sceau de sa famille en bas de la face ;
              // les créatures se lisent à leurs statistiques.
              const familleSort = magieFamille(carte);
              const peutRepondre = reponseActive && carte.instant;
              // La même règle commande le halo, le clic et le glisser :
              // une carte allumée mais injouable enfermerait le joueur.
              const baseJouable = carteJouable(carte);
              const jouable = defausseOuverte || baseJouable;
              // Or uniquement pour une invocation spéciale réellement disponible,
              // pendant son tour, jamais pour une pose normale ou défausse.
              const embuscadeJouable = baseJouable && !groupe.enRenvoi && estCreature
                && rpgInvocationSpecialeSurSonTour(duel, 'joueur', carte);
              // L’or de rareté ne concerne plus les créatures ou héros ; une
              // invocation spéciale disponible garde son propre signal doré.
              const estMythique = cardRarityInfo(carte).key === 'mythique';
              const mythiqueJouable = baseJouable && estMythique && !estCreature;
              // La carte liée dont l'ancre mythique est en jeu : elle s'allume
              // d'une lueur dorée, pour que le joueur voie qu'elle est renforcée
              // AVANT de la jouer. Seulement si elle est JOUABLE maintenant —
              // un liseré d'or sur une carte éteinte promettrait une action
              // qu'on ne peut pas faire.
              const lienActifMain = baseJouable
                && Boolean(carte.lien)
                && lienSatisfait(carte, duel.joueur.creatures);
              const enVol = carteEnVol?.phase === 'flying'
                && carteEnVol.carteId === carteId
                && groupe.indices.includes(carteEnVol.handIndex);
              const piocheEnCours = enVol ? null
                : piochesJoueur.find((animation) => groupe.indices.includes(animation.handIndex));
              const styleVol = enVol ? styleDeVol(carteEnVol) : {};

              const contenu = (
                <>
                <button
                  type="button"
                  disabled={groupe.enRenvoi}
                  aria-disabled={!jouable && !poseEnCours && !cibleEnCours && !retourDeckEnCours ? true : undefined}
                  aria-description={!jouable ? raisonIndisponible(carte) ?? undefined : undefined}
                  aria-hidden={groupe.enRenvoi ? true : undefined}
                  draggable={jouable && !defausseOuverte && !groupe.enRenvoi}
                  onClick={() => cliquerCarteMain(carteId, i)}
                  aria-pressed={retourDeckEnCours ? (retourDeckChoisis.includes(`${carteId}#${i}`) || (carteId === retourDeckEnCours.carteId && groupe.indices.includes(retourDeckEnCours.handIndex))) : poseEnCours?.carteId === carteId && groupe.indices.includes(poseEnCours.handIndex) ? true : undefined}
                  onMouseEnter={(event) => afficherApercuSurvol(carte, event)}
                  onMouseLeave={quitterCarteSurvol}
                  onFocus={(event) => afficherApercuSurvol(carte, event)}
                  onBlur={masquerApercuSurvol}
                  onDragStart={(event) => commencerGlisserCarte(event, carte)}
                  onDragEnd={terminerGlisserCarte}
                  className={[
                    'rpg-hand__card rpg-hand__card--img',
                    // Renvoyée en main : sa place est gardée, mais elle ne
                    // reparaît qu'une fois le tourbillon refermé.
                    groupe.enRenvoi ? 'is-en-renvoi' : '',
                    estTerrain ? 'rpg-hand__card--terrain' : '',
                    `rpg-hand__card--type-${cardFrameType(carte)}`,
                    `rpg-hand__card--elem-${carte.element}`,
                    familleSort ? `rpg-hand__card--famille-${familleSort}` : '',
                    cardFrameClass(carte),
                    cardMotifClass(carte),
                    // La main reste une carte rectangulaire normale, avec ATQ à
                    // gauche et DÉF à droite ; le contour apparaît sur le plateau.
                    estCreature && estMythique ? 'is-mythique-creature' : '',
                    piocheEnCours ? 'rpg-hand-card--drawing' : '',
                    retourDeckEnCours?.carteId === carteId && groupe.indices.includes(retourDeckEnCours.handIndex) ? 'is-retour-deck-source' : '',
                    retourDeckChoisis.includes(`${carteId}#${i}`) ? 'is-retour-deck' : '',
                    Boolean(retourDeckEnCours) && retourDeckEnCours.carteId !== carteId
                      && retourDeckAdmissible(carteId, cardById(retourDeckEnCours.carteId)) ? 'is-retour-deck-cible' : '',
                    carte.instant ? 'is-instant' : '',
                    cibleEnCours === carteId ? 'is-targeting' : '',
                    // En attente de sa case : même soulèvement que le ciblage.
                    poseEnCours?.carteId === carteId && groupe.indices.includes(poseEnCours.handIndex) ? 'is-targeting is-pose-en-cours' : '',
                    jouable ? 'is-playable' : 'is-unplayable',
                    mythiqueJouable ? 'is-mythique-jouable' : '',
                    embuscadeJouable ? 'is-special-ambush' : '',
                    lienActifMain ? 'is-lien-actif' : '',
                    carteGlissee === carteId ? 'is-dragging' : '',
                    enVol ? `rpg-card-flight is-flying${estTerrain ? ' rpg-card-flight--terrain' : ''}` : '',
                  ].filter(Boolean).join(' ')}
                  style={{
                    '--hand-fan': eventail,
                    '--hand-fan-arc': eventail * eventail,
                    ...cardFrameStyle(carte),
                    ...(piocheEnCours ? { '--rpg-draw-delay': `${piocheEnCours.delay}ms` } : {}),
                    ...styleVol,
                  }}
                  title={carte.kind === 'arme' ? `Coûte ${carte.cost} pièces d’or.` : ['creature', 'hero'].includes(carte.kind) && !carte.ascension ? `Coûte ${carte.cost} pièces d’or.` : undefined}
                  data-draw-token={piocheEnCours?.token}
                  data-card-id={carteId}
                  data-hand-index={i}
                  data-hand-key={position < RPG_MANA_ESSAI_MAIN_MAX ? String(position + 1) : undefined}
                  data-tutorial-target={tutorielActif && etapeTutorielId === 'terrain' && carteId === 'desert'
                    ? 'terrain-card'
                    : tutorielActif && etapeTutorielId === 'creature' && carteId === 'tislit-des-aures'
                      ? 'creature-card'
                      : undefined}
                  data-pile-count={exemplaires}
                  data-rpg-card-flight={enVol ? (estTerrain ? 'terrain' : 'creature') : undefined}
                  data-rpg-flight-card-id={enVol ? carteId : undefined}
                  data-jouable={jouable ? 'true' : 'false'}
                  data-mythique-jouable={mythiqueJouable ? 'true' : undefined}
                  data-embuscade-jouable={embuscadeJouable ? 'true' : undefined}
                  data-lien-actif={lienActifMain ? 'true' : undefined}
                  data-pose-en-cours={poseEnCours?.carteId === carteId && groupe.indices.includes(poseEnCours.handIndex) ? 'true' : undefined}
                  data-retour-deck={retourDeckChoisis.includes(`${carteId}#${i}`) ? 'choisie' : retourDeckEnCours?.carteId === carteId && groupe.indices.includes(retourDeckEnCours.handIndex) ? 'source' : undefined}
                  aria-label={`${carte.name}${exemplaires > 1 ? ` — pile de ${exemplaires} exemplaires identiques` : ''} — ${cardFaceTypeLine(carte)} — couleur ${cardColorLabel(carte)}${estTerrain || carte.cost == null ? '' : ` — coût ${cardCostLabel(carte)}`}${carte.text ? ` — ${texteCombatIndividuel(carte)}` : ''}${carte.cost != null ? ` — ${carte.cost} pièces d’or` : ''} — cliquer pour ${defausseOuverte ? 'défausser cette carte' : carte.kind === 'magie' ? 'lancer le sort' : cartePrendUneCase(carte) && duel.modeMana === RPG_MODE_MANA_ESSAI ? 'choisir son emplacement sur le champ' : 'la jouer'}${defausseOuverte ? '' : jouable ? `${embuscadeJouable ? ', Invocation spéciale disponible' : ', jouable'} (ou glisser-déposer sur une case)` : ', indisponible pour le moment'}`}
                >
                  <img className="rpg-hand__img" src={cardArt(carte)} alt="" aria-hidden="true" />
                  {rechercheVisuelle?.carteId === carteId && groupe.indices.includes(rechercheVisuelle.index) && <span key={rechercheVisuelle.token} className="rpg-trace-recherche" aria-hidden="true" />}
                  <RpgCadreCarte carte={carte} table />
                  <RpgBadgeEffetPassif carte={carte} />

                  <span className="rpg-hand__title">
                    <ManaCost carte={carte} showElement={false} />
                  </span>
                  <RpgElementCarte carte={carte} />
                  {familleSort && <SortSceau carte={carte} className="rpg-hand__sceau" />}
                  <IconesCarte carte={carte} className="rpg-card-icones--colonne rpg-card-icones--main" />

                  {estCreature && (
                    <span className="rpg-hand__stats" aria-label={`Attaque ${carte.atk}, défense ${carte.def}`}>
                      <span className="rpg-hand__stat rpg-hand__stat--atk"><CardStatIcon type="attack" attaqueCiblee={carte.coupRapide} distance={carte.distance} /><span className="rpg-stat-value">{carte.atk}</span></span>
                      <span className="rpg-hand__stat rpg-hand__stat--def"><CardStatIcon type="defense" /><span className="rpg-stat-value">{carte.def}</span></span>
                    </span>
                  )}
                  {carte.kind === 'site' && <RpgPvSite carte={carte} main />}
                  {carteEstArme(carte) && (
                    <span className="rpg-hand__stats" aria-label={`Porteur : ${signeBonus(bonusArme(carte)?.atk)} attaque, ${signeBonus(bonusArme(carte)?.def)} défense`}>
                      <span className="rpg-hand__stat rpg-hand__stat--atk"><CardStatIcon type="attack" distance={carte.porteeArme === 'distance'} element={carte.element} /><span className="rpg-stat-value">{signeBonus(bonusArme(carte)?.atk)}</span></span>
                      <span className="rpg-hand__stat rpg-hand__stat--def"><CardStatIcon type="defense" /><span className="rpg-stat-value">{signeBonus(bonusArme(carte)?.def)}</span></span>
                    </span>
                  )}
                  {/* Une magie n'a pas de corps : sa face en main ne porte
                      AUCUNE plaque de statistiques, pas même le chiffre de son
                      effet (-2/-2 de la Lame de mer, -1/-2 du Haut-fond). Le
                      nombre vit dans la règle imprimée, l'aperçu au survol et
                      le sceau de famille — pas sur la carte. */}
                  {etalVisible && !enVol && <RpgEtalPrix carte={carte} or={duel.joueur.or ?? 0}
                    offerte={carte.kind === 'magie' && carte.effet?.type !== 'contresort' && duel.magieGratuite?.cote === 'joueur'} />}
                </button>
                {exemplaires > 1 && !groupe.enRenvoi && (
                  <span className="rpg-hand__pile-count" aria-hidden="true">×{exemplaires}</span>
                )}
                {enVol && (
                  <span
                    className="rpg-hand__flight-placeholder"
                    style={{ width: `${carteEnVol.slotWidth}px`, height: `${carteEnVol.slotHeight}px` }}
                    aria-hidden="true"
                  />
                )}
                </>
              );
              // Au doigt, chaque pile forme un bloc : le compteur flotte sur son
              // coin sans masquer le nom ni le coût. À la souris, le DOM reste
              // exactement celui d'origine (une carte = un bouton).
              const carteMain = empilerCartes
                ? <span className="rpg-hand__pile">{contenu}</span>
                : contenu;
              return (
                <Fragment key={`${carteId}-${i}`}>
                  {position === coupeMain && <span className="rpg-hand__ecart" aria-hidden="true" />}
                  {carteMain}
                </Fragment>
              );
            })}
            {etalAmeliorable && <div className="rpg-etal__actions">
              <RpgEtalRenouveler niveau={rpgNiveauEtal(duel.joueur)} refus={refusEtal} onClick={renouvelerEtal} />
              <RpgEtalAmeliorer niveau={rpgNiveauEtal(duel.joueur)} refus={refusAmeliorerEtal} onClick={ameliorerEtal} />
            </div>}
          </div>
        </div>

        {apercuSurvolVisible && (
          <HoverCardPreview
            carte={cardById(apercuSurvol.carteId)}
            lienActif={lienAllumeDansLApercu(cardById(apercuSurvol.carteId))}
            armes={cartesDesIds(apercuSurvol.armesIds)}
            furieDeclenchee={Boolean(apercuSurvol.furie)}
            statsFurie={apercuSurvol.furie} entite={actualiserStatsApercu(apercuSurvol.entite, duel)}
            effetsEpuises={apercuSurvol.effetsEpuises ?? []}
            style={apercuSurvol.style}
            panelRef={panelRef}
            interactif={Boolean(apercuSurvol.interactif)}
            onPointerEnter={entrerApercuSurvol}
            onPointerLeave={sortirApercuSurvol}
          />
        )}

        {vainqueur && (() => {
          const victoire = vainqueur === 'joueur';
          // La victoire se récolte : gardien à terre, crédits comptés, étage allumé.
          const recolte = victoire && eclatementActif;
          const titreFin = modePvp
                ? (vainqueur === 'joueur' ? 'Victoire !' : vainqueur === 'sorcier' ? 'Défaite' : 'Match nul')
                : etageHistoire
                  ? vainqueur === 'joueur' ? 'Étage déblayé !' : 'L’étage vous repousse…'
                  : vainqueur === 'joueur' ? 'Le sorcier s’effondre !' : vainqueur === 'sorcier' ? 'Vous êtes tombé…' : 'Double chute…';
          const texteFin = modePvp
                ? (() => {
                  const motif = pvp?.finRaison ?? duel.fin?.raison ?? null;
                  if (motif === 'abandon') {
                    return vainqueur === 'joueur'
                      ? `${nomSorcierAdverse} a abandonné le duel.`
                      : 'Vous avez abandonné le duel.';
                  }
                  if (motif === 'temps') {
                    return vainqueur === 'joueur'
                      ? `${nomSorcierAdverse} a dépassé le temps imparti.`
                      : 'Le temps imparti est écoulé.';
                  }
                  return vainqueur === 'joueur'
                    ? `${nomSorcierAdverse} n’a plus de points de vie. Le duel est à vous.`
                    : vainqueur === 'sorcier'
                      ? `${nomSorcierAdverse} remporte le duel.`
                      : 'Les deux camps tombent au même instant.';
                })()
                : etageHistoire
                  ? vainqueur === 'joueur'
                    ? `${etageHistoire.nom} ne tient plus son palier. ${regleSemaine && !etageSuivant ? 'Vous avez conquis la Tour de la semaine, la prochaine ouvre lundi.' : 'La suite de la tour vous attend.'}`
                    : `${etageHistoire.nom} vous attend au même étage : chaque duel repart à zéro.`
                  : vainqueur === 'joueur'
                      ? 'Le passage est ouvert : un nouveau trait rejoint votre Atlas.'
                      : 'Le passage tient encore. Vous pourrez reprendre ce duel quand vous le souhaitez.';
          const bilanFin = (
            <details className="rpg-bilan-fin" data-bilan-fin>
              <summary>Voir le bilan du duel</summary>
              {(() => {
                const bilan = rpgBilanDuel(duel);
                return (
                  <div className="rpg-bilan-fin__contenu">
                    <div className="rpg-bilan-fin__camps">
                      <span><b>Vous</b> · {bilan.joueur.pv ?? '—'} PV · {bilan.joueur.creatures} créature(s) en jeu</span>
                      <span><b>{nomSorcierAdverse}</b> · {bilan.sorcier.pv ?? '—'} PV · {bilan.sorcier.creatures} créature(s) en jeu</span>
                    </div>
                    <strong>Derniers événements</strong>
                    {bilan.evenements.length ? <ol>{bilan.evenements.map((ligne, index) => <li key={index}>{ligne}</li>)}</ol> : <p>Aucun événement enregistré.</p>}
                  </div>
                );
              })()}
            </details>
          );
          // Ce que la victoire vient de payer : le gain de l'étage (ou du duel
          // libre), et le butin de la tour quand cette victoire l'a terminée.
          // L'annonce ne vit que pour la session en cours — « Rejouer »
          // l'emporte avec l'ancien duel.
          const gainsFin = !modePvp && vainqueur === 'joueur' && annonceGain && annonceGain.session === sessionDuelRef.current && (
            <div className="rpg-overlay__gains" role="status" data-victoire-gain={annonceGain.gain} data-victoire-butin={annonceGain.butin} data-victoire-xp={annonceGain.xp ?? 0} data-victoire-niveaux={annonceGain.niveaux ?? 0}>
              <strong className="rpg-overlay__total"><RpgCreditIcon anime /><span className="sr-only">+{creditsLisible(annonceGain.gain)}</span><b aria-hidden="true">+<RpgCompteur montant={annonceGain.gain} attendre={recolte} immediat={!recolte} /></b><span> crédits</span></strong>
              <LigneCredits montant={annonceGain.butin > 0 ? creditsLisible(annonceGain.gain - annonceGain.butin) : null}
                libelle={annonceGain.libre ? 'Duel libre gagné' : annonceGain.premiere ? 'Premier déblayage' : 'Étage rejoué'} />
              {annonceGain.butin > 0 && <LigneCredits butin montant={creditsLisible(annonceGain.butin)} libelle="Butin de la tour" />}
            </div>
          );
          // La barre d'XP monte du total d'avant la partie à celui
          // d'aujourd'hui, et annonce le palier quand il vient de sonner — le
          // paquet offert s'ouvre par-dessus la table. En défaite elle montre
          // quand même ce que les cartes ont versé : perdre ne retire rien.
          const xpFin = xpFinDeDuel && xpFinDeDuel.arrivee > xpFinDeDuel.depart && (
              <BarreXpFinDeDuel
                depart={xpFinDeDuel.depart}
                arrivee={xpFinDeDuel.arrivee}
                legende={vainqueur === 'joueur'
                  ? 'Cartes posées et victoire'
                  : vainqueur === 'sorcier'
                    ? 'Duel perdu, mais vos cartes posées comptent'
                    : 'Double chute, mais vos cartes posées comptent'}
              />
            );
          const illustrationsFin = illustrationsGagnees.length > 0 && (
              <div
                className="rpg-overlay__alternatives"
                role="status"
                data-alternatives-gagnees={illustrationsGagnees.length}
              >
                <span className="rpg-overlay__alternatives-titre">
                  {illustrationsGagnees.length === 1
                    ? 'Nouvelle illustration alternative'
                    : `${illustrationsGagnees.length} nouvelles illustrations alternatives`}
                </span>
                <ul className="rpg-overlay__alternatives-liste">
                  {illustrationsGagnees.map((alternative) => (
                    <li key={alternative.carteId} data-alternative-gagnee={alternative.carteId}>
                      <img
                        src={illustrationAlternativeUrl(alternative)}
                        alt={`Illustration alternative gagnée : ${alternative.nom}`}
                      />
                      <span>{alternative.nom}</span>
                      <b>{nomDeLaCarte(alternative.carteId)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            );
          const inscrireInvite = invite && !modePvp ? () => invite.ouvrirConnexion('signup') : null;
          const actionsFin = modePvp ? (
              <div className="rpg-overlay__actions">
                <button type="button" className="rpg-btn rpg-btn--primary" onClick={() => pvp?.onQuitter?.()}>
                  Retour au salon
                </button>
              </div>
            ) : etageHistoire ? (
              <RpgActionsFinEtage victoire={vainqueur === 'joueur'} suivant={etageSuivant}
                verite={tourAttendChoix(tourEtageId, progressionHistoire)}
                onInscription={inscrireInvite}
                onSuivant={() => demarrerEtage(etageSuivant.id)}
                onRejouer={() => demarrerEtage(etageHistoire.id)}
                onRetour={() => { if (regleSemaine || (vainqueur === 'joueur' && !etageSuivant && gardienDeLEnquete(etageHistoire.id))) setTourARouvrirId(tourEtageId); setEcran('tours'); }} />
            ) : (
              <div className="rpg-overlay__actions">
                <button type="button" className="rpg-btn rpg-btn--primary" onClick={() => nouvellePartie(duel.modeMana === RPG_MODE_MANA_ESSAI ? { etageId: null, essaiManaId: duel.essaiDeckId } : {})}>
                  Nouvelle partie
                </button>
              </div>
            );
          const vieFin = !victoire && duel.sorcier.pv > 0 && <VieAdverse pv={duel.sorcier.pv} pvMax={duel.sorcier.pvMax} />;
          const tourFin = ficheEtage?.tour ?? null;
          const resumeFin = regleSemaine ? resumeTourSemaine(tourFin, portefeuilleSouk?.etagesSemaine) : tourFin ? resumeTourHistoire(tourFin.id, progressionHistoire) : null;
          return (
            <div className={`rpg-overlay rpg-fin-moderne${victoire ? ' rpg-overlay--win' : ' rpg-overlay--loss rpg-victoire--defaite'} rpg-victoire${eclatementActif ? ' rpg-overlay--apres-eclat' : ''}${recolte ? ' is-recolte' : ''}`} role="region" aria-labelledby="rpg-fin-duel-titre">
              <RpgFicheVictoire defaite={!victoire} titre={titreFin} texte={texteFin} etage={etageHistoire}
                image={etageHistoire ? illustrationChargementEtage(etageHistoire) : avatarPlateauAdverse} secours={avatarPlateauAdverse}
                surtitre={tourFin ? `${tourFin.nom} · Étage ${tourFin.etages.findIndex((etage) => etage.id === etageHistoire.id) + 1} / ${tourFin.etages.length}` : nomSorcierAdverse}
                ascension={resumeFin} actions={actionsFin} recolte={recolte} tourId={regleSemaine ? null : tourFin?.id ?? null}
                etageGagne={victoire && Boolean(annonceGain?.premiere) && annonceGain.session === sessionDuelRef.current} onPlaySfx={jouerSfx}>
                {victoire && !regleSemaine && annonceGain?.premiere && annonceGain.session === sessionDuelRef.current && resumeFin?.vaincus === resumeFin?.total
                  && <ObjetGagne tourId={tourFin?.id} etagesVaincus={progressionHistoire.etagesVaincus} />}
                {(gainsFin || vieFin || xpFin) && <div className="rpg-victoire__recompenses">{gainsFin}{vieFin}{xpFin}</div>}
                {invite && !modePvp && <RpgInviteCompte victoire={victoire} onCreer={victoire && etageHistoire ? null : inscrireInvite} />}
                {illustrationsFin}
                {bilanFin}
              </RpgFicheVictoire>
            </div>
          );
        })()}
      </div>
      {choixCoutDemande && <RpgChoixCoutInvocation key={choixCoutDemande.carteId} duel={duel} cote="joueur" carteId={choixCoutDemande.carteId}
        onAnnuler={() => { choixCoutRef.current = null; setChoixCoutDemande(null); }}
        onChoisirNormal={rpgInvocationNormalePossible(duel, 'joueur', cardById(choixCoutDemande.carteId))
          ? () => { const demande = choixCoutDemande; choixCoutRef.current = { carteId: demande.carteId, choix: null, normale: true }; setChoixCoutDemande(null); jouerCarteDepuisMain(demande.carteId, demande.handIndex, demande.emplacement); }
          : null}
        onChoisir={(choix) => { const demande = choixCoutDemande; choixCoutRef.current = { carteId: demande.carteId, choix }; setChoixCoutDemande(null); jouerCarteDepuisMain(demande.carteId, demande.handIndex, demande.emplacement); }} />}
      {retourDeckEnCours && (() => {
        const cartePrix = cardById(retourDeckEnCours.carteId);
        const nombrePrix = retoursAuDeckInvocation(cartePrix, duel, 'joueur', false, retourDeckEnCours.normale ? false : undefined);
        return (
          <div className="rpg-retour-deck" role="group" aria-label={`Prix d'invocation de ${cartePrix?.name ?? 'cette créature'}`}>
            <p className="rpg-retour-deck__texte">
              Pour invoquer <strong>{cartePrix?.name ?? 'cette créature'}</strong>, remettez
              {' '}{nombrePrix} carte{nombrePrix > 1 ? 's' : ''} de votre main dans votre deck —
              {' '}{retourDeckChoisis.length}/{nombrePrix} choisie{nombrePrix > 1 ? 's' : ''}.
            </p>
            <div className="rpg-retour-deck__liste" role="group" aria-label="Cartes de votre main que vous pouvez remettre dans le deck">
              {duel.joueur.main
                .map((id, index) => ({ id, index }))
                .filter(({ id, index }) => id !== cartePrix?.id && retourDeckAdmissible(id, cartePrix)
                  && !(retourDeckEnCours.handIndex === index))
                .map(({ id, index }) => {
                  const cle = `${id}#${index}`;
                  const fiche = cardById(id);
                  return (
                    <button
                      key={cle}
                      type="button"
                      aria-pressed={retourDeckChoisis.includes(cle)}
                      className={`rpg-retour-deck__carte${retourDeckChoisis.includes(cle) ? ' is-choisie' : ''}`}
                      onClick={() => basculerRetourDeck(id, index)}
                    >
                      {fiche?.cost != null && <span className="rpg-retour-deck__carte-cout" aria-hidden="true">{fiche.cost}</span>}
                      <span className="rpg-retour-deck__carte-nom">{fiche?.name ?? id}</span>
                    </button>
                  );
                })}
            </div>
            <div className="rpg-retour-deck__actions">
              <button
                type="button"
                className="rpg-btn rpg-btn--primary rpg-retour-deck__valider"
                disabled={retourDeckChoisis.length !== nombrePrix}
                onClick={confirmerRetourDeck}
                aria-label="Remettre les cartes choisies dans le deck et invoquer"
              >
                ↺ Valider l’invocation
              </button>
              <button
                type="button"
                className="rpg-btn rpg-btn--ghost rpg-retour-deck__annuler"
                onClick={annulerSacrifice}
                aria-label="Annuler : garder la carte en main sans rien remettre dans le deck"
              >
                Annuler
              </button>
            </div>
          </div>
        );
      })()}
      {choixManaEssaiOuvert && (
        <ChoixManaEssai camp={duel.joueur} onChoisir={choisirNouveauManaEssai} />
      )}
      {recompenseTutoriel && (
        <div className="rpg-tutorial-reward-toast" role="status" aria-live="polite" key={recompenseTutoriel.token}>
          <RpgCreditIcon />
          <strong>Leçon terminée</strong>
          <span>+{recompenseTutoriel.gain} crédits</span>
        </div>
      )}
      {/* Aucun paquet ne s'ouvre pendant une partie en cours : la cérémonie
          n'apparaît ici qu'une fois le duel terminé (victoire, défaite ou
          égalité), au-dessus du bilan de fin de partie. */}
      {!partieEnCours && (
        <MonteeDeNiveau
          montee={coupFinal && finEnScene ? null : monteeNiveau}
          profil={profilJoueur}
          cardArt={cardArt}
          onFermer={fermerMonteeNiveau}
          onPlaySfx={jouerSfx}
        />
      )}
      {duel.premierDuel && <RpgEntraineur conseil={conseilDuel} />}
      {/* Le rituel d'invocation possède sa propre fenêtre et sa sélection sur
          le champ : le voile guidé doit leur céder les clics jusqu'à la pose. */}
      {tutorielActif && etapeTutoriel
        && !retourDeckEnCours && !sacrificeEnCours && !sacrificeFx && (
        <RpgTutorialOverlay
          key={etapeTutoriel.id}
          step={etapeTutoriel}
          stepIndex={indexEtapeTutoriel}
          totalSteps={etapesTutoriel.length}
          tutorialName={tutorielCourant?.name ?? 'LE SABLIER · TUTORIEL'}
          reward={tutorielCourant?.reward ?? 0}
          rewardClaimed={Boolean(portefeuilleSouk?.tutoriels?.includes(tutorielCourant?.id))}
          onNext={continuerTutoriel}
          onFinish={terminerTutoriel}
          onClose={fermerTutoriel}
        />
      )}
      {reserveAscensionOuverte && <ReserveAscension
        duel={duel}
        cote={reserveAscensionOuverte}
        selection={selectionAscension}
        TableCard={TableCard}
        HoverCardPreview={HoverCardPreview}
        disponible={reserveAscensionDisponible}
        onClose={() => selectionAscension.fermer()}
        onInvoquer={reserveAscensionOuverte === 'joueur' ? (carteId, sacrificeIds) => {
          if (!reserveAscensionDisponible || !ascensionDisponible(duel, 'joueur', carteId)
            || !validerMateriauxAscension(duel.joueur, carteId, sacrificeIds).ok) return;
          selectionAscension.fermer();
          commencerRituelSacrifice(carteId, sacrificeIds, true);
        } : null}
      />}
      {cimetiereOuvert && (
        <CimetiereCarousel
          cartes={duel[cimetiereOuvert.cote].cimetiere}
          campLabel={cimetiereOuvert.cote === 'joueur' ? 'VOTRE' : 'SORCIER'}
          onClose={fermerCimetiere}
          onChoose={cimetiereOuvert.carteId || cimetiereOuvert.activationSourceId ? (armeId) => {
            const { carteId, porteurId, activationSourceId } = cimetiereOuvert;
            fermerCimetiere();
            if (activationSourceId) executerActivation(activationSourceId, porteurId, armeId);
            else lancerMagie(carteId, porteurId, armeId);
          } : null}
        />
      )}
      {apercuAppui && <ApercuCarteAppuiLong carte={cardById(apercuAppui)} armes={cartesDesIds(apercuAppuiArmes)} furieDeclenchee={Boolean(apercuAppuiFurie)} statsFurie={apercuAppuiFurie} entite={actualiserStatsApercu(apercuAppuiEntite, duel)} effetsEpuises={apercuAppuiEffetsEpuises} onFermer={fermerApercuAppui} />}
      {/* La même fiche que le catalogue : le clic droit l'ouvre sur la table,
          en main, sur les terrains ou sur une pile — sans rien jouer. La
          vitrine de l'illustration alternative y est **coupée** : on lit une
          carte, on n'achète pas en pleine partie (`avecVitrine={false}`, et
          les rappels d'achat ne sont même pas passés). */}
      {apercuCatalogue && (
        <ApercuCarteCatalogue
          carte={cardById(apercuCatalogue)}
          armes={cartesDesIds(apercuCatalogueArmes)}
          prisonniere={apercuCataloguePrisonniere ? cardById(apercuCataloguePrisonniere) : null}
          furieDeclenchee={Boolean(apercuCatalogueFurie)}
          statsFurie={apercuCatalogueFurie} entite={actualiserStatsApercu(apercuCatalogueEntite, duel)}
          effetsEpuises={apercuCatalogueEffetsEpuises}
          surface={apercuCatalogueSurface}
          niveau={niveauDuJoueur}
          avecVitrine={false}
          onPlaySfx={jouerSfx}
          clicDroit={apercuCatalogueClicDroit}
          onFermer={fermerApercuCatalogue}
        />
      )}
    </div>
  );
}
