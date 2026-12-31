import { rpgChoisirPlacementIA } from './rpgPlacementIA.js';
import { planifierActivationIA } from './rpgPlanActivationIA.js';
import { planifierVictoireCarteIA } from './rpgPlanVictoireIA.js';
import { cibleDegatsActivationAccessible } from './rpgCiblageActivation.js';
import { rpgCarteEvolution } from './rpgEvolution.js';
import { rpgValeurEconomieIA, rpgBonusSourceOrIA, rpgValeurGrosseCreatureIA } from './rpgEconomieIA.js';
import { estEtourdie, estNeutraliseeEnCombat } from './rpgEtourdissement.js';
import { porteurEquipementPertinentIA } from './rpgEquipementIA.js';
import { rpgCibleSortVisible } from './rpgInfiltration.js';
import { possedeClairvoyance, peutViserEnCombat } from './rpgClairvoyance.js';
import { equipementRetire } from './rpgEquipementsRetires.js';
import { sortTransfere } from './rpgSortsTransferes.js';
import { estBossTour } from './rpgBossTours.js';
import { bossDebloque, depensePermiseAvantBoss, prendPlaceDuBoss } from './rpgBossIA.js';
import { ascensionDisponible, combinaisonsAscension } from './rpgAscension.js';
import { rpgCarteEmbuscade } from './rpgEmbuscade.js';
import { invocationPossible, rpgInvocationSpecialeSurSonTour, retoursAuDeckInvocation, retourDeckAdmissible, sacrificesInvocation, victimesInvocation, ligneQuotaInvocation } from './rpgInvocation.js';
import { casesLibresPour, ligneDePose, RPG_LIGNES_CASES, RPG_LIGNES_CHAMP_MAX, RPG_LIGNE_FOND } from './rpgLignes.js';
import { choixAttaque, defenseurPerdu, estDefenseur } from './rpgDefenseur.js';
import { plafondSoinCreature, defenseSansArmure, defenseMaxSansArmure, armureRestante } from './rpgArmure.js';
/**
 * Le cerveau du sorcier — décisions tactiques de l’IA du duel.
 *
 * Le moteur (`rpgDuel.js`) reste seul responsable des règles ; ce module ne
 * choisit que des coups : quoi jouer, quoi cibler, comment bloquer, quand
 * attaquer. Chaque décision suit une heuristique expliquable — pas de magie
 * noire, pas de coup surprise — et reste déterministe en niveau « Normale ».
 *
 * Profils (le crochet du mode Histoire : chaque sorcier d’une tour peut
 * porter le sien) :
 *  - niveau : 'recit' | 'normale' | 'veilleur' | 'sablier' | 'oubliee'
 *      · récit    → se trompe volontairement (cibles et blocages approximatifs)
 *      · normale  → anticipe un coup et compare les séquences avec le moteur
 *      · veilleur → explore plus de réponses, anticipe trois coups, cherche le létal et garde son burn
 *      · sablier  → le niveau de la Tour du Sablier renversé : quatre coups
 *        d'avance, plus de réponses explorées à chaque pas, aucune erreur —
 *        le meilleur cerveau du jeu, réservé aux maîtres absolus.
 *      · oubliee  → le cerveau de L'Oublié, et de lui seul : cinq coups
 *        d'avance, une réponse de plus à chaque pas. Il reste borné (la
 *        recherche ne doit jamais figer le navigateur) : c'est la seule marche
 *        au-dessus du Sablier, et elle n'existe que pour le dernier étage de la
 *        Tour Oubliée.
 *  - style  : 'agressif' | 'equilibre' | 'prudent' | 'controle'
 *      · biaise attaques, blocages, priorité du burn et du contrôle du plateau.
 */

import {
  RPG_ELEMENTS,
  armeById,
  cardById,
  carteEstArme,
  cardColorCost,
  cardColors,
  cardHasPrintedType,
  cardResonanceGroup,
  cardReceivesResonance,
  duelCardById,
  effetLie,
  lienSatisfait,
  magieById,
  terrainById,
  terrainManaColors,
} from './rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from './rpgManaEssai.js';
import { champMax, nombreCorps } from './rpgLignes.js';
import { campDeZoneImpose, zoneFormeCarte } from './rpgZoneCartes.js';
import { entiteDansZone, zonesPossibles } from './rpgZones.js';
import { candidatsRenfortChoisi, planRenfortAscension, renfortDejaJoue } from './rpgRenforts.js';
import { armesPortees } from './rpgCardStacks.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from './rpgCombatIndividuelClassique.js';
// Accès différé au moteur (cycle d'import maîtrisé : aucune de ces fonctions
// n'est appelée pendant l'évaluation des modules) — il s'agit ici de tester la
// solvabilité réelle avec exactement les mêmes règles de paiement que le jeu.
import * as moteur from './rpgDuel.js';

export const RPG_NIVEAUX_IA = ['recit', 'normale', 'veilleur', 'sablier', 'oubliee'];
export const RPG_STYLES_IA = ['agressif', 'equilibre', 'prudent', 'controle'];

const autre = (cote) => (cote === 'joueur' ? 'sorcier' : 'joueur');

/** Normalise un profil : toute valeur inconnue retombe sur la difficulté normale. */
export function rpgProfilIA(ia = null) {
  const niveau = RPG_NIVEAUX_IA.includes(ia?.niveau) ? ia.niveau : 'normale';
  const style = RPG_STYLES_IA.includes(ia?.style) ? ia.style : 'equilibre';
  return {
    niveau,
    style,
    /** Probabilité de rater volontairement le « bon » coup (niveau Récit). */
    tauxErreur: niveau === 'recit' ? 0.4 : 0,
    /** Les niveaux Veilleur et Sablier calculent les lignes létales et ménagent leur burn. */
    prescience: niveau === 'veilleur' || niveau === 'sablier' || niveau === 'oubliee',
    /** Le niveau Normal anticipe un coup ; le Veilleur prépare une séquence
     *  de trois, le Sablier une séquence de quatre, L'Oublié une de cinq. */
    profondeur: niveau === 'oubliee' ? 5
      : niveau === 'sablier' ? 4 : niveau === 'veilleur' ? 3 : niveau === 'normale' ? 2 : 0,
    /** Largeur bornée : plus fort en Veilleur, plus large encore en Sablier,
     *  et un cran de plus pour L'Oublié — sans bloquer le navigateur (la
     *  recherche reste bornée par le mana). */
    largeur: niveau === 'oubliee' ? 6
      : niveau === 'sablier' ? 5 : niveau === 'veilleur' ? 4 : niveau === 'normale' ? 3 : 1,
  };
}

/**
 * Durée visible de réflexion, variable selon la difficulté et la complexité
 * du plateau. Le temps laisse aussi lire les cartes déjà jouées : le niveau
 * Veilleur prend davantage de recul que l'Initiation.
 */
export function rpgDelaiReflexionIA(duel, cote = 'sorcier') {
  const profil = rpgProfilIA(duel?.[cote]?.ia ?? null);
  const base = profil.niveau === 'oubliee' ? 1620
    : profil.niveau === 'sablier' ? 1380 : profil.niveau === 'veilleur' ? 1120 : profil.niveau === 'normale' ? 760 : 480;
  const adversaire = autre(cote);
  const creatures = (duel?.[cote]?.creatures?.length ?? 0)
    + (duel?.[adversaire]?.creatures?.length ?? 0);
  const cartesEnMain = Math.min(5, duel?.[cote]?.main?.length ?? 0);
  // Le Sablier compte ses grains un à un : sa réflexion visible dépasse le
  // plafond des autres niveaux, le temps de lire la menace qu'il prépare.
  const plafond = profil.niveau === 'oubliee' ? 2200 : profil.niveau === 'sablier' ? 1900 : 1550;
  return Math.min(plafond, base + Math.min(300, creatures * 42 + cartesEnMain * 18));
}

const optionsIA = (duel, cote, options = {}) => ({
  profil: rpgProfilIA(options.ia ?? duel?.[cote]?.ia ?? null),
  rng: options.rng ?? Math.random,
});

// ── Évaluations de base ─────────────────────────────────────────────────────

/** Le Serpent du monde : protégé contre les magies et les sorcelleries —
 *  une carte `magie` ne peut ni le viser ni le toucher, l'IA l'écarte. */
function horsDAtteinteDuSort(entite, carte) {
  if (carte?.kind !== 'magie') return false;
  if (!carte.capaciteCreature && !moteur.rpgSortViseUneZone(carte) && !rpgCibleSortVisible(entite)) return true;
  if (entite?.protectionSorts) return true;
  const couleurs = cardColors(carte);
  const contre = entite?.protectionSortsContre;
  return Boolean(contre && couleurs.some((couleur) => [contre].flat(Infinity).includes(couleur)));
}

/** Une parade adverse bloque le sort, mais laisse la cible légale. */
function paradeContreSort(entite, carte) {
  const couleurs = cardColors(carte);
  return moteur.rpgBouclierEstActif(entite)
    || [entite?.protection?.contre].flat(Infinity).some((couleur) => couleurs.includes(couleur));
}

/** Version locale du test de protection (pur, sans dépendance au moteur). */
function estProtegee(entite, couleurs) {
  // Les Sites partagent les emplacements du champ, jamais les règles de
  // créature : aucune cible, aucun échange ni équipement.
  if (duelCardById(entite?.carteId)?.kind === 'site') return true;
  const liste = [...new Set((Array.isArray(couleurs) ? couleurs.flat(Infinity) : [couleurs]).filter(Boolean))];
  // `contre` accepte une couleur seule ou une liste (la Lionne du midi ardent).
  // L’Armure de cendres confère une immunité permanente tant qu’elle est
  // portée : l’IA doit respecter la même protection que le moteur, notamment
  // quand elle cherche un bloqueur contre son porteur.
  const immunites = [...new Set([armeById(entite?.arme?.carteId)?.donne?.immunite]
    .flat(Infinity).filter(Boolean))];
  return Boolean(liste.length && (
    immunites.some((couleur) => liste.includes(couleur))
  ));
}

/** Couleurs imprimées d'une entité en jeu — celles qui frappent quand elle
 *  attaque ou qu'elle bloque. Un jeton sans fiche n'a pas de couleur : aucune
 *  protection ne s'oppose à ses coups. */
function couleursEntite(entite) {
  return cardColors(duelCardById(entite?.carteId));
}

/** Dégâts qu'un coup de ces couleurs laisse vraiment : la protection fait
 *  écran à TOUT dégât de la couleur protégée, quelle que soit sa source —
 *  attaque, capacité, magie — exactement comme `rpgBlesserCreature`. */
function degatsSubis(entite, montant, couleursSource, sourceType = 'attaque') {
  if (estProtegee(entite, couleursSource)) return 0;
  return degatsApresEsquive(entite, montant, sourceType);
}

/** Blessure nette d'un coup de ces couleurs (Esquive, protection). Le bouclier
 *  n'absorbe plus rien : il ne tombe que devant un sort qui cible. */
function blessureSousCouleurs(entite, montant, couleursSource, sourceType = 'attaque') {
  return estProtegee(entite, couleursSource) ? 0 : blessureNette(entite, montant, sourceType);
}

/** La créature meurt-elle sous ce coup-là ? La protection la sauve. */
function meurtSousCouleurs(entite, montant, couleursSource, sourceType = 'attaque') {
  return !estProtegee(entite, couleursSource) && meurtSous(entite, montant, sourceType);
}

/** Gelée (la Poigne de givre, le Verglas) : ni attaque ni blocage. */
function estGelee(entite) {
  return estEtourdie(entite) || (entite?.gelToursRestants ?? 0) > 0;
}

/** Infiltration : inbloquable, par personne — permanente (imprimée ou par
 *  l'arme portée) ou accordée jusqu'à la fin du tour.
 *  Envol : seul un bloqueur volant arrête un volant.
 *  Attaque ciblée : un attaquant qui frappe une créature voit son attaque
 *  s'arrêter — personne ne se met en travers de cette frappe-là. */
function peutBloquerAttaquant(bloqueur, attaquant, frappePrecoce = false) {
  if (!bloqueur || !attaquant) return false;
  if ([bloqueur, attaquant].some((entite) => duelCardById(entite?.carteId)?.kind === 'site')) return false;
  if (frappePrecoce) return false;
  if (!peutViserEnCombat(bloqueur, attaquant)) return false;
  return !attaquant.envol || Boolean(bloqueur.envol);
}

/**
 * Dégâts effectifs après Esquive : attaque ou capacité hostile de
 * créature sont entièrement évités avec la chance cumulée de la cible.
 */
export function degatsApresEsquive(entite, montant, sourceType = 'attaque') {
  const degats = Math.max(0, Number(montant) || 0);
  return moteur.rpgChanceEsquive(entite) > 0 && ['attaque', 'capacite'].includes(sourceType)
    ? degats * (1 - moteur.rpgChanceEsquive(entite))
    : degats;
}

/**
 * Blessure nette encaissée : ce qui reste après l’Esquive. Le bouclier de la
 * créature est une parade anti-sort, pas une armure : il ne retire plus aucun
 * dégât, exactement comme dans le moteur.
 */
export function blessureNette(entite, montant, sourceType = 'attaque') {
  const apresEsquive = degatsApresEsquive(entite, montant, sourceType);
  return Math.max(0, apresEsquive);
}

/** Furie **nouvellement** gagnée par une créature blessée qui survit : le coup
 *  doit blesser sa défense propre, renforts compris, et une Furie déjà active
 *  ne se regagne pas. Elle peut venir de la créature elle-même ou de son arme. */
export function furieGagnee(entite, degatsRecus) {
  const carte = duelCardById(entite?.carteId);
  const furie = Math.max(0, Number(carte?.furie) || 0)
    + Math.max(0, Number(armeById(entite?.arme?.carteId)?.donne?.furie) || 0);
  const degats = Math.max(0, Number(degatsRecus) || 0);
  const pv = Number(entite?.pv ?? entite?.def) || 0;
  const defenseDeBase = defenseMaxSansArmure(entite, carte?.def ?? pv);
  const pvApres = pv - degats;
  const defensePropreApres = defenseSansArmure(entite) - Math.max(0, degats - armureRestante(entite));
  return furie > 0 && degats > 0 && !entite?.furieDeclenchee
    && pvApres > 0 && defensePropreApres < defenseDeBase ? furie : 0;
}

/** L’entité meurt-elle sous un coup de ce type ?
 *  Le moteur tue à 0 PV : dégâts ≥ PV, pas strictement plus. Le bouclier ne
 *  compte plus dans ce calcul : il ne bloque qu'un sort, pas les blessures.
 *  La **Tenacité** (le Seigneur des mâchoires, le Maître du marteau) ne
 *  refuse plus la destruction : la créature meurt ici comme une autre, et ne
 *  revient qu'au tour suivant, avec 1 point de défense. L'IA peut donc tuer
 *  une créature tenace sans se tromper — le corps perdu n'est pas sauvé. */
function meurtSous(entite, montant, sourceType = 'attaque') {
  return degatsApresEsquive(entite, montant, sourceType)
    >= Math.max(0, entite.pv ?? 0);
}

/** Une créature peut-elle bloquer ? Ni engagée, ni gelée, ni privée de sa
 *  défense par le venin de la Vipère ou la lune de Bakunawa
 *  (`empecheBlocageToursRestants`) — la même porte que `peutBloquer` du
 *  moteur. L'oublier fait refuser l'attaque entière (`raison: 'bloqueur'`). */
function peutBloquerEntite(entite) {
  return Boolean(entite) && duelCardById(entite?.carteId)?.kind !== 'site'
    && !entite.attaquee && !estGelee(entite)
    && !(entite.empecheBlocageToursRestants > 0);
}

/** Part de valeur tactique d'un poison selon les PV qu'il peut réellement
 *  retirer et le danger qu'il achève la cible. */
function valeurMenacePoison(pv, poison) {
  const degats = Math.max(0, Number(poison?.degats) || 0);
  const tours = Math.min(3, Math.max(0, Number(poison?.toursRestants ?? poison?.tours) || 0));
  const points = Math.max(0, Number(pv) || 0);
  if (!(degats > 0) || !(tours > 0) || !(points > 0)) return 0;
  const degatsPotentiels = degats * tours;
  return Math.min(3, Math.min(degatsPotentiels, points) * 0.35
    + (degatsPotentiels >= points ? 1.5 : 0));
}

/** Gain marginal d'un nouvel empoisonnement : renouveler une durée qui touche
 *  déjà son maximum n'a pas la même valeur qu'ajouter un tick ou une mise à mort. */
function valeurRenouvellementPoison(entite, poison, pv = entite?.pv) {
  return Math.max(0, valeurMenacePoison(pv, poison) - valeurMenacePoison(pv, entite?.poison));
}

/**
 * Valeur tactique d’une créature en jeu : stats, réserves, mots-clés,
 * capacités. Sert à comparer des échanges (« ma 2/2 contre sa 4/4 »).
 */
export function valeurEntite(entite) {
  const carte = duelCardById(entite?.carteId) ?? {};
  let valeur = (entite?.atk ?? 0) * 1.3
    + Math.max(0, entite?.pv ?? entite?.def ?? 0) * 1.1
    // La parade anti-sort vaut un sort adverse gâché — un forfait, pas une
    // réserve de PV : sa valeur ne dépend plus du nombre affiché.
    + (moteur.rpgBouclierEstActif(entite) ? 1.8 : 0)
    + moteur.rpgChanceEsquive(entite) * 20
    + (entite?.contreAttaque || carte.contreAttaque ? 1.8 : 0)
    + Math.max(0, carte.cost ?? 0) * 0.4;
  if (entite?.envol) valeur += 2.5;
  // Envol et Overkill prêtés par la Furie (le Maître du marteau) : l'état
  // vivant les porte, la carte les déclare dans `furieGains` — une Furie qui
  // n'est pas encore allumée garde ce potentiel.
  else if (carte.furieGains?.envol) valeur += 0.9;
  if (entite?.coupRapide) valeur += 2;
  if (estDefenseur(entite) || (!defenseurPerdu(entite) && estDefenseur(carte))) valeur += 0.8;
  if (entite?.nePeutPasAttaquer || carte.nePeutPasAttaquer) {
    valeur -= 0.5 * Math.max(0, Number(entite?.atk) || 0);
  }
  if (entite?.rapidite || entite?.rapiditeAccordee) valeur += 0.5;
  if (entite?.protection) valeur += 1.5;
  if (entite?.overkill || carte.overkill || carte.furieGains?.overkill) valeur += 1.2;
  // Tenacité : la créature meurt bien, mais sa carte revient au prochain tour
  // avec 1 point de défense — un corps gratuit vaut un peu plus que ses PV
  // affichés, sans valoir une créature qui refuse la destruction.
  if (entite?.tenaciteDisponible) valeur += 1;
  // Bouclier de lumière (la Dame aux ailes d'or) : la prochaine attaque
  // ou magie ne passe pas — un rempart d'un coup, à ne pas sous-estimer.
  // Salem n'en porte plus : sa parade anti-sort est comptée ailleurs.
  if (entite?.bouclierLumiere) valeur += 2;
  // Furie : +X/+0 tant que la défense propre reste blessée. Active, le bonus
  // est déjà dans l'attaque ; inactive, il reste un gain latent — y compris
  // après un soin qui l'a éteinte.
  if (carte.furie && !entite?.furieDeclenchee) valeur += 0.7 + carte.furie * 0.55;
  // Résonance : aura de table du type imprimé par la source.
  if (carte.resonance) valeur += 2 + carte.resonance * 2;
  // Bannière : chaque attaque d'un Samouraï du camp grandit l'attaquant pour de
  // bon — la source vaut plus que sa seule présence, elle récompense l'attaque.
  if (carte.banniere) valeur += 2;
  if (carte.arrivee) valeur += 1.5;
  if (carte.destruction) valeur += 1;
  if (carte.honneur) valeur += carte.honneur;
  // Butin (le Chien du guet) : chaque touche au sorcier rapporte une carte.
  if (carte.butin) valeur += 0.8;
  if (carte.regeneration && !entite?.brulure) valeur += 0.8 * carte.regeneration;
  if (carte.degradation) valeur += 1.2;
  if (carte.poison) valeur += 0.8; // morsure lente, seulement si elle touche une créature
  if (!entite?.silence && carte.furieGains?.poison && !carte.poison) valeur += entite?.furieDeclenchee ? 0.8 : 0.4;
  if (!entite?.silence && carte.furieGains?.degradation && !carte.degradation) valeur += entite?.furieDeclenchee ? 1.2 : 0.6;
  if (carte.combat) valeur += 2;
  // Une affliction déjà posée grignote la valeur du corps qui la subit ; les
  // mises à mort proches comptent davantage que les ticks encore lointains.
  valeur -= valeurMenacePoison(entite?.pv ?? entite?.def, entite?.poison);
  valeur -= Math.min(Math.max(0, (entite?.pv ?? 0) - 1), entite?.degradation?.toursRestants ?? 0) * 0.7;
  // L'arme portée : bonus et mot-clé sont déjà dans les chiffres et les champs
  // de l'entité (envol, esquive lus plus haut) ; seul le déclenché s'ajoute.
  if (entite?.arme && armeById(entite.arme.carteId)?.declenche) valeur += 1.5;
  return valeur;
}

/** Force d'Overkill qui traverse un bloqueur : ce qui dépasse ses PV
 *  continue jusqu'au sorcier, comme dans le moteur. Le bouclier n'encaisse
 *  plus de dégâts : il ne compte pas dans ce calcul. */
function excesOverkill(attaquant, bloqueur) {
  if (!attaquant?.overkill || !bloqueur) return 0;
  const encaissable = Math.max(0, Number(bloqueur.pv ?? bloqueur.def) || 0);
  const force = moteur.rpgDegatsApresReductionDistance(bloqueur, attaquant, attaquant.atk ?? 0);
  return Math.max(0, force - encaissable);
}

/** Ce que coûte la mort d'un attaquant. Un éphémère (Furtivité) est repris par
 *  la fin du tour (`detruireEphemeres`) : il ne survivra ni au tour adverse
 *  pour bloquer, ni au sien pour refrapper, et sa carte rejoint le cimetière
 *  dans les deux cas — mourir au combat ne lui coûte donc rien. Le facturer à
 *  pleine valeur fait garder au camp des Djinns qui s'éteignent sans avoir
 *  frappé. Deux réserves : une Tenacité disponible le ramène au tour suivant,
 *  et l'équipement qu'il porte se perd avec lui. */
function perteAttaquant(entite) {
  const ephemereSansCout = Boolean(entite?.detruireFinDuTour) && !entite.tenaciteDisponible
    && !entite.arme && !entite.armes?.length;
  return ephemereSansCout ? 0 : valeurEntite(entite);
}

/** Dégâts « préalables » d’un déclencheur de combat — nuls sans déclencheur
 *  correspondant à l’attaque ou au blocage en cours. */
function degatsAvantCombat(carte, quand) {
  if (carte?.combat?.type !== 'degats-creature-combattue') return 0;
  const moments = Array.isArray(carte.combat.quand) ? carte.combat.quand : [carte.combat.quand];
  if (carte.combat.quand && !moments.includes(quand)
    && !(moments.includes('attaque-bloquee') && quand === 'attaque')) return 0;
  return Math.max(0, Number(carte.combat.amount) || 0);
}

/**
 * Résultat d’un échange de combat simple, du point de vue du défenseur, en
 * respectant l’ordre réel du moteur : les capacités préalables frappent
 * d’abord, les blessures normales ne s’échangent qu’entre survivants.
 */
export function resultatBlocage(attaquant, bloqueur) {
  const carteA = duelCardById(attaquant?.carteId) ?? {};
  const carteB = duelCardById(bloqueur?.carteId) ?? {};
  // Couleurs des deux combattants : la protection fait écran aux coups de la
  // couleur protégée, capacité préalable comprise. Un bloqueur protégé contre
  // la couleur de l'attaquant encaisse donc 0 et survit toujours ; un attaquant
  // protégé contre la couleur du bloqueur ne subit, lui, aucune riposte — le
  // moteur refuse d'ailleurs ce blocage-là (`rpgEstProtegee` sur l'attaquant).
  const couleursA = cardColors(carteA);
  const couleursB = cardColors(carteB);
  const degatsB = degatsAvantCombat(carteB, 'blocage');
  const degatsA = degatsAvantCombat(carteA, 'attaque');
  const typeB = carteB.combat?.sourceType ?? 'capacite';
  const typeA = carteA.combat?.sourceType ?? 'capacite';
  let blessureA = blessureSousCouleurs(attaquant, degatsB, couleursB, typeB);
  let blessureB = blessureSousCouleurs(bloqueur, degatsA, couleursA, typeA);
  const attaquantVit = !meurtSousCouleurs(attaquant, degatsB, couleursB, typeB);
  const bloqueurVit = !meurtSousCouleurs(bloqueur, degatsA, couleursA, typeA);
  let attaquantMeurt = !attaquantVit;
  let bloqueurMeurt = !bloqueurVit;
  if (attaquantVit && bloqueurVit) {
    // Bouclier de lumière (la Dame aux ailes d'or) : la PREMIÈRE attaque
    // ou magie ne touche pas — elle éteint le bouclier à sa place. Un coup de
    // capacité, lui, passe outre. La parade anti-sort de Salem, elle, n'absorbe
    // aucun dégât de combat. Le bouclier du bloqueur avale donc la frappe
    // de l'attaquant, celui de l'attaquant avale la riposte.
    const forceAttaquant = bloqueur?.bouclierLumiere ? 0
      : moteur.rpgDegatsApresReductionDistance(bloqueur, attaquant, attaquant.atk ?? 0);
    const forceBloqueur = attaquant?.bouclierLumiere ? 0
      : moteur.rpgDegatsApresReductionDistance(attaquant, bloqueur, bloqueur.atk ?? 0);
    attaquantMeurt = meurtSousCouleurs(attaquant, forceBloqueur, couleursB, 'attaque');
    bloqueurMeurt = meurtSousCouleurs(bloqueur, forceAttaquant, couleursA, 'attaque');
    blessureA += blessureSousCouleurs(attaquant, forceBloqueur, couleursB, 'attaque');
    blessureB += blessureSousCouleurs(bloqueur, forceAttaquant, couleursA, 'attaque');
  }
  return {
    attaquantMeurt,
    bloqueurMeurt,
    // Survivre blessé, c’est entrer en furie : l’IA ne l’oublie pas.
    attaquantFurie: attaquantMeurt ? 0 : furieGagnee(attaquant, blessureA),
    bloqueurFurie: bloqueurMeurt ? 0 : furieGagnee(bloqueur, blessureB),
  };
}

/** Menace offensive d’une créature : ce qu’elle pèse sur la course aux PV. */
function menace(entite) {
  return (entite?.atk ?? 0) * 1.2 + valeurEntite(entite) * 0.4;
}

/**
 * Les Contre-attaques qu'une VAGUE DE ZONE ennemie renvoie sur le visage du
 * sorcier qui envisage de lancer le sort (estimation en dégâts certains).
 * Chaque créature adverse que la vague atteint vraiment — ni protégée, ni
 * épargnée par sa parade — renvoie son ATK, même si elle meurt ou esquive.
 * Un sort se paie sur le sorcier qui l'a lancé.
 */
function degatsRipostesZone(duel, cote, carte, touchees) {
  const couleurs = cardColors(carte);
  return touchees.reduce((total, entite) => {
    if (!entite?.contreAttaque) return total;
    if (estProtegee(entite, couleurs) || horsDAtteinteDuSort(entite, carte)
      || paradeContreSort(entite, carte)) return total;
    return total + (Number(entite.atk) || 0);
  }, 0);
}

// ── Ciblage ─────────────────────────────────────────────────────────────────

function ciblesLegales(duel, cote, carte, portee) {
  const adv = autre(cote);
  const couleurs = cardColors(carte);
  if (portee === 'creature' || portee === 'combat') {
    return duel[adv].creatures.filter((entite) => !estProtegee(entite, couleurs)
      && !horsDAtteinteDuSort(entite, carte));
  }
  return [];
}

/**
 * Toutes les cibles envisageables pour un effet offensif, avec leur score :
 * les kills sur les plus grosses valeurs d’abord, le visage quand la carte
 * l’autorise (et surtout quand il est létal), sinon la menace principale.
 * `montant = null` évalue un combat d’arrivée sans montant fixe.
 */
function meilleuresOptionsOffensives(duel, cote, carte, { montant, sourceType, portee, profil, rng, attaquant = null, ciblesEcartees = null }) {
  const adv = autre(cote);
  const pvAdv = Math.max(0, duel[adv].pv ?? 0) + (duel[adv].bouclier ?? 0);
  const prets = duel[cote].creatures.filter((entite) => moteur.rpgPeutAttaquer(entite));
  const options = [];
  for (const entite of ciblesLegales(duel, cote, carte, portee)) {
    if (ciblesEcartees?.has(entite.id)) continue;
    // Une parade anti-sort bloque tout le sort adverse qui désigne sa
    // créature : l'IA évite de gaspiller une magie dessus si une autre cible
    // (ou le visage) se présente. Elle garde quand même l'option en dernier
    // recours — briser la parade a aussi sa valeur.
    const paradeAdverse = sourceType === 'magie' && carte?.kind === 'magie'
      && paradeContreSort(entite, carte);
    const kill = !paradeAdverse && montant != null && meurtSous(entite, montant, sourceType);
    // Une Contre-attaque riposte même si la cible est détruite ou esquive.
    // Une parade ordinaire sur l'attaquant peut cependant arrêter la riposte.
    const riposteFatale = attaquant && sourceType === 'attaque' && entite.contreAttaque
      && !(attaquant.bouclier > 0)
      && meurtSousCouleurs(attaquant, entite.atk, couleursEntite(entite), 'capacite');
    options.push({
      cibleId: entite.id,
      kill,
      bloque: paradeAdverse,
      score: paradeAdverse ? -2 : (kill ? 20 : 0) + menace(entite) - (riposteFatale ? 25 + valeurEntite(attaquant) : 0),
    });
  }
  // « Créature ou sorcier » : la magie le déclare dans `cibles`, l'arrivée du
  // Maître du marteau dans `arrivee.cibles` — le visage adverse est alors une
  // option de ciblage, y compris quand la table est vide.
  const peutViserSorcier = portee === 'sorcier'
    || portee === 'creature' && Boolean(carte?.cibles?.includes('sorcier')
      || carte?.arrivee?.cibles?.includes('sorcier'))
    || carte?.effet?.cible === 'sorcier';
  if (peutViserSorcier) {
    const degats = montant ?? 0;
    const lethal = degatsGarantis(duel, cote, prets) + degats >= pvAdv;
    options.push({
      cibleId: 'sorcier',
      kill: false,
      lethal,
      score: lethal ? 200 : pvAdv <= degats + 10 ? 12 : 2,
    });
  }
  options.sort((a, b) => b.score - a.score);
  if (options.length > 1 && profil.tauxErreur > 0 && rng() < profil.tauxErreur) {
    return options[Math.floor(rng() * options.length)];
  }
  return options[0] ?? null;
}

/** Les renforts ciblés se dépensent sur un allié, jamais sur la table entière. */
function rapiditeOuvreAttaque(entite) {
  return Boolean(entite && !moteur.rpgPeutAttaquer(entite)
    && moteur.rpgPeutAttaquer({ ...entite, rapiditeAccordee: true }));
}

function ciblesBuffIA(duel, cote, carte) {
  const effet = carte.effet;
  const valeur = e => (effet.atk ?? 0) * (e.attaquee ? 0.2 : 1)
    + (effet.def ?? 0) * 0.5 + (effet.envol && !e.envol ? 2 : 0)
    + (effet.volDeVie && !e.volDeVie ? Math.min(4, e.atk * 0.5) : 0)
    + (effet.rapidite && rapiditeOuvreAttaque(e) ? 4 : 0);
  return duel[cote].creatures.filter(e => e.pv > 0 && rpgCibleSortVisible(e) && cardById(e.carteId)?.kind !== 'site'
    && !moteur.rpgEstProtegee(e, cardColors(carte)) && !moteur.rpgEstProtegeeDesSorts(e, cardColors(carte)))
    .map(e => ({ cibleId: e.id, valeur: valeur(e) })).sort((a, b) => b.valeur - a.valeur);
}

/**
 * Cible automatique — contrat historique de `rpgCibleAuto` (le moteur et
 * l’interface l’utilisent pour la cible par défaut), en plus malin : kill,
 * menace principale, ou le sorcier quand c’est le meilleur coup.
 */
export function choisirCibleAutoIA(duel, cote, carte, options = {}) {
  if (carte?.effet?.type === 'buff' && ['creature', 'creature-amie'].includes(carte.effet.cible)) return ciblesBuffIA(duel, cote, carte)[0]?.cibleId ?? null;
  const { profil, rng } = optionsIA(duel, cote, options);
  if (carte?.kind === 'arme') {
    return meilleureCibleArme(duel, cote, carte);
  }
  if (carte?.arrivee?.type === 'combat') {
    return meilleuresOptionsOffensives(duel, cote, carte, {
      montant: carte.atk ?? 0, sourceType: 'capacite', portee: 'combat', profil, rng,
    })?.cibleId ?? null;
  }
  if (carte?.arrivee?.type === 'degats') {
    if (carte.arrivee.cible === 'toutes-autres') return null;
    return meilleuresOptionsOffensives(duel, cote, carte, {
      montant: carte.arrivee.amount ?? 0,
      sourceType: 'capacite',
      portee: carte.arrivee.cible === 'sorcier' ? 'sorcier' : carte.arrivee.cible === 'toutes-creatures' ? 'zone' : 'creature',
      profil,
      rng,
    })?.cibleId ?? null;
  }
  if (carte?.arrivee?.type === 'exil') {
    // `coutMax` (le Père des corbeaux) et `coutMin` (Susanoo) : seules les
    // créatures qui respectent le seuil de coût sont des cibles légales.
    const couleurs = cardColors(carte);
    const legale = (entite) => !estProtegee(entite, couleurs)
      && moteur.cibleRespecteCoutMax(carte, entite);
    const adverse = duel[autre(cote)].creatures.filter(legale)
      .map((entite) => ({ entite, score: menace(entite) + valeurEntite(entite) * 0.2 }))
      .sort((a, b) => b.score - a.score)[0]?.entite.id ?? null;
    if (adverse || carte.arrivee.adversaireSeulement) return adverse;
    return duel[cote].creatures.filter(legale)
      .sort((a, b) => valeurEntite(a) - valeurEntite(b))[0]?.id ?? null;
  }
  if (carte?.arrivee?.type === 'destruction-navire') {
    // Le Kraken ne peut couler qu'un navire adverse : le plus menaçant
    // d'abord, à défaut le plus gros. Sans navire, rien à désigner.
    const couleurs = cardColors(carte);
    const navires = duel[autre(cote)].creatures
      .filter((entite) => cardHasPrintedType(duelCardById(entite.carteId), 'Navire')
        && !estProtegee(entite, couleurs))
      .sort((a, b) => (menace(b) + valeurEntite(b) * 0.2) - (menace(a) + valeurEntite(a) * 0.2));
    return navires[0]?.id ?? null;
  }
  if (carte?.effet?.type === 'destruction-cible' || carte?.arrivee?.type === 'destruction-cible') {
    const legale = (entite) => duelCardById(entite.carteId)?.kind !== 'site' && moteur.cibleRespecteCoutMax(carte, entite);
    const adverse = ciblesLegales(duel, cote, carte, 'creature')
      .filter(legale)
      .sort((a, b) => Number(paradeContreSort(a, carte)) - Number(paradeContreSort(b, carte)) || menace(b) - menace(a))[0];
    if (adverse) return adverse.id;
    // Une arrivée qui vise les deux camps reste obligatoire même sans cible
    // adverse. Choisir l'allié le moins précieux, jamais la source elle-même.
    if (carte?.arrivee?.portee === 'tous') return duel[cote].creatures
      .filter((entite) => entite.id !== options.sourceId && legale(entite) && !estProtegee(entite, cardColors(carte)))
      .sort((a, b) => valeurEntite(a) - valeurEntite(b))[0]?.id ?? null;
    return null;
  }
  if (carte?.effet?.type === 'destruction-arme') {
    // Brise-lame : on désarme la plus grosse menace équipée que la protection
    // de couleur n'écarte pas. Sans arme adverse, aucune cible.
    return ciblesLegales(duel, cote, carte, 'creature')
      .filter((entite) => armesPortees(entite).length > 0)
      .sort((a, b) => Number(paradeContreSort(a, carte)) - Number(paradeContreSort(b, carte))
        || (menace(b) + valeurEntite(b) * 0.2) - (menace(a) + valeurEntite(a) * 0.2))[0]?.id ?? null;
  }
  if (carte?.arrivee?.type === 'exil-temporaire') {
    return duel[cote].creatures
      .filter((entite) => duelCardById(entite.carteId)?.kind !== 'site')
      .sort((a, b) => Number(b.pv < b.pvMax) - Number(a.pv < a.pvMax))[0]?.id ?? null;
  }
  if (carte?.arrivee?.type === 'renvoi-ou-destruction') {
    return duel[autre(cote)].creatures.filter((entite) => duelCardById(entite.carteId)?.kind !== 'site'
      && !estProtegee(entite, cardColors(carte)))
      .sort((a, b) => menace(b) - menace(a))[0]?.id ?? null;
  }
  if (carte?.arrivee?.type === 'retour-main' || carte?.effet?.type === 'retour-main') {
    return meilleureCibleRenvoiIA(duel, cote, carte);
  }
  if (carte?.arrivee?.type === 'debuff' || carte?.arrivee?.type === 'empeche-blocage' || carte?.arrivee?.type === 'silence') {
    // Le venin, la lune dévorée et la Professeure : marquer la plus grosse
    // menace admissible (sans retenter une cible déjà silencée).
    return meilleureCibleMarqueeIA(duel, cote, carte)?.id ?? null;
  }
  if (carte?.arrivee?.type === 'donne') {
    // Le Faiseur de passage : l'Infiltration va à l'allié le plus précieux.
    return meilleureCibleAmie(duel, cote, carte);
  }
  if (carte?.arrivee?.type === 'bouclier' && carte.arrivee.cible === 'creature-amie' && carte.arrivee.choisirCible) {
    // La Veilleuse choisit un allié déjà présent ; seule sur la table, le
    // moteur retombe sur elle-même après son arrivée.
    return meilleureCibleAmie(duel, cote, carte, options.sourceId);
  }
  if (carte?.arrivee?.type === 'soin-creatures' && carte.arrivee.cible === 'creature-amie' && carte.arrivee.choisirCible) {
    // Le soin ciblé tient compte du contexte en duel classique.
    return meilleureCibleSoinIA(duel, cote, carte);
  }
  if (carte?.effet?.cible === 'creature-amie') {
    return meilleureCibleAmie(duel, cote, carte);
  }
  if (carte?.effet?.type === 'combat' && carte.effet?.sourceCible === 'creature-amie') {
    // Le Défi du Jarl : la cible adverse d'abord (la plus menaçante qu'on
    // peut abattre), le champion allié étant choisi à part.
    return meilleuresOptionsOffensives(duel, cote, carte, {
      montant: null, sourceType: 'capacite', portee: 'combat', profil, rng,
    })?.cibleId ?? null;
  }
  if (carte?.effet?.type === 'blocage-force') {
    // L'Appât de la meute : on marque la plus grosse menace — elle devra se
    // jeter sur la prochaine attaque.
    return ciblesLegales(duel, cote, carte, 'creature')
      .sort((a, b) => menace(b) - menace(a))[0]?.id ?? null;
  }
  if (carte?.effet?.type === 'degats') {
    // Le Lien change le montant : un Vent rouge lié tue ce qu'un Vent rouge
    // nu ne fait que blesser, la cible choisie doit donc suivre.
    const degats = effetLie(carte, lienSatisfait(carte, duel[cote].creatures)) ?? carte.effet;
    // Le Grand Hiver frappe les deux tables : il ne désigne personne.
    if (degats.cible === 'toutes-autres') return null;
    return meilleuresOptionsOffensives(duel, cote, carte, {
      montant: degats.amount ?? 0,
      sourceType: 'magie',
      portee: degats.cible,
      profil,
      rng,
    })?.cibleId ?? null;
  }
  return null;
}

/**
 * Champion d'un duel (le Défi du Jarl) : la créature alliée qui tue
 * l'adversaire en y survivant, sinon la meilleure échange — en dernier
 * recours, la plus menaçante. Le combat est un échange de coups simultanés,
 * la simulation de blocage s'y applique telle quelle.
 */
export function choisirChampionDuelIA(duel, cote, cibleId = null) {
  const adv = autre(cote);
  const cible = duel[adv].creatures.find((entite) => entite.id === cibleId) ?? null;
  return duel[cote].creatures
    .map((entite) => {
      let score = menace(entite);
      if (cible) {
        const echange = resultatBlocage(entite, cible);
        if (echange.bloqueurMeurt && !echange.attaquantMeurt) score += 20 + valeurEntite(cible);
        else if (echange.bloqueurMeurt && echange.attaquantMeurt) score += valeurEntite(cible) - valeurEntite(entite);
        else if (echange.attaquantMeurt) score -= 15;
      }
      return { entite, score };
    })
    .sort((a, b) => b.score - a.score)[0]?.entite.id ?? null;
}

/**
 * Meilleur porteur pour une arme : la créature alliée **sans arme** la plus
 * précieuse — une seconde arme enverrait la première au cimetière, l'IA ne
 * paie jamais pour remplacer. Un mot-clé déjà porté (Envol sur une valkyrie)
 * ne se paie pas deux fois ; la protection contre la couleur de l'arme rend
 * la créature inéligible, comme pour un bouclier ami.
 */
function meilleureCibleArme(duel, cote, carte) {
  const couleurs = cardColors(carte);
  // Une arme qui blesse son porteur en s'attachant (la Hache de la banquise)
  // ne se confie pas à un mourant : le porteur doit survivre à la morsure.
  const morsure = Math.max(0, Number(carte?.blessurePorteur) || 0);
  const candidates = duel[cote].creatures
    .filter((entite) => porteurEquipementPertinentIA(entite, carte)
      && !entite.mur && !entite.arme && moteur.rpgArmeCompatible(carte, entite)
      && !estProtegee(entite, couleurs) && (entite.pv ?? 0) > morsure);
  // Une arme à défense négative dont la mort du porteur déclenche un gain
  // (le Licou du chien de sable, +1/−1) ne cherche pas le meilleur bras :
  // elle cherche le moins regrettable — un jeton, un mourant — puisque la
  // pioche est le but et le porteur le prix. La Lance de givre, désormais
  // à +1/+0, n'a pas ce déclencheur : tuer son porteur serait une perte sèche.
  const malusDef = Math.min(0, Number(carte?.bonus?.def) || 0);
  if (malusDef < 0 && carte?.porteurMeurt) {
    const condamnees = candidates.filter((entite) => (entite.pv ?? 0) + malusDef <= 0);
    if (condamnees.length) {
      return condamnees
        .map((entite) => ({ entite, score: valeurEntite(entite) + (entite.jeton ? -6 : 0) }))
        .sort((a, b) => a.score - b.score)[0]?.entite.id ?? null;
    }
  }
  return candidates
    .filter((entite) => malusDef >= 0 || carte?.porteurMeurt || (entite.pv ?? 0) + malusDef > 0)
    .map((entite) => {
      let score = valeurEntite(entite);
      if (carte.donne?.envol && entite.envol) score -= 3;
      if (carte.donne?.clairvoyance && !possedeClairvoyance(entite)) score += 2;
      if (carte.donne?.esquive && entite.esquive) score -= 1;
      if (carte.donne?.coupRapide && entite.coupRapide) score -= 3;
      // À malus égal, un porteur encore solide perd moins qu'un mourant.
      if (malusDef < 0) score += Math.min(3, Math.max(0, (entite.pv ?? 0) + malusDef)) * 0.25;
      return { entite, score };
    })
    .sort((a, b) => b.score - a.score)[0]?.entite.id ?? null;
}

/** Meilleure créature amie pour un renfort ciblé (bouclier…) : la plus précieuse. */
function meilleureCibleAmie(duel, cote, carte, sourceId = null, equipement = carte, ciblesLegales = null) {
  const couleurs = cardColors(carte);
  return duel[cote].creatures
    .filter((entite) => !ciblesLegales || ciblesLegales.has(entite.id))
    .filter((entite) => !['arme', 'equiper-cimetiere'].includes(carte.effet?.type) || porteurEquipementPertinentIA(entite, equipement))
    .filter((entite) => !estProtegee(entite, couleurs) && !horsDAtteinteDuSort(entite, carte))
    .filter((entite) => !carte.arrivee?.donneDefenseur || (entite.id !== sourceId && duelCardById(entite.carteId)?.kind !== 'site'))
    .filter((entite) => carte.effet?.type !== 'arme' || entite.pv + (carte.effet.def ?? 0) > 0)
    .map((entite) => ({ entite, score: valeurEntite(entite)
      + (carte.arrivee?.donneDefenseur && !estDefenseur(entite) ? Math.min(3, Math.max(0, entite.pv ?? 0)) : 0)
      + (carte.effet?.rapidite && rapiditeOuvreAttaque(entite) ? 4 : 0) }))
    .sort((a, b) => b.score - a.score)[0]?.entite.id ?? null;
}

/** Cible d'un soin d'arrivée : contexte tactique pour la Völva classique,
 * PV manquants puis valeur pour les autres cas. */
function meilleureCibleSoinIA(duel, cote, carte) {
  const couleurs = cardColors(carte);
  const candidats = duel[cote].creatures.filter((entite) => !estProtegee(entite, couleurs));
  if (carte.id === 'volva-soigneuse' && !duel.moba) {
    // Comme pour le choix demandé par le joueur, comparer le soin réellement
    // possible, l'attaque et une menace visible plutôt que les seuls PV perdus.
    // Les cibles d'attaque sont celles du duel individuel classique ; les
    // créatures adverses sont considérées au prochain tour, une fois prêtes.
    const enemy = autre(cote);
    return candidats.map((entite) => {
      const pv = Number(entite.pv) || 0;
      const soin = Math.min(Math.max(0, Number(carte.arrivee?.amount) || 0),
        Math.max(0, plafondSoinCreature(entite) - pv));
      const attaque = Math.min(10, Math.max(0, Number(entite.atk) || 0));
      const prete = moteur.rpgPeutAttaquer(entite);
      const defenseBase = defenseMaxSansArmure(entite, duelCardById(entite.carteId)?.def);
      const furiePerdue = soin > 0 && defenseSansArmure(entite) + soin >= defenseBase
        ? Math.max(0, Number(entite.furieBonusAtk) || 0) : 0;
      const menace = soin > 0 && !entite.bouclierLumiere && duel[enemy].creatures.some((adversaire) => {
        const force = Number(adversaire.atk) || 0;
        return !adversaire.mur && !adversaire.nePeutPasAttaquer && !estEtourdie(adversaire) && !(adversaire.gelToursRestants > 0)
          && !(adversaire.empecheAttaqueToursRestants > 0) && force >= pv && force < pv + soin
          && rpgCiblesIndividuellesClassique(duel, enemy, adversaire.id).cibles.includes(entite.id);
      });
      const valeur = valeurEntite(entite);
      // Une créature précieuse mérite aussi d'être consolidée, même si elle
      // récupère moins de PV et perd temporairement son bonus de Furie.
      const consolidation = soin > 0 ? Math.min(12, Math.max(0, valeur)) * (prete ? 0.55 : 0.1) : 0;
      return { entite, valeur, score: soin * (1 + attaque * (prete ? 0.2 : 0.08))
        + consolidation + (menace ? valeur * 2.5 : 0) + (soin > 0 && prete ? 0.5 : 0)
        - furiePerdue * (prete ? 0.5 : 0.2) };
    }).sort((a, b) => b.score - a.score || b.valeur - a.valeur)[0]?.entite.id ?? null;
  }
  return candidats.map((entite) => {
    const plafond = Number.isFinite(Number(entite.pvMax))
      ? Number(entite.pvMax)
      : Math.max(Number(entite.pv) || 0, Number(entite.def) || 0);
    return { entite, manque: Math.max(0, plafond - (Number(entite.pv) || 0)), valeur: valeurEntite(entite) };
  }).sort((a, b) => (b.manque - a.manque) || (b.valeur - a.valeur))[0]?.entite.id ?? null;
}

/**
 * La créature à marquer (le venin de la Vipère de verre, la lune dévorée de
 * Bakunawa) : la plus grosse menace adverse que la protection ne protège
 * pas. Sans victime légale, la fonction rend `null` — l'arrivée ne mordrait
 * personne, et la carte n'a alors rien à faire sur la table.
 */
function meilleureCibleMarqueeIA(duel, cote, carte) {
  const adv = autre(cote);
  const couleurs = cardColors(carte);
  return duel[adv].creatures
    .filter((entite) => !estProtegee(entite, couleurs)
      && !(carte?.arrivee?.type === 'silence' && entite.silence)
      && !horsDAtteinteDuSort(entite, carte))
    .map((entite) => ({ entite, score: menace(entite) + valeurEntite(entite) * 0.2 }))
    .sort((a, b) => b.score - a.score)[0]?.entite ?? null;
}

/**
 * Cible du renvoi en main (« bounce ») : la créature la plus lourde parmi
 * celles que le sort peut toucher — la menace adverse qui repart en main
 * (`cible: 'creature'`), ou sa propre créature la plus précieuse si une carte
 * renvoyait une alliée (`cible: 'creature-amie'`). La protection rend la
 * créature intouchable ; sans cible légale, la fonction rend `null`.
 */
function meilleureCibleRenvoiIA(duel, cote, carte) {
  const portee = carte?.effet?.cible ?? carte?.arrivee?.cible;
  const campCible = portee === 'creature-amie' ? duel[cote] : duel[autre(cote)];
  const couleurs = cardColors(carte);
  return campCible.creatures
    // Le Rebond borné (cavalier sans nom : coût 4 ou moins) ne désigne qu'une
    // cible sous le seuil ; sans `coutMax` sur la fiche, le filtre laisse tout passer.
    .filter((entite) => !estProtegee(entite, couleurs) && !horsDAtteinteDuSort(entite, carte)
      && moteur.cibleRespecteCoutMax(carte, entite))
    .map((entite) => ({ entite, score: menace(entite) + valeurEntite(entite) * 0.2,
      bloque: carte?.kind === 'magie' && campCible === duel[autre(cote)] && paradeContreSort(entite, carte) }))
    .sort((a, b) => Number(a.bloque) - Number(b.bloque) || b.score - a.score)[0]?.entite.id ?? null;
}

/**
 * Choisit ensemble les cibles de toutes les Attaques ciblées. Une attribution
 * est évaluée sur la probabilité de tuer chaque proie : les frappes sont ainsi
 * réparties quand plusieurs ennemis peuvent tomber, et ne se concentrent que
 * lorsqu'il faut cumuler leurs dégâts pour obtenir un kill.
 */
export function choisirCiblesRapidesIA(duel, cote, attaquantIds = [], options = {}) {
  const { profil } = optionsIA(duel, cote, options);
  const adv = autre(cote);
  const attaquants = [...new Set(attaquantIds)]
    .map((id) => duel[cote].creatures.find((entite) => entite.id === id))
    .filter((entite) => entite?.coupRapide);
  const ennemis = duel[adv].creatures;
  const pvAdv = Math.max(0, duel[adv].pv ?? 0) + (duel[adv].bouclier ?? 0);
  const degatsAuVisage = attaquants.reduce((somme, entite) => somme + (entite.atk ?? 0), 0);
  if (!ennemis.length && degatsAuVisage >= pvAdv) return {};
  if (!attaquants.length || !ennemis.length) return {};

  const candidats = attaquants.map((attaquant) => ({
    attaquant,
    cibles: duel.moba
      ? choixAttaque(attaquant, ciblesLegales(duel, cote, duelCardById(attaquant.carteId), 'combat').filter(cible => peutViserEnCombat(attaquant, cible))).cibles
      : rpgCiblesIndividuellesClassique(duel, cote, attaquant.id).cibles
        .map(id => duel[autre(cote)].creatures.find(cible => cible.id === id)).filter(Boolean),
  }));
  const attribution = {};
  let meilleureAttribution = {};
  let meilleurScore = -Infinity;

  const chanceDeTouche = (attaquant, cible) => {
    // Seule l'Esquive fait rater une attaque ; une arme imparable l'ignore.
    if (armeById(attaquant.arme?.carteId)?.immanquable) return 1;
    return 1 - moteur.rpgChanceEsquive(cible);
  };

  const evaluerAttribution = () => {
    let score = 0;
    for (const cible of ennemis) {
      const tirs = attaquants.filter((attaquant) => attribution[attaquant.id] === cible.id);
      if (!tirs.length) continue;

      // Distribution des dégâts possibles, en tenant compte des ratés et de
      // l'Esquive. Les dégâts excédentaires ne valent pas un kill supplémentaire.
      const pv = Math.max(1, Number(cible.pv ?? cible.def) || 1);
      let issues = new Map([[0, 1]]);
      for (const attaquant of tirs) {
        const degats = moteur.rpgDegatsApresReductionDistance(cible, attaquant, attaquant.atk);
        const chance = chanceDeTouche(attaquant, cible);
        const prochaines = new Map();
        for (const [total, probabilite] of issues) {
          prochaines.set(total, (prochaines.get(total) ?? 0) + probabilite * (1 - chance));
          prochaines.set(total + degats, (prochaines.get(total + degats) ?? 0) + probabilite * chance);
        }
        issues = prochaines;
      }

      let chanceKill = 0;
      let degatsMoyens = 0;
      for (const [degats, probabilite] of issues) {
        if (degats >= pv) chanceKill += probabilite;
        degatsMoyens += Math.min(pv, degats) * probabilite;
      }
      // Le nombre de kills domine l'évaluation ; menace et valeur départagent
      // les choix qui tuent autant de créatures.
      score += chanceKill * 100;
      score += (degatsMoyens / pv) * Math.min(30, menace(cible) + valeurEntite(cible) * 0.25)
        * 0.35 * (1 - profil.tauxErreur);
      if (cible.prioriteAttaqueRapide && !cible.attaquee) {
        score += chanceKill * 25 * (1 - profil.tauxErreur * 0.5);
      }
    }

    // Seules deux attaques ordinaires À distance échangent leurs volées.
    // Une Attaque ciblée n'expose pas l'attaquant à la volée ordinaire de la
    // cible ; le risque de Contre-attaque est évalué séparément juste après.
    for (const attaquant of attaquants) {
      const cible = ennemis.find((entite) => entite.id === attribution[attaquant.id]);
      if (!cible || attaquant.coupRapide || !(cible.coupRapide || cible.distance) || cible.contreAttaque || attaquant.bouclier > 0) continue;
      const degatsRetour = moteur.rpgDegatsApresReductionDistance(attaquant, cible, cible.atk);
      if (!meurtSousCouleurs(attaquant, degatsRetour, couleursEntite(cible), 'attaque')) continue;
      score -= chanceDeTouche(attaquant, cible) * (20 + valeurEntite(attaquant));
    }

    // Une Contre-attaque peut coûter cher même si la proie meurt : pénaliser
    // chaque frappe qui a une chance d'abattre son propre attaquant.
    for (const attaquant of attaquants) {
      const cible = ennemis.find((entite) => entite.id === attribution[attaquant.id]);
      if (!cible || !cible.contreAttaque || attaquant.bouclier > 0
          || !meurtSousCouleurs(attaquant, cible.atk, couleursEntite(cible), 'capacite')) continue;
      score -= chanceDeTouche(attaquant, cible) * (25 + valeurEntite(attaquant));
    }
    return score;
  };

  // Le champ est borné à cinq créatures par camp : même l'exploration complète
  // reste petite (au plus 5⁵ attributions), et évite la décision myope par tireur.
  const explorer = (index) => {
    if (index === candidats.length) {
      const score = evaluerAttribution();
      if (score > meilleurScore + 1e-9) {
        meilleurScore = score;
        meilleureAttribution = { ...attribution };
      }
      return;
    }
    const { attaquant, cibles } = candidats[index];
    if (!cibles.length) {
      explorer(index + 1);
      return;
    }
    for (const cible of cibles) {
      attribution[attaquant.id] = cible.id;
      explorer(index + 1);
    }
    delete attribution[attaquant.id];
  };

  explorer(0);
  return meilleureAttribution;
}

// ── Blocages ────────────────────────────────────────────────────────────────

/**
 * Les bloqueurs du camp adverse s’opposent aux attaquants déclarés.
 * Règle, dans l’ordre :
 *  1. ne pas mourir — si les dégâts non bloqués tuent le défenseur, on
 *     interpose ce qu’il faut, même à perte ;
 *  2. sinon, ne poser un bloqueur que sur un échange favorable (on tue
 *     l’attaquant) ou acceptable (échange mutuel de valeur au moins égale) ;
 *  3. jamais de blocage « dans le vide » : un bloqueur qui meurt sans tuer
 *     ni sauver la partie reste en réserve.
 */
export function choisirBloqueursIA(duel, coteAttaquant, attaquantIds = [], ciblesAttaque = {}, options = {}) {
  const coteDefense = autre(coteAttaquant);
  const { profil, rng } = optionsIA(duel, coteDefense, options);
  const ids = [...new Set(attaquantIds ?? [])];
  // Un attaquant rapide qui frappe une créature n'attaque plus : son attaque
  // s'arrête sur sa frappe — rien à bloquer.
  const attaquantsBloquables = duel[coteAttaquant].creatures
    .filter((entite) => ids.includes(entite.id) && !ciblesAttaque?.[entite.id]);
  // Les attaquants à 0 ATQ ne constituent pas une menace ordinaire.
  const attaquants = attaquantsBloquables.filter((entite) => (entite.atk ?? 0) > 0);
  const bloqueurs = duel[coteDefense].creatures.filter(peutBloquerEntite);
  const affectations = {};
  if (!attaquantsBloquables.length || !bloqueurs.length) return affectations;

  const legal = (attaquant, bloqueur) => peutBloquerAttaquant(bloqueur, attaquant)
    && !estProtegee(attaquant, cardColors(duelCardById(bloqueur.carteId)));

  const libres = new Set(bloqueurs.map((entite) => entite.id));
  const bloqueurParId = (id) => bloqueurs.find((entite) => entite.id === id);

  // 0) Blocages obligatoires : les créatures avec `doitBloquer` et celles
  // marquées par l'Appât de la meute / l'Embuscade DOIVENT être déclarées.
  // Ils bloquent la plus grosse menace légale, même à 0 ATQ si nécessaire.
  const bloqueursForces = bloqueurs.filter((entite) => entite.doitBloquer
    || entite.blocageForce?.par === coteAttaquant);
  const nombreBloqueursLegaux = (attaquant) => [...libres]
    .filter((id) => legal(attaquant, bloqueurParId(id)))
    .length;
  const parMenaceForcee = (a, b) => (b.atk ?? 0) - (a.atk ?? 0)
    || valeurEntite(b) - valeurEntite(a);
  for (const bloqueurForce of bloqueursForces) {
    if (!libres.has(bloqueurForce.id)) continue;
    const ciblesLegales = attaquantsBloquables.filter((attaquant) => legal(attaquant, bloqueurForce));
    const cible = ciblesLegales
        .filter((attaquant) => !(affectations[attaquant.id] ?? []).length)
        .sort(parMenaceForcee)[0]
      ?? [...ciblesLegales].sort(parMenaceForcee)[0];
    if (cible) {
      libres.delete(bloqueurForce.id);
      affectations[cible.id] = [...(affectations[cible.id] ?? []), bloqueurForce.id];
    }
  }

  const parMenace = [...attaquants]
    .sort((a, b) => (b.atk ?? 0) - (a.atk ?? 0) || valeurEntite(b) - valeurEntite(a));
  const menaceRestante = () => attaquants.reduce((somme, entite) => {
    const ids = affectations[entite.id] ?? [];
    if (!ids.length) return somme + (entite.atk ?? 0);
    // Un bloqueur n'arrête pas nécessairement tout un Overkill.
    const pvBloqueurs = ids.reduce((total, id) => total + Math.max(0, Number(bloqueurParId(id)?.pv) || 0), 0);
    return somme + (entite.overkill ? Math.max(0, (entite.atk ?? 0) - pvBloqueurs) : 0);
  }, 0);
  const pvDefense = () => Math.max(0, duel[coteDefense].pv ?? 0) + (duel[coteDefense].bouclier ?? 0);

  const scoreBlocage = (attaquant, bloqueur) => {
    const { attaquantMeurt, bloqueurMeurt, attaquantFurie, bloqueurFurie } = resultatBlocage(attaquant, bloqueur);
    // Protection : un bloqueur protégé contre la couleur de l'attaquant
    // encaisse tout sans une égratignure. Il arrête l'attaque gratuitement et
    // ne peut pas mourir de cet échange — l'IA ne laisse jamais passer une
    // telle aubaine, quel que soit son seuil d'agressivité.
    const bloqueurImmunise = estProtegee(bloqueur, couleursEntite(attaquant));
    const forceAttaquant = moteur.rpgDegatsApresReductionDistance(bloqueur, attaquant, attaquant.atk ?? 0);
    const degatsRecus = degatsSubis(bloqueur, forceAttaquant, couleursEntite(attaquant), 'attaque');
    // Bloquer un Overkill n'épargne que la part absorbée par le bloqueur :
    // l'excédent frappera quand même le sorcier.
    const degatsEvites = Math.min(
      Math.max(0, forceAttaquant - excesOverkill(attaquant, bloqueur)),
      pvDefense(),
    );
    const furie = bloqueurFurie * 0.9 - attaquantFurie * 1.6;
    if (bloqueurImmunise) {
      return (attaquantMeurt ? 24 : 14) + degatsEvites * 0.15 + furie;
    }
    // 1) On tue sans mourir : toujours excellent.
    if (attaquantMeurt && !bloqueurMeurt) return 20 + valeurEntite(attaquant) + degatsEvites * 0.15 + furie;
    if (attaquantMeurt && bloqueurMeurt) {
      const ecart = valeurEntite(attaquant) - valeurEntite(bloqueur);
      if (ecart >= -0.7) return 8 + ecart + degatsEvites * 0.08 + furie;
      return -Infinity;
    }
    // 2) Les deux survivent : on érode l'attaquant et on évite des dégâts.
    //    Rentable si ça ne nourrit pas une Furie adverse dévastatrice.
    if (!attaquantMeurt && !bloqueurMeurt) {
      // Nourrir la Furie 3 du Jarl (+3/+0 tant qu'il reste blessé) reste très coûteux.
      if (attaquantFurie >= 2) return -Infinity;
      // Érosion utile : on inflige des dégâts sans mourir, et on évite la frappe au visage.
      return degatsEvites * 0.35 - degatsRecus * 0.18 + furie;
    }
    // 3) Chump pur (bloqueur meurt, attaquant survit) : jamais en phase normale — réservé à l'urgence létale.
    return -Infinity;
  };
  // Seuil plus strict : on ne bloque que les bons échanges. Un échange
  // douteux reste en réserve pour la phase de survie.
  const seuil = profil.style === 'agressif' ? -0.6 : profil.style === 'prudent' ? 0.8 : 0;

  // Le Grand Voile blanc annule tous les dégâts de combat de ce tour : un
  // blocage volontaire n'évite plus rien. Les déclarations obligatoires
  // ci-dessus (blocage forcé, Tours) restent dues au moteur ;
  // tout le reste demeure en réserve.
  if (duel.brouillardCombat) return affectations;

  // 1) Échanges favorables : traiter d'abord les attaques qui ont peu de
  // bloqueurs légaux. Un volant ne doit pas être dépensé sur une attaque au
  // sol si lui seul peut arrêter une autre créature volante.
  const parRarete = [...parMenace].sort((a, b) => nombreBloqueursLegaux(a) - nombreBloqueursLegaux(b)
    || (b.atk ?? 0) - (a.atk ?? 0) || valeurEntite(b) - valeurEntite(a));
  for (const attaquant of parRarete) {
    if ((affectations[attaquant.id] ?? []).length) continue;
    const candidats = [...libres]
      .map(bloqueurParId)
      .filter((bloqueur) => legal(attaquant, bloqueur))
      .map((bloqueur) => ({ bloqueur, score: scoreBlocage(attaquant, bloqueur) }))
      .filter((candidat) => Number.isFinite(candidat.score) && candidat.score > seuil)
      .sort((a, b) => b.score - a.score);
    if (!candidats.length) continue;
    if (profil.tauxErreur > 0 && rng() < profil.tauxErreur) continue;
    const choisi = candidats[0].bloqueur;
    libres.delete(choisi.id);
    affectations[attaquant.id] = [choisi.id];
  }

  // 2) Urgence vitale : si les dégâts non bloqués nous tuent, on interpose
  //    le minimum — et on choisit les corps les moins précieux, jetons d'abord.
  //    La vie n'a de prix que quand elle évite la mort.
  if (menaceRestante() >= pvDefense() && pvDefense() > 0) {
    // Bloquer les plus grosses menaces d'abord évite de gaspiller un jeton sur un 1/1 pendant qu'un 6/6 passe.
    for (const attaquant of parMenace) {
      if (menaceRestante() < pvDefense()) break;
      if ((affectations[attaquant.id] ?? []).length) continue;
      const candidats = [...libres]
        .map(bloqueurParId)
        .filter((bloqueur) => legal(attaquant, bloqueur))
        .sort((a, b) => {
          // Face à Overkill, retenir le plus de dégâts possible prime : un
          // petit bloqueur peut laisser passer un coup encore létal.
          if (attaquant.overkill) {
            const difference = excesOverkill(attaquant, a) - excesOverkill(attaquant, b);
            if (difference) return difference;
          }
          // Jetons d'abord, puis valeur la plus faible, puis défense la plus faible
          const jetonA = a.jeton ? 0 : 1;
          const jetonB = b.jeton ? 0 : 1;
          if (jetonA !== jetonB) return jetonA - jetonB;
          const vA = valeurEntite(a);
          const vB = valeurEntite(b);
          if (vA !== vB) return vA - vB;
          return (a.pv ?? 0) - (b.pv ?? 0);
        });
      if (!candidats.length) continue;
      // En urgence il faut parfois plusieurs sacrifices pour éviter le létal :
      // ne pas renoncer au premier au seul motif qu'un autre bloqueur existe.
      // Ne pas gaspiller un corps incapable d'absorber un seul point d'Overkill.
      const choisi = candidats.find((bloqueur) => (attaquant.atk ?? 0) > excesOverkill(attaquant, bloqueur));
      if (!choisi) continue;
      libres.delete(choisi.id);
      affectations[attaquant.id] = [choisi.id];
    }
    // Une seule créature ne suffit pas toujours contre Overkill : les
    // bloqueurs encore libres peuvent se regrouper pour absorber le reste.
    for (const attaquant of parMenace.filter((e) => e.overkill && (affectations[e.id] ?? []).length)) {
      if (menaceRestante() < pvDefense()) break;
      const candidats = [...libres].map(bloqueurParId)
        .filter((bloqueur) => legal(attaquant, bloqueur) && (bloqueur.pv ?? 0) > 0)
        .sort((a, b) => (b.pv ?? 0) - (a.pv ?? 0) || valeurEntite(a) - valeurEntite(b));
      for (const bloqueur of candidats) {
        if (menaceRestante() < pvDefense()) break;
        libres.delete(bloqueur.id);
        affectations[attaquant.id].push(bloqueur.id);
      }
    }
  }
  return affectations;
}

// ── Attaques ────────────────────────────────────────────────────────────────

function attaquantsPrets(duel, cote) {
  return duel[cote].creatures.filter(moteur.rpgPeutAttaquer);
}

/**
 * Une attaque à 0 n'a aucun sens sauf si son arme porte un déclencheur qui
 * part à l'attaque (Boussole du Hoggar, Harnais du méhari) — même un 0/3
 * peut alors rapporter une carte ou un mana.
 */
function peutAttaquerUtile(entite, duel, cote) {
  const atk = Number(entite?.atk) || 0;
  const tribut = tributActif(entite);
  const peutPayer = tribut > 0 && Number(duel?.[cote]?.pv) > tribut;
  if (atk > 0 || peutPayer) return true;
  const arme = armeById(entite?.arme?.carteId);
  return Boolean(arme?.porteurAttaque);
}

/** Montant actif d'un mot-clé Tribut. Overkill n'en reçoit ni le bonus ni le prix. */
function tributActif(entite) {
  return estNeutraliseeEnCombat(entite) || entite?.overkill
    ? 0 : Math.max(0, Number(entite?.tribut) || 0);
}

/** Modélise le paiement séquentiel de la déclaration. Un contact direct réussi
 * ajoute ensuite le même montant par le transfert ; Overkill ne le reçoit pas. */
function forcesFrappeDirecte(duel, cote, attaquants) {
  let pv = Math.max(0, Number(duel?.[cote]?.pv) || 0);
  const forces = new Map();
  for (const entite of attaquants) {
    const tribut = tributActif(entite);
    const paye = tribut > 0 && pv > tribut;
    if (paye) pv -= tribut;
    forces.set(entite.id, {
      force: Math.max(0, Number(entite?.atk) || 0) + (paye ? tribut : 0),
      transfert: paye ? tribut : 0,
      montant: paye ? tribut : 0,
      paye,
    });
  }
  return forces;
}

/**
 * Dégâts au visage garantis quel que soit le blocage adverse : chaque
 * bloqueur ne peut encaisser qu’un attaquant, donc les K plus gros coups
 * peuvent être retenus — le reste passe. L’Attaque ciblée, elle, ne détourne des
 * dégâts que si l’IA choisit la frappe (`choisirCiblesRapidesIA`) : ce calcul
 * majore donc légèrement les dégâts quand un rapide peut abattre une créature.
 */
function degatsGarantis(duel, cote, prets) {
  const adv = autre(cote);
  const bloqueurs = duel[adv].creatures.filter(peutBloquerEntite);
  // Une attaque ciblée ne peut atteindre le sorcier tant qu'une créature
  // adverse est présente, qu'elle puisse bloquer ou non.
  const attaquantsDirects = prets.filter((entite) => !entite.coupRapide || !duel[adv].creatures.length);
  const bloquablePar = (attaquant) => bloqueurs.some((bloqueur) => peutBloquerAttaquant(bloqueur, attaquant)
    && !estProtegee(attaquant, cardColors(duelCardById(bloqueur.carteId))));
  // Seuls les attaquants qui ne seront pas bloqués paient et reçoivent le
  // Tribut. Les bloqueurs retiennent d'abord les frappes de base les plus fortes.
  const susceptibles = attaquantsDirects.filter(bloquablePar)
    .sort((a, b) => (Number(b.atk) || 0) - (Number(a.atk) || 0) || valeurEntite(b) - valeurEntite(a));
  const retenus = new Set(susceptibles.slice(0, Math.min(bloqueurs.length, susceptibles.length)).map((e) => e.id));
  const sansBloqueur = attaquantsDirects.filter((attaquant) => !retenus.has(attaquant.id));
  const forces = forcesFrappeDirecte(duel, cote, sansBloqueur);
  return sansBloqueur.reduce((total, attaquant) => {
    const force = forces.get(attaquant.id);
    return total + (force?.force ?? Math.max(0, Number(attaquant.atk) || 0)) + (force?.transfert ?? 0);
  }, 0);
}

/**
 * Quelles créatures le sorcier engage à l’attaque.
 *
 * La déclaration s’évalue comme un tout : l’adversaire répond par ses
 * meilleurs blocages (simulés avec le même évaluateur que nos propres
 * blocages), et l’assaut ne vaut que s’il rapporte au moins ce qu’il coûte —
 * dégâts au visage, créatures tuées, créatures perdues. On retire alors les
 * attaquants qui coûtent cher jusqu’à ce que la déclaration soit rentable :
 * un attaquant « gratuit » ou dominant tire toujours, un assaut suicidaire
 * reste au camp. La ligne létale, elle, envoie tout le monde.
 */
export function choisirAttaquantsIA(duel, cote, options = {}) {
  const { profil } = optionsIA(duel, cote, options);
  const pretsBruts = attaquantsPrets(duel, cote);
  // Jamais d'attaque à 0 sans déclencheur — la Porteuse 0/3, une Tour 0/4 ne
  // frappent pas : elles se tapent pour rien et ne bloquent plus ensuite.
  const prets = pretsBruts.filter((entite) => peutAttaquerUtile(entite, duel, cote)).filter((entite) => {
    const ennemis = duel[autre(cote)].creatures;
    return !entite.coupRapide || !ennemis.length
      || ennemis.some((cible) => !estProtegee(cible, couleursEntite(entite)));
  });
  if (!prets.length) return [];
  const adv = autre(cote);
  const pvAdv = Math.max(0, duel[adv].pv ?? 0) + (duel[adv].bouclier ?? 0);

  // Le Grand Voile blanc : aucun dégât de combat ce tour, ni sur les créatures
  // ni sur le sorcier. Attaquer n'y perce rien et engage les créatures pour
  // rien — seul un déclencheur « quand le porteur attaque » rapporte encore
  // quelque chose. L'IA garde son tour de frappe.
  if (duel.brouillardCombat) {
    return prets
      .filter((entite) => Boolean(armeById(entite?.arme?.carteId)?.porteurAttaque))
      .map((entite) => entite.id);
  }

  // Létal garanti : on envoie tout, même dans des échanges — conclure prime.
  if (!duel[adv].creatures.length && degatsGarantis(duel, cote, prets) >= pvAdv) return prets.map((entite) => entite.id);

  // Course : si l’adversaire nous abat au tour suivant, la défense ne sauvera
  // pas la partie — on accepte des assauts moins rentables pour presser.
  const menaceAdverse = duel[adv].creatures
    .reduce((somme, entite) => somme + (entite?.atk ?? 0), 0);
  const enCourse = menaceAdverse >= (duel[cote].pv ?? 0) + (duel[cote].bouclier ?? 0);

  const evaluation = (ensemble) => {
    // L’Attaque ciblée choisit : la frappe sur une créature (valeur comptée à
    // part) arrête l'attaque — ni blocage, ni dégâts au visage —, et l'attaquant
    // qui s'en passe combat comme les autres.
    const ciblesRapides = choisirCiblesRapidesIA(duel, cote, ensemble.map((entite) => entite.id), options);
    const blocages = choisirBloqueursIA(duel, cote, ensemble.map((entite) => entite.id), ciblesRapides, options);
    const frappesDirectes = ensemble.filter((entite) => !ciblesRapides[entite.id]
      && !(blocages[entite.id] ?? []).length);
    const forcesDirectes = forcesFrappeDirecte(duel, cote, frappesDirectes);
    let face = 0;
    let notrePerte = 0;
    let leurPerte = 0;
    let notreFurie = 0;
    let leurFurie = 0;
    // Une attaque arrêtée par un bloqueur protégé contre sa couleur ne rend
    // rien : pas de percée, aucune blessure à l'adversaire, et notre créature
    // s'entame pour rien. Ce gaspillage compte contre la déclaration — sinon
    // l'assaut paraît « neutre » et l'IA tire dans le mur.
    let gaspillage = 0;
    for (const attaquant of ensemble) {
      // Sa frappe l'a arrêté avant les blessures de combat.
      if (ciblesRapides[attaquant.id]) continue;
      const idsBloqueurs = blocages[attaquant.id] ?? [];
      const bloqueur = idsBloqueurs.length
        ? duel[adv].creatures.find((entite) => entite.id === idsBloqueurs[0])
        : null;
      if (!bloqueur) {
        const frappe = forcesDirectes.get(attaquant.id);
        face += (frappe?.force ?? Math.max(0, Number(attaquant.atk) || 0)) + (frappe?.transfert ?? 0);
        continue;
      }
      // Overkill : l'excédent perce le bloqueur et frappe le sorcier, comme
      // dans le moteur, avant même l'issue simultanée de l'échange.
      face += excesOverkill(attaquant, bloqueur);
      const echange = resultatBlocage(attaquant, bloqueur);
      const couleursAttaquant = couleursEntite(attaquant);
      if (estProtegee(bloqueur, couleursAttaquant)) {
        const forceBloqueur = moteur.rpgDegatsApresReductionDistance(attaquant, bloqueur, bloqueur.atk ?? 0);
        gaspillage += 1.2 + degatsSubis(attaquant, forceBloqueur, couleursEntite(bloqueur), 'attaque') * 0.25;
      }
      if (echange.attaquantMeurt) notrePerte += perteAttaquant(attaquant);
      else notreFurie += echange.attaquantFurie * 0.8;
      if (echange.bloqueurMeurt) leurPerte += valeurEntite(bloqueur);
      else leurFurie += echange.bloqueurFurie * 0.8;
    }
    for (const [id, cibleId] of Object.entries(ciblesRapides)) {
      const attaquant = ensemble.find((entite) => entite.id === id);
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (!attaquant || !cible) continue;
      const degats = moteur.rpgDegatsApresReductionDistance(cible, attaquant, attaquant.atk);
      if (meurtSousCouleurs(cible, degats, couleursEntite(attaquant), 'attaque')) {
        leurPerte += valeurEntite(cible);
      } else {
        leurPerte += menace(cible) * 0.3;
      }
      // La riposte touche l'attaquant même si la proie meurt ou esquive.
      if (cible.contreAttaque && !(attaquant.bouclier > 0)
          && meurtSousCouleurs(attaquant, cible.atk, couleursEntite(cible), 'capacite')) {
        notrePerte += perteAttaquant(attaquant);
      }
    }
    return {
      face,
      notrePerte,
      leurPerte,
      gaspillage,
      score: face + leurPerte - notrePerte + notreFurie - leurFurie - gaspillage,
    };
  };

  const seuil = profil.style === 'agressif' ? -2 : profil.style === 'prudent' ? 1.5 : 0;
  const seuilActif = enCourse ? Math.min(seuil, -6) : seuil;
  const acceptable = (ev) => ev.score >= seuilActif || ev.face >= pvAdv;

  let ensemble = [...prets];
  let ev = evaluation(ensemble);
  while (ensemble.length && !acceptable(ev)) {
    // On retire l’attaquant dont la contribution est la plus négative.
    let pire = null;
    let pireDelta = Infinity;
    for (const attaquant of ensemble) {
      const sans = ensemble.filter((entite) => entite.id !== attaquant.id);
      const delta = ev.score - evaluation(sans).score;
      if (delta < pireDelta) {
        pireDelta = delta;
        pire = attaquant;
      }
    }
    ensemble = ensemble.filter((entite) => entite.id !== pire.id);
    ev = evaluation(ensemble);
  }
  return ensemble.map((entite) => entite.id);
}

// ── Phase principale : quoi jouer ───────────────────────────────────────────

function compterBesoins(main) {
  const besoins = Object.fromEntries(RPG_ELEMENTS.map((couleur) => [couleur, 0]));
  for (const id of main) {
    const carte = duelCardById(id) ?? magieById(id);
    if (!carte) continue;
    // `cardColorCost` couvre les deux écritures du catalogue : les pips
    // explicites (`colorCost`) des bicolores, et le pip d'élément des
    // cartes monocolores — Neige comprise.
    for (const [couleur, quantite] of Object.entries(cardColorCost(carte))) {
      besoins[couleur] = (besoins[couleur] ?? 0) + quantite;
    }
  }
  return besoins;
}

/** Nouveau mana du banc d'essai : combler d'abord les pips manquants des
 * cartes en main, sans jamais regarder le paquet caché. Un coût proche du
 * prochain tour compte davantage qu'une mythique encore lointaine. */
export function choisirCouleurManaIA(duel, cote = 'sorcier') {
  const camp = duel[cote];
  const capacite = camp?.manaMax ?? {};
  const total = RPG_ELEMENTS.reduce((somme, couleur) => somme + (capacite[couleur] ?? 0), 0);
  const cartes = (camp?.main ?? []).map((id) => duelCardById(id) ?? magieById(id) ?? armeById(id)).filter(Boolean);
  const besoins = compterBesoins(camp?.main ?? []);
  return [...(camp?.couleurs ?? [])].sort((a, b) => {
    const score = (couleur) => {
      const disponible = capacite[couleur] ?? 0;
      let valeur = (besoins[couleur] ?? 0) / (disponible + 1);
      for (const carte of cartes) {
        const manque = (cardColorCost(carte)[couleur] ?? 0) - disponible;
        if (manque <= 0) continue;
        valeur += carte.cost <= total + 1 ? 5 : carte.cost <= total + 3 ? 2 : 0.5;
        if (manque === 1 && carte.cost <= total + 1) valeur += 5;
      }
      return valeur;
    };
    return score(b) - score(a) || RPG_ELEMENTS.indexOf(a) - RPG_ELEMENTS.indexOf(b);
  })[0] ?? null;
}

/** Parmi les terrains en main, celui qui ouvre le plus de coups. */
export function choisirTerrainIA(duel, cote) {
  const camp = duel[cote];
  const terrains = camp.main.filter((id) => terrainById(id));
  if (!terrains.length) return null;
  if (terrains.length === 1) return terrains[0];

  const sources = {};
  for (const couleur of RPG_ELEMENTS) sources[couleur] = 0;
  for (const terrain of camp.terrains) {
    for (const couleur of terrainManaColors(terrain.carteId)) {
      sources[couleur] = (sources[couleur] ?? 0) + 1;
    }
  }
  for (const couleur of Object.keys(camp.mana)) {
    sources[couleur] = (sources[couleur] ?? 0) + (camp.mana[couleur] ?? 0);
  }

  const besoins = compterBesoins(camp.main.filter((id) => !terrainById(id)));
  const gain = (id) => terrainManaColors(id)
    .reduce((somme, couleur) => somme
      + Math.min(1, Math.max(0, (besoins[couleur] ?? 0) - (sources[couleur] ?? 0))), 0);
  return [...terrains].sort((a, b) => gain(b) - gain(a))[0];
}

/**
 * Mulligan d’ouverture du sorcier : il renvoie ce qu’il ne pourra pas lancer.
 * Une main sans terrain ne joue rien, une main que de terrains ne gagne pas de
 * duel. Niveau Récit, il garde sa main : la tour doit rester racontable.
 * Retourne la liste des indices de main à écarter (vide = on garde tout).
 */
export function choisirMulliganIA(duel, cote = 'sorcier', options = {}) {
  const profil = options.profil ?? rpgProfilIA(duel?.[cote]?.ia ?? null);
  const main = duel?.[cote]?.main ?? [];
  if (main.length < 2 || profil.niveau === 'recit') return [];
  // Les terrains ne servent plus : chercher des créatures jouables sans
  // sacrifice pour commencer, sans écarter les sorts et armes gratuitement jouables.
  const creatures = main.filter((id) => {
    const carte = duelCardById(id);
    return carte && ['creature', 'hero'].includes(carte.kind) && (carte.cost ?? 0) <= 4;
  }).length;
  return main.flatMap((id, index) => {
    const carte = duelCardById(id);
    return terrainById(id) || (creatures < 2 && carte && ['creature', 'hero'].includes(carte.kind) && carte.cost >= 5) ? [index] : [];
  });
}

/** Couleur à préférer quand un terrain flexible (Pétra…) s’engage. */
export function couleurEngagement(carteTerrain, main = []) {
  const id = typeof carteTerrain === 'string' ? carteTerrain : carteTerrain?.carteId ?? carteTerrain?.id;
  const couleurs = terrainManaColors(id);
  if (couleurs.length <= 1) return couleurs[0] ?? null;
  const besoins = compterBesoins(main);
  return [...couleurs].sort((a, b) => (besoins[b] ?? 0) - (besoins[a] ?? 0))[0];
}

/** Petite entité fictive pour évaluer un combat d’arrivée sans toucher la partie.
 *  `duel` fourni : l’entité naît avec la Résonance déjà en table, comme en jeu. */
function entiteDeSecours(carte, duel = null) {
  const resonance = duel ? moteur.rpgBonusResonance(duel, carte) : 0;
  const resonanceDefense = duel ? moteur.rpgBonusResonance(duel, carte, 'def') : 0;
  return {
    id: 'simulation',
    carteId: carte.id,
    atk: (carte.atk ?? 0) + resonance,
    def: (carte.def ?? 0) + resonanceDefense,
    pv: (carte.def ?? 0) + resonanceDefense,
    pvMax: (carte.def ?? 0) + resonanceDefense,
    bouclier: 0,
    esquive: Boolean(carte.esquive),
    contreAttaque: Boolean(carte.contreAttaque),
    protection: null,
  };
}

/**
 * Score d’une carte jouable maintenant, avec sa cible éventuelle.
 * Retourne null si la carte est injouable (pas de cible légale requise).
 */
function scoreCarte(duel, cote, carte, profil, rng, ciblesCondamnees = null) {
  const adv = autre(cote);
  const camp = duel[cote];
  const pvAdv = Math.max(0, duel[adv].pv ?? 0) + (duel[adv].bouclier ?? 0);
  const manquePv = Math.max(0, (camp.pvMax ?? camp.pv) - camp.pv);
  // Le Prix en PV (set Ténèbres) : sous le seuil, la carte est injouable —
  // le moteur la refuserait de toute façon (`rpgPeutPayer`).
  if ((carte.prixPv ?? 0) > 0 && camp.pv <= carte.prixPv) return { score: 0, cibleId: null };
  // L'arrivée est légale mais mortelle : l'IA classique évite de perdre.
  if (!duel.moba && carte.arrivee?.type === 'payer-vie-pioche' && camp.pv <= carte.arrivee.amount) return { score: 0, cibleId: null };
  // Les sorts et armes ne coûtent plus de mana. Pour les créatures, le coût
  // imprimé garde de l'importance car il détermine les sacrifices.
  const cout = (['creature', 'hero'].includes(carte.kind) ? Math.max(0, carte.cost ?? 0) : 0)
    + Math.max(0, Number(carte.prixPv) || 0) * 0.6;

  if (carte.kind === 'magie' || magieById(carte.id)) {
    // Le Lien : le sorcier lit l'effet **réellement résolu** — un Vent rouge
    // qui vaut 4 dégâts avec son Daimyō ne se joue pas au score d'un 2.
    const effet = effetLie(carte, lienSatisfait(carte, camp.creatures)) ?? {};
    if (effet.type === 'destruction-totale') {
      // La protection de couleur et le Serpent du monde (protégé des magies)
      // écartent la vague : la créature survit sans rien encaisser. Une
      // créature tenace meurt bien, mais revient au tour suivant avec 1 point
      // de défense : la vague vaut donc un peu moins contre elle.
      const pertes = (c) => duel[c].creatures
        .filter((entite) => !estProtegee(entite, cardColors(carte)) && !horsDAtteinteDuSort(entite, carte)
          // Une parade adverse encaisse la vague à la place de sa porteuse ;
          // les parades du camp du lanceur ne protègent pas de son propre sort.
          && (c !== adv || !paradeContreSort(entite, carte)))
        .reduce((somme, entite) => somme + valeurEntite(entite)
          * (entite.tenaciteDisponible ? 0.7 : 1), 0);
      // Même les créatures détruites ripostent sur le sorcier.
      const ripostes = degatsRipostesZone(duel, cote, carte, duel[adv].creatures);
      const gain = pertes(adv) - pertes(cote) - ripostes;
      return { score: gain > 0 ? 4 + gain - cout * 0.3 : 0, cibleId: null };
    }
    if (effet.type === 'destruction-coutmax') {
      // Le jugement, et la Neige noire qui le complète de gel : la vague ne
      // brise que les créatures assez petites, dans les camps qu'elle couvre
      // (`cible: 'creatures-adverses'` épargne le camp du lanceur). La
      // protection de couleur et le Serpent du monde écartent la vague ;
      // l'Esquive de la cible en annule la destruction à son taux d'échec.
      const couleursSort = cardColors(carte);
      const seuil = Number(effet.coutMax) || 0;
      const camps = effet.cible === 'creatures-adverses' ? [adv] : [cote, adv];
      const couvertes = camps.flatMap((camp) => duel[camp].creatures
        .filter((entite) => !estProtegee(entite, couleursSort) && !horsDAtteinteDuSort(entite, carte)
          && (camp !== adv || !paradeContreSort(entite, carte))));
      const brisees = couvertes
        .filter((entite) => (duelCardById(entite.carteId)?.cost ?? 0) <= seuil);
      // Chaque Contre-attaque atteinte riposte, même si elle est détruite.
      const ripostes = degatsRipostesZone(duel, cote, carte, duel[adv].creatures);
      const gain = brisees.reduce((somme, entite) => somme
        + valeurEntite(entite)
          * (1 - moteur.rpgChanceEsquive(entite))
          * (entite.tenaciteDisponible ? 0.7 : 1), 0)
        + (effet.gel ? (couvertes.length - brisees.length) * 1.2 : 0)
        - ripostes;
      return { score: gain > 0 ? 4 + gain - cout * 0.3 : 0, cibleId: null };
    }
    if (effet.type === 'degats') {
      const montant = effet.amount ?? 0;
      if (effet.cible === 'toutes-creatures') {
        // La protection de couleur (ou le Serpent du monde, contre les magies)
        // fait écran à la vague : la créature ne perd rien, l'IA ne compte donc
        // ni sa mort ni sa blessure — un sort de Braise jeté sur une table
        // protégée n'est pas un balayage, c'est du mana perdu.
        const couleursSort = cardColors(carte);
        const touchees = duel[adv].creatures
          .filter((entite) => !estProtegee(entite, couleursSort) && !horsDAtteinteDuSort(entite, carte)
            // La parade épargne sa porteuse et tombe : l'IA ne compte ni sa
            // mort ni sa blessure dans la valeur de la vague.
            && !paradeContreSort(entite, carte));
        const tues = touchees.filter((entite) => meurtSous(entite, montant, 'magie'));
        const blessees = touchees
          .filter((entite) => !meurtSous(entite, montant, 'magie') && degatsApresEsquive(entite, montant, 'magie') > 0);
        // Une seconde vague (`echo`, le Nuage de cendres) ne tue pas encore :
        // elle retombe au début du prochain tour de son lanceur, l'adversaire
        // a donc son tour entier pour jouer. Elle vaut moins qu'un dégât
        // immédiat, mais elle use le bord de table.
        const echoMontant = Math.max(0, Number(effet.echo?.amount) || 0);
        const echo = echoMontant > 0
          ? (touchees.length - tues.length) * echoMontant * 0.35
          : 0;
        const chanceGel = Math.min(1, Math.max(0, Number(effet.gelChance) || 0));
        // Chaque Contre-attaque touchée — même tuée ou esquivée —
        // renvoie ses dégâts sur le sorcier lanceur.
        const ripostes = degatsRipostesZone(duel, cote, carte, touchees);
        const gain = tues.reduce((somme, entite) => somme + valeurEntite(entite), 0) + blessees.length * 1.2 + echo
          // Le gel de zone fige les survivantes réellement touchées en plus
          // de la blessure : un tour entier de leur attaque en moins. Quand
          // il n'est qu'une chance, il se paie à sa probabilité.
          + (effet.gel ? touchees.length * 1.2 : blessees.length * chanceGel * 1.2)
          - ripostes;
        return { score: gain > 0 ? 4 + gain - cout * 0.3 : 0, cibleId: null };
      }
      if (effet.cible === 'toutes-autres') {
        // Le Grand Hiver : la vague frappe les DEUX tables. Le sorcier compte
        // donc ce qu'il détruit chez l'adversaire, MOINS ce qu'il perd chez
        // lui — il ne la lance que si le compte penche de son côté.
        const valeurTable = (campVise) => duel[campVise].creatures.reduce((total, entite) => {
          if (estProtegee(entite, cardColors(carte)) || horsDAtteinteDuSort(entite, carte)) return total;
          // La parade adverse encaisse la vague ; celle du camp du lanceur
          // ne protège pas contre son propre sort.
          if (campVise === adv && paradeContreSort(entite, carte)) return total;
          const recus = degatsApresEsquive(entite, montant, 'magie');
          if (recus <= 0) return total;
          return total + (meurtSous(entite, montant, 'magie') ? valeurEntite(entite) : 1.2);
        }, 0);
        // Les Contre-attaques adverses frappent le sorcier, même si elles meurent ; les
        // créatures du camp du lanceur ne ripostent jamais contre leur camp.
        const ripostes = degatsRipostesZone(duel, cote, carte, duel[adv].creatures);
        const gain = valeurTable(adv) - valeurTable(cote) - ripostes;
        return { score: gain > 0 ? 3 + gain - cout * 0.3 : 0, cibleId: null };
      }
      const meilleure = meilleuresOptionsOffensives(duel, cote, carte, {
        montant, sourceType: 'magie', portee: effet.cible, profil, rng,
        ciblesEcartees: effet.cible === 'creature' && !effet.gel && !effet.gelChance && !effet.echo ? ciblesCondamnees : null,
      });
      if (!meilleure) return null;
      let score;
      if (meilleure.cibleId === 'sorcier') {
        if (meilleure.lethal) score = 100;
        else if (profil.prescience && pvAdv > montant * 2.5 && duel[adv].creatures.length) score = 0;
        else score = (pvAdv <= montant + 10 ? 6 : profil.style === 'agressif' ? 3.5 : 2) - cout * 0.2;
      } else {
        const cible = duel[adv].creatures.find((entite) => entite.id === meilleure.cibleId);
        if (meilleure.bloque) score = 0;
        else if (meilleure.kill) score = 5 + valeurEntite(cible) - cout * 0.2;
        else score = (profil.style === 'controle' ? 1.5 : 0.5) + menace(cible) * 0.2 - cout * 0.2;
        if (effet.gel && !meilleure.bloque) score += 1.2; // la Poigne de givre fige sa cible en plus de la brûler
      }
      return { score, cibleId: meilleure.cibleId };
    }
    if (effet.type === 'equiper-cimetiere') {
      const armeId = [...camp.cimetiere].reverse().find((id) => carteEstArme(armeById(id) ?? magieById(id)));
      const cibleId = meilleureCibleAmie(duel, cote, carte, null, cardById(armeId));
      const porteur = camp.creatures.find((entite) => entite.id === cibleId);
      if (!armeId || !porteur || porteur.mur) return null;
      return { score: 4, cibleId, cibleAllieeId: armeId };
    }
    if (effet.type === 'arme') {
      const cibleId = meilleureCibleAmie(duel, cote, carte);
      if (!cibleId) return null;
      const cible = camp.creatures.find((entite) => entite.id === cibleId);
      return { score: 4 + (effet.atk ?? 0) * 0.8 + (cible.coupRapide ? 0 : 2) - cout * 0.2, cibleId };
    }
    if (effet.type === 'soin') {
      const soin = Math.min(effet.amount ?? 0, manquePv);
      return { score: soin > 0 ? 1 + soin * 1.1 - cout * 0.2 : 0, cibleId: null };
    }
    if (effet.type === 'soin-creatures') {
      // Le Festin des vaillants : un petit soin pour toute la table. Il ne
      // vaut son mana que si plusieurs blessures se referment réellement ;
      // refermer celle qui entretient une Furie alliée coûte son bonus.
      const montant = Math.max(0, Number(effet.amount) || 0);
      let totalSoin = 0;
      let creaturesSoignees = 0;
      let furiesEteintes = 0;
      for (const entite of camp.creatures) {
        const soin = Math.min(montant, Math.max(0, plafondSoinCreature(entite) - (entite.pv ?? 0)));
        if (!soin) continue;
        totalSoin += soin;
        creaturesSoignees += 1;
        const defenseDeBase = defenseMaxSansArmure(entite, duelCardById(entite.carteId)?.def);
        if (entite.furieDeclenchee && defenseDeBase > 0 && defenseSansArmure(entite) + soin >= defenseDeBase) {
          furiesEteintes += 1;
        }
      }
      const soinJoueur = Math.min(Math.max(0, Number(effet.etJoueur) || 0), manquePv);
      const score = totalSoin * 0.9 + creaturesSoignees * 0.25 + soinJoueur * 0.7
        - furiesEteintes * 1.4 - cout * 0.35 - 0.4;
      return { score: totalSoin + soinJoueur > 0 ? score : 0, cibleId: null };
    }
    if (effet.type === 'pioche') {
      return { score: 3 + (camp.main.length <= 3 ? 3 : 0) - cout * 0.2, cibleId: null };
    }
    if (effet.type === 'retour-main') {
      if (effet.cible === 'toutes-autres') {
        const eligible = (entite) => !entite.site && (!effet.exclutType || !cardHasPrintedType(entite.carteId, effet.exclutType));
        const valeur = duel[adv].creatures.filter((e) => eligible(e) && !paradeContreSort(e, carte)).reduce((s, e) => s + menace(e), 0)
          - duel[cote].creatures.filter(eligible).reduce((s, e) => s + menace(e), 0);
        return { score: Math.max(0, valeur * 0.6 - cout * 0.3), cibleId: null };
      }
      // Renvoi en main : rien n'est tué, mais la menace adverse repart en main
      // (son mana est perdu, son arrivée devra être repayée) et le Courant de
      // retour ajoute une carte. Sans cible légale, le sort reste en main.
      const cibleId = meilleureCibleRenvoiIA(duel, cote, carte);
      if (!cibleId) return null;
      const cible = duel[effet.cible === 'creature-amie' ? cote : adv].creatures
        .find((entite) => entite.id === cibleId);
      if (!cible) return null;
      if (effet.cible !== 'creature-amie' && paradeContreSort(cible, carte)) return { score: 0, cibleId };
      const tempo = effet.cible === 'creature-amie' ? valeurEntite(cible) * 0.2 : 1.5 + menace(cible) * 0.5;
      const controle = profil.style === 'controle' ? 1 : 0;
      const score = tempo + controle + (effet.pioche ?? 0) * 2 - cout * 0.3;
      return { score: score > 0 ? score : 0, cibleId };
    }
    if (effet.type === 'destruction-cible') {
      const cibleId = choisirCibleAutoIA(duel, cote, carte, { profil, rng });
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (!cible) return null;
      if (paradeContreSort(cible, carte)) return { score: 0, cibleId };
      return { score: Math.max(0, 4 + valeurEntite(cible) - (effet.piocheControleur ?? 0) * 2 - cout * 0.3), cibleId };
    }
    if (effet.type === 'destruction-arme') {
      const cibleId = choisirCibleAutoIA(duel, cote, carte, { profil, rng });
      if (!cibleId) return null;
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (cible && paradeContreSort(cible, carte)) return { score: 0, cibleId };
      const valeurArmes = cible ? armesPortees(cible).length * 2 : 0;
      const score = 2 + valeurArmes + (cible ? menace(cible) * 0.35 : 0)
        + (Number(effet.pioche) || 0) * 2 - cout * 0.3;
      return { score: score > 0 ? score : 0, cibleId };
    }
    if (effet.type === 'debuff') {
      // La Lame de mer (-2/-2) : elle tue ce qu'elle fait tomber sous 1 point
      // de défense (le moteur enterre la victime à 0 PV), sinon elle rabote la
      // menace — attaque et réserve de vie comprises. Une carte qui ne ferait
      // que griffer une grosse créature reste en main.
      const plancher = Number.isFinite(effet.minimum) ? effet.minimum : 0;
      const retraitAtk = Number(effet.atk) || 0;
      const retraitDef = Number(effet.def) || 0;
      const options = ciblesLegales(duel, cote, carte, 'creature')
        .filter((entite) => !paradeContreSort(entite, carte)).map((entite) => {
        const tue = plancher <= 0 && (entite.pv ?? 0) + retraitDef <= 0;
        const apres = {
          ...entite,
          atk: Math.max(plancher, (entite.atk ?? 0) + retraitAtk),
          pv: Math.max(plancher, (entite.pv ?? 0) + retraitDef),
        };
        const gain = tue ? 5 + valeurEntite(entite) : menace(entite) - menace(apres);
        const paralysie = (effet.empecheAttaque ? 1.5 : 0) + (effet.empecheBlocage ? 1 : 0);
        return { cibleId: entite.id, kill: tue, score: gain + paralysie };
      }).filter((option) => option.score > 0)
        .sort((a, b) => b.score - a.score);
      if (!options.length) return null;
      const meilleure = options[0];
      const score = (meilleure.kill ? 5 + valeurEntite(
        duel[adv].creatures.find((entite) => entite.id === meilleure.cibleId),
      ) : meilleure.score * 0.8) - cout * 0.2;
      return { score: score > 0 ? score : 0, cibleId: meilleure.cibleId };
    }
    if (carte.renfortUneFois && renfortDejaJoue(camp, carte.id)) return null;
    if (effet.type === 'renfort-choisi') {
      const candidats = candidatsRenfortChoisi(camp, effet);
      if (!candidats.length || (duel.modeMana === RPG_MODE_MANA_ESSAI && nombreCorps(duel, camp) >= 5)) return null;
      const score = Math.max(...candidats.map(c => valeurEntite(entiteDeSecours(duelCardById(c.id), duel)))) - cout * .2;
      return { score: Math.max(0, score), cibleId: null };
    }
    if (effet.type === 'renfort-ascension') {
      const plan = planRenfortAscension(camp, effet);
      if (!plan.length || (duel.modeMana === RPG_MODE_MANA_ESSAI && nombreCorps(duel, camp) >= 5)) return null;
      const score = plan.reduce((s, choix) => s + valeurEntite(entiteDeSecours(duelCardById(choix.id), duel)), 0) - cout * 0.2;
      return { score: Math.max(0, score), cibleId: null };
    }
    if (effet.type === 'reanimation') {
      const choix = candidatsRenfortChoisi(camp, { ...effet, type: 'renfort-choisi', zone: 'cimetiere', ascensionAutorisee: !effet.sansAscension });
      if (!choix.length || (duel.modeMana === RPG_MODE_MANA_ESSAI && nombreCorps(duel, camp) >= 5)) return null;
      const valeur = Math.max(...choix.map(c => valeurEntite(entiteDeSecours(duelCardById(c.id), duel))));
      const score = 1.5 + valeur - cout * 0.2;
      return { score: Math.max(0, score), cibleId: null };
    }
    if (effet.type === 'combat' && effet.sourceCible === 'creature-amie') {
      // Le Défi du Jarl : un duel à deux cibles. Sans champion, rien à jouer ;
      // le combat ne vaut que s'il tue leur menace sans y laisser la nôtre.
      if (!nombreCorps(duel, camp)) return { score: 0, cibleId: null };
      const meilleure = meilleuresOptionsOffensives(duel, cote, carte, {
        montant: null, sourceType: 'capacite', portee: 'combat', profil, rng,
      });
      if (!meilleure?.cibleId || meilleure.cibleId === 'sorcier') return { score: 0, cibleId: null };
      const cibleId = meilleure.cibleId;
      const cibleAllieeId = choisirChampionDuelIA(duel, cote, cibleId);
      const champion = camp.creatures.find((entite) => entite.id === cibleAllieeId);
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (!champion || !cible) return { score: 0, cibleId: null };
      const echange = resultatBlocage(champion, cible);
      let score = 3 - cout * 0.2;
      if (echange.bloqueurMeurt) score += valeurEntite(cible);
      if (echange.attaquantMeurt) score -= valeurEntite(champion);
      return { score: score > 0 ? score : 0, cibleId, cibleAllieeId };
    }
    if (effet.type === 'blocage-force') {
      // Compatibilité des anciens effets de blocage forcé encore en cours.
      const cibleId = ciblesLegales(duel, cote, carte, 'creature')
        .sort((a, b) => menace(b) - menace(a))[0]?.id ?? null;
      if (!cibleId) return { score: 0, cibleId: null };
      const prets = attaquantsPrets(duel, cote).length;
      return { score: prets ? 2 + prets - cout * 0.2 : 0, cibleId };
    }
    if (effet.type === 'brouillard') {
      // Le Grand Voile blanc : il ne vaut que contre une attaque qui se
      // prépare — plus l'adversaire lève de force, plus le voile est cher.
      const menaceAttaque = duel[adv].creatures
        .filter((entite) => moteur.rpgPeutAttaquer(entite))
        .reduce((somme, entite) => somme + (entite.atk ?? 0), 0);
      const enDanger = menaceAttaque >= (camp.pv ?? 0) * 0.5;
      return {
        score: menaceAttaque > 0 ? 2 + menaceAttaque * 0.35 + (enDanger ? 3 : 0) - cout * 0.2 : 0,
        cibleId: null,
      };
    }
    if (effet.type === 'buff' && effet.cible === 'creatures-adverses') {
      // L'Embuscade affaiblit la table adverse sans descendre sous 1/1.
      // Une parade épargne sa porteuse (et tombe).
      const adversaires = duel[adv].creatures
        .filter((entite) => !paradeContreSort(entite, carte));
      if (!nombreCorps(duel, duel[adv])) return { score: 0, cibleId: null };
      const retraitAtk = Math.abs(Number(effet.atk) || 0);
      const retraitDef = Math.abs(Number(effet.def) || 0);
      // Le débuff ne tue jamais (plancher 1/1) : toute Contre-attaque touchée
      // survit et renvoie son ATK sur le sorcier lanceur.
      const ripostes = degatsRipostesZone(duel, cote, carte, adversaires);
      const score = 1.5 + adversaires.length * (0.8 + retraitAtk * 0.5 + retraitDef * 0.4)
        + (effet.blocageForce ? 1.5 : 0) - ripostes - cout * 0.2;
      return { score: score > 0 ? score : 0, cibleId: null };
    }
    if (effet.type === 'buff' && ['creature', 'creature-amie'].includes(effet.cible)) {
      const cible = ciblesBuffIA(duel, cote, carte)[0];
      return cible ? { score: Math.max(0, cible.valeur - cout * 0.2), cibleId: cible.cibleId }
        : { score: 0, cibleId: null };
    }
    if (effet.type === 'buff') {
      // Rien à renforcer sans créature en jeu : le sort reste en main plutôt
      // que d'être brûlé. Un bonus déclaré avec `tours` ne dépasse pas le tour
      // en cours — il ne développe pas la table et ne vaut que pour l’échange.
      // Le Grand Débarquement ne compte que ses cales pleines : sans prise à
      // bord, il ne vaut rien et reste en main.
      const renforcees = effet.caleOccupeeSeulement
        ? camp.creatures.filter((entite) => entite.enCale)
        : camp.creatures;
      if (!renforcees.length) return { score: 0, cibleId: null };
      const bonus = (effet.atk ?? 0) * 0.8 + (effet.def ?? 0) * 0.4
        + (effet.overkill ? 1.1 : 0);
      const durable = Number(effet.tours) > 0 ? 0.5 : 1;
      const score = (1.5 + renforcees.length * (1.5 + bonus)) * durable - cout * 0.2;
      return { score: score > 0 ? score : 0, cibleId: null };
    }
    if (effet.type === 'transfert') {
      // Le cœur pesé (set Ténèbres) : le PV adverse qui tombe vaut le PV
      // gagné ; une mort de sorcier annoncée vaut le duel. La pioche de la
      // Grande Pesée paie en sus.
      const montant = Math.max(0, Number(effet.amount) || 0);
      const pioche = Math.max(0, Number(effet.pioche) || 0);
      const score = (montant >= pvAdv ? 100 : montant * 1.1) + pioche * 1.5 - cout * 0.2;
      return { score, cibleId: null };
    }
    if (effet.type === 'defausse-adverse') {
      // UNE carte, choisie par la victime — sur une main adverse vide, zéro.
      const score = duel[adv].main.length ? 2.4 - cout * 0.2 : 0;
      return { score, cibleId: null };
    }
    if (effet.type === 'defaussePaquet') {
      // Les feuillets pressent la fatigue : deux fois plus utile quand le
      // paquet adverse s'amincit (mode sans terrains).
      const montant = Math.max(0, Number(effet.amount) || 0);
      const reste = duel[adv].deck.length;
      const score = montant * 0.9 * (reste <= 10 ? 2 : 1) - cout * 0.2;
      return { score: score > 0 ? score : 0, cibleId: null };
    }
    if (effet.type === 'bouclier' && effet.cible === 'creature-amie') {
      const cibleId = meilleureCibleAmie(duel, cote, carte);
      return cibleId ? { score: 2 + (effet.amount ?? 0) * 0.5, cibleId } : null;
    }
    if (effet.type === 'arrivees-abordage') {
      // La Lettre de marque : les arrivées du tour accostent — elle ne vaut
      // que ce que le reste de la main peut poser.
      const creaturesEnMain = camp.main.filter((id) => (duelCardById(id) ?? magieById(id) ?? armeById(id))?.kind === 'creature').length;
      return { score: creaturesEnMain ? 1.5 + creaturesEnMain : 0, cibleId: null };
    }
    return null;
  }

  if (carte.kind === 'arme') {
    // Une arme sans porteur libre ne se joue pas : elle attend une créature.
    // Exception, l'**arme vivante** (la Lame des ergs) : elle fait naître le
    // chien de sable qui la portera, elle se joue donc la table vide.
    // Son prix suit ce qu'elle ajoute — chiffres, mot-clé utile au porteur
    // choisi, déclenché — rapporté à son coût, comme un renfort permanent.
    const cibleId = meilleureCibleArme(duel, cote, carte);
    if (!cibleId && !carte.armeVivante) return null;
    const porteur = camp.creatures.find((entite) => entite.id === cibleId);
    // Porteur créé par l'arme elle-même : un jeton 1/1 armé, sans rien
    // dépenser de plus que la carte.
    let gain = (carte.bonus?.atk ?? 0) * 1.3 + (carte.bonus?.def ?? 0);
    if (!porteur) gain += 2.5;
    if (carte.donne?.esquive) gain += 1.5;
    if (carte.donne?.envol && !porteur?.envol) gain += 2.5;
    if (carte.donne?.bouclier) gain += Math.max(0, Number(carte.donne.bouclier) || 0) * 0.9;
    if (carte.donne?.infiltration && !porteur?.infiltration) gain += 2.5;
    if (carte.donne?.furie) gain += 1 + carte.donne.furie * 0.7;
    if (carte.donne?.coupRapide && !porteur?.coupRapide) gain += 2;
    if (carte.donne?.tribut) gain += carte.donne.tribut * 0.9;
    if (carte.donne?.immunite && !estProtegee(porteur, carte.donne.immunite)) gain += 2;
    // Le bouclier que l'arme pose sur son porteur, et la morsure qu'elle lui
    // fait payer d'abord (la Hache de la banquise) : le second se retranche
    // du premier, sans jamais rendre la carte absurde à jouer.
    if (carte.donne?.bouclier) gain += carte.donne.bouclier * 0.8;
    if (carte.blessurePorteur) gain -= carte.blessurePorteur * 0.6;
    if (carte.declenche) gain += 2;
    // Les déclencheurs du porteur (lot du Sable) : ce que l'arme rapporte
    // chaque tour, au-delà des chiffres qu'elle affiche.
    if (carte.porteurAttaque) gain += 1.5;
    if (carte.porteurBlesse) gain += 1.5;
    if (carte.porteurBlesseCreature) gain += 1;
    if (carte.porteurBlesseSorcier) gain += 1.5;
    // Le Licou du chien de sable : deux cartes au prix du porteur.
    if (carte.porteurMeurt) gain += porteur?.jeton ? 3 : 1.2;
    // Un serpent appelé à l'arrivée, et un autre à la demande contre du mana
    // (Bâton des citernes) : un corps rapide d'un tour vaut sa frappe.
    if (carte.arrivee?.type === 'jetons') gain += 2.5;
    if (carte.activation) gain += 2;
    return { score: 3 + gain - cout * 0.2, cibleId };
  }

  if (carte.kind === 'site') {
    // Un Site paie aujourd'hui une récompense différée. Bimini vaut son soin,
    // son +3/+3 et ses protections ; un trésor vaut les cartes qu'il révélera.
    const attente = Math.max(1, Number(carte.site?.compteurs) || 1);
    const valeurFinale = carte.structure ? carte.site.orParTour * 6 : carte.site?.recompense === 'bimini'
      ? (camp.creatures.some((entite) => duelCardById(entite.carteId)?.kind !== 'site') ? 11 : 5)
      : carte.site?.recompense === 'effets' ? 7 + (carte.site.effets?.length ?? 0) * 1.5
        : Math.max(0, Number(carte.site?.pioche) || 0) * 3.2;
    let score = Math.max(0.5, valeurFinale - attente * 0.8 - cout * 0.25);
    // Un site ne défend pas : quand l'adversaire attaque fort ou que le
    // board est déjà plein, différer le site ne perd rien — l'IA doit
    // préférer une créature qui réagit à la menace.
    const menaceAdverse = duel[adv].creatures
      .filter((entite) => (entite.atk ?? 0) > 0 && moteur.rpgPeutAttaquer(entite))
      .reduce((somme, entite) => somme + (entite.atk ?? 0), 0);
    const pvDefense = Math.max(0, camp.pv ?? 0) + (camp.bouclier ?? 0);
    if (menaceAdverse >= pvDefense * 0.6 || nombreCorps(duel, camp) >= 4) score *= 0.5;
    return { score: score + rpgBonusSourceOrIA(duel, cote, carte), cibleId: null };
  }

  // Créature ou héros : le corps sur la table, les arrivées modulent.
  let score = 4 + cout * 0.8 + rpgValeurGrosseCreatureIA({ carteId: carte.id, atk: carte.atk, pv: carte.def });
  // Les capacités de clan du Nord : un corps qui grandit sous les coups, ou
  // une aura qui renforce tout le type déjà posé (Samouraï, Viking…).
  if (carte.furie) score += 0.8 + carte.furie * 0.7;
  if (carte.aura) {
    // Tarek, Amani, Kenshi, Bou Jeloud : l'aura ne grandit plus que les DEUX
    // créatures adjacentes de son camp. On borne donc son gain au voisinage
    // réellement atteignable — jamais à toute la table — tout en gardant le
    // filtre de couleur de l'aura Sable de Tarek.
    const alliees = camp.creatures.filter((entite) => !carte.aura.element
      || cardColors(duelCardById(entite.carteId)).includes(carte.aura.element));
    const voisins = Math.min(2, alliees.length);
    const force = Math.max(0, Number(carte.aura.atk) || 0) * 0.8
      + Math.max(0, Number(carte.aura.def) || 0) * 0.6;
    score += 1 + voisins * force;
  }
  if (carte.resonance) {
    const element = cardResonanceGroup(carte);
    const alliees = duel[cote].creatures
      .filter((entite) => cardReceivesResonance(duelCardById(entite.carteId), element)).length;
    const adverses = duel[adv].creatures
      .filter((entite) => cardReceivesResonance(duelCardById(entite.carteId), element)).length;
    score += 1.5 + carte.resonance * 1.5 + alliees * 0.6 - adverses * 0.4;
  }
  if (profil.style === 'controle' && cout <= 2) score -= 1;
  let cibleId = null;
  const arrivee = carte.arrivee;
  if (arrivee) {
    if (arrivee.type === 'pioche') {
      if (arrivee.tribu) {
        const resteUneCarteDuType = camp.deck.some((carteId) => cardHasPrintedType(carteId, arrivee.tribu));
        score += resteUneCarteDuType ? 2.5 + (camp.main.length <= 3 ? 2 : 0) : 0;
      } else {
        score += 2 + (camp.main.length <= 3 ? 2 : 0);
      }
    }
    if (arrivee.type === 'payer-vie-pioche') {
      score += (camp.deck.length ? 2 + (camp.main.length <= 3 ? 2 : 0) : 0) - (arrivee.amount ?? 0) * 0.6;
    }
    if (arrivee.type === 'pioche-defausse') {
      const net = Math.max(0, (arrivee.pioche ?? 0) - (arrivee.defausse ?? 0));
      score += 1 + net * 1.5 + (camp.main.length <= 3 ? 2 : 0);
    }
    if (arrivee.type === 'destruction-cible') {
      // Le Scorpion doit emporter une vraie proie blessée dans la simulation,
      // pas perdre ses matériaux sur un refus faute de désignation.
      cibleId = choisirCibleAutoIA(duel, cote, carte, { profil, rng });
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (cible) score += paradeContreSort(cible, carte) ? 0.5 : 4 + valeurEntite(cible);
    }
    if (arrivee.type === 'renvoi-ou-destruction') {
      cibleId = choisirCibleAutoIA(duel, cote, carte);
      const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
      if (cible) {
        score += moteur.rpgCoutEntite(cible) <= arrivee.coutDestructionMax
          ? 3 + valeurEntite(cible) : 1.5 + menace(cible) * 0.4;
      }
    }
    if (arrivee.type === 'exil-temporaire') {
      cibleId = choisirCibleAutoIA(duel, cote, carte);
      const allie = camp.creatures.find((entite) => entite.id === cibleId);
      // Un retrait temporaire coûte du tempo : il vaut surtout pour sauver
      // une créature blessée ou rejouer sa capacité d'arrivée à la fin du tour.
      if (allie) score += 0.5 + (allie.pv < allie.pvMax ? 1.5 : 0);
    }
    if (['retour-main', 'exil'].includes(arrivee.type)) {
      const cibleRenvoi = arrivee.type === 'exil' ? choisirCibleAutoIA(duel, cote, carte) : meilleureCibleRenvoiIA(duel, cote, carte);
      if (cibleRenvoi) {
        cibleId = cibleRenvoi;
        const cible = duel[adv].creatures.find((entite) => entite.id === cibleRenvoi);
        if (cible) score += arrivee.type === 'exil' ? 4 + valeurEntite(cible) : 1.5 + menace(cible) * 0.4;
      }
    }
    if (arrivee.type === 'destruction-navire') {
      // Le Kraken ne vaut son mana que si un navire adverse peut être coulé.
      const cibleNavire = choisirCibleAutoIA(duel, cote, carte);
      if (cibleNavire) {
        cibleId = cibleNavire;
        const cible = duel[adv].creatures.find((entite) => entite.id === cibleNavire);
        score += cible ? 4 + valeurEntite(cible) : 3;
      } else {
        return { score: 0, cibleId: null };
      }
    }
    if (arrivee.type === 'recherche-deck') {
      // Le Pilote et la Chercheuse : valoriser la recherche seulement si
      // une carte éligible reste au paquet, comme dans le moteur.
      const type = arrivee.typeImprime ?? 'Navire';
      const resteTuteur = camp.deck.some((carteId) => arrivee.typeCarte === 'arme'
        ? carteEstArme(cardById(carteId))
        : arrivee.typeCarte ? cardById(carteId)?.kind === arrivee.typeCarte : cardHasPrintedType(carteId, type));
      score += resteTuteur ? 2.5 + (camp.main.length <= 3 ? 1.5 : 0) : 0;
    }
    if (arrivee.type === 'mue-mondiale') {
      // La mue se juge sur l'écart de taille de main : on renouvelle une main
      // pauvre, et l'adversaire qui déborde de cartes perd son avantage.
      score += 2 + (duel[adv].main.length - camp.main.length) * 0.8;
    }
    if (arrivee.type === 'soin') score += Math.min(arrivee.amount ?? 0, manquePv) * 0.8;
    if (arrivee.type === 'transfert') score += Math.max(0, Number(arrivee.amount) || 0) * 1.1;
    if (arrivee.type === 'debuff' || arrivee.type === 'empeche-blocage' || arrivee.type === 'silence') {
      // Marquer la plus grosse menace adverse que la protection ne protège
      // pas. Une arrivée de Silence ignore les présences déjà silencées.
      const marquee = meilleureCibleMarqueeIA(duel, cote, carte);
      if (!marquee) return { score: 0, cibleId: null };
      cibleId = marquee.id;
      score += 1.5 + menace(marquee) * 0.35;
    }
    if (arrivee.type === 'donne') {
      // Le Faiseur de passage : l'Infiltration va à l'allié le plus précieux,
      // celui qui frappera le plus fort. Sans allié, l'arrivée ne sert à rien.
      const allie = meilleureCibleAmie(duel, cote, carte);
      if (!allie) return { score: 0, cibleId: null };
      cibleId = allie;
      const entiteAllie = duel[cote].creatures.find((entite) => entite.id === allie);
      score += 1.2 + (entiteAllie ? menace(entiteAllie) * 0.2 : 0);
    }
    if (arrivee.type === 'bouclier' && arrivee.cible === 'creature-amie' && arrivee.choisirCible) {
      // La Veilleuse privilégie l'allié le plus utile ; seule, elle peut
      // encore se protéger elle-même grâce au repli du moteur.
      const allie = meilleureCibleAmie(duel, cote, carte);
      if (allie) {
        cibleId = allie;
        const entiteAllie = duel[cote].creatures.find((entite) => entite.id === allie);
        score += 1.2 + (entiteAllie ? menace(entiteAllie) * 0.2 : 0);
      } else {
        score += 0.8;
      }
    }
    if (arrivee.type === 'degats') {
      // Une capacité de zone ne se paie pas au sorcier : les Contre-attaques
      // adverses frappent la créature qui vient d'arriver même si la vague
      // les tue. Si les ripostes tuent la porteuse, sa perte
      // totale est déjà comptée par ailleurs (vague d'Ifrit sur elle-même).
      if ((arrivee.cible === 'toutes-autres' || arrivee.cible === 'toutes-creatures')
        && !(arrivee.inclutAllies && !arrivee.exclutSoi && (carte.def ?? 0) <= (arrivee.amount ?? 0))) {
        const secours = entiteDeSecours(carte, duel);
        const ripostes = duel[adv].creatures
          .filter((entite) => entite.contreAttaque && !estProtegee(entite, cardColors(carte)))
          .reduce((total, entite) => total + (Number(entite.atk) || 0), 0);
        if (ripostes > 0) {
          const vie = Number(secours?.pv ?? carte.def ?? 0) || 0;
          score -= ripostes >= vie ? valeurEntite(secours) : ripostes * 0.5;
        }
      }
      if (arrivee.cible === 'toutes-autres') {
        const valeurVague = (camp) => duel[camp].creatures.reduce((total, entite) => {
          if (estProtegee(entite, cardColors(carte))) return total;
          return total + (meurtSous(entite, arrivee.amount ?? 0, 'capacite')
            ? valeurEntite(entite) : 0.5);
        }, 0);
        score += valeurVague(adv) - valeurVague(cote);
      } else if (arrivee.cible === 'toutes-creatures') {
        // La protection de couleur annule aussi les dégâts d'arrivée. Ifrit
        // al-Ahmar est la seule vague qui inclut les deux camps : ses pertes
        // alliées et sa propre mort comptent donc dans l'évaluation.
        const campsTouches = arrivee.inclutAllies ? [cote, adv] : [adv];
        const valeurVague = (camp) => duel[camp].creatures
          .filter((entite) => !estProtegee(entite, cardColors(carte)))
          .reduce((total, entite) => {
            const montant = Number.isFinite(arrivee.amountSiBlessee) && entite.pv < (entite.pvMax ?? entite.def)
              ? arrivee.amountSiBlessee : (arrivee.amount ?? 0);
            return total + (meurtSous(entite, montant, 'capacite') ? valeurEntite(entite) : 0.5);
          }, 0);
        if (arrivee.inclutAllies) {
          score += valeurVague(adv) - valeurVague(cote);
          // La carte elle-même entre avant la vague : un 3/3 qui s'inflige
          // trois blessures ne laisse pas de présence derrière lui.
          if ((carte.def ?? 0) <= (arrivee.amount ?? 0)) score -= valeurEntite(entiteDeSecours(carte, duel));
        } else {
          score += valeurVague(adv);
          if (duel[adv].creatures.some((entite) => !estProtegee(entite, cardColors(carte))
            && meurtSous(entite, arrivee.amount ?? 0, 'capacite'))) score += 1;
        }
      } else if (arrivee.cible === 'sorcier') {
        score += 2 + (pvAdv <= (arrivee.amount ?? 0) + 10 ? 3 : 0);
      } else {
        const meilleure = meilleuresOptionsOffensives(duel, cote, carte, {
          montant: arrivee.amount ?? 0,
          sourceType: 'capacite',
          portee: 'creature',
          profil,
          rng,
        });
        if (meilleure?.cibleId) {
          cibleId = meilleure.cibleId;
          if (cibleId === 'sorcier') {
            // Le visage est une cible légale (Maître du marteau) : la carte se
            // pose en le frappant, même quand la table adverse est vide.
            score += meilleure.lethal ? 4 : 1.5;
          } else {
            const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
            score += meilleure.kill ? 3 + valeurEntite(cible) : 0.5 + menace(cible) * 0.2;
          }
        }
      }
    }
    if (arrivee.type === 'combat') {
      const meilleure = meilleuresOptionsOffensives(duel, cote, carte, {
        montant: carte.atk ?? 0,
        sourceType: 'capacite',
        portee: 'combat',
        profil,
        rng,
      });
      if (meilleure?.cibleId && meilleure.cibleId !== 'sorcier') {
        cibleId = meilleure.cibleId;
        const cible = duel[adv].creatures.find((entite) => entite.id === cibleId);
        const echange = resultatBlocage(entiteDeSecours(carte, duel), cible);
        if (echange.attaquantMeurt && !echange.bloqueurMeurt) score -= 8;
        else if (!echange.attaquantMeurt && echange.bloqueurMeurt) score += 3 + valeurEntite(cible);
        else score += (valeurEntite(cible) - valeurEntite(entiteDeSecours(carte, duel))) * 0.6;
        score += echange.attaquantFurie * 0.8;
      } else if (moteur.arriveeACibleLegale(duel, cote, carte)) {
        // Une arrivée qui désigne une créature (le Cavalier) ne se joue pas
        // sans cible : le moteur refuserait la pose.
        return null;
      }
      // Table entièrement protégée contre la couleur de la carte : aucune
      // cible légale, donc la créature entre simplement sans frapper — la
      // carte se joue quand même, la protection adverse ne la bloque pas.
    }
    if (arrivee.type === 'buff') score += nombreCorps(duel, camp) * 1.5;
    if (arrivee.type === 'infiltration') {
      // +X/+0 à tout le camp, et le droit de frapper sans être bloqué ce tour :
      // d'autant plus fort que le camp est peuplé.
      score += nombreCorps(duel, camp) * 1.5 + 2;
    }
    if (arrivee.type === 'jetons') {
      // Chaque créature-jeton est un corps de plus sur la table, pour l'attaque
      // suivante comme pour le blocage ; ses chiffres et mots-clés comptent.
      const modele = cardById(arrivee.jeton);
      const nombre = arrivee.remplirChamp
        ? Math.max(0, champMax(duel) - nombreCorps(duel, camp))
        : Math.max(0, Math.floor(Number(arrivee.nombre) || 1));
      const valeur = modele
        ? Math.max(0, Number(modele.atk) || 0) * 1.3 + Math.max(0, Number(modele.def) || 0)
          + (modele.poison ? 0.8 : 0) + (modele.rapidite ? 0.5 : 0)
        : 2;
      score += nombre * valeur;
      // Une bannière derrière les jetons les grandit à chaque attaque : le
      // Daimyō et son Samouraï se renforcent l'un l'autre.
      if (carte.banniere) score += 2;
    }
    if (arrivee.type === 'bouclier') {
      score += 1.5;
      if (arrivee.cible === 'creature-amie') {
        cibleId = meilleureCibleAmie(duel, cote, carte);
        if (cibleId) score += 0.5;
      }
      // `cible: 'soi'` (Salem) : la parade est garantie sur le corps qui
      // arrive, aucune désignation à choisir — donc pas de cibleId.
    }
    if (arrivee.type === 'bouclier-lumiere') {
      // La Dame aux ailes d'or : un rempart qui avale la prochaine attaque
      // ou magie — il protège un corps qu'on veut garder.
      score += 2.5;
    }
    if (arrivee.type === 'soin-creatures') {
      // La Völva désigne une seule alliée : annoncer sa vraie cible et ne pas
      // évaluer son soin comme une vague sur tout le plateau. Sans alliée,
      // le moteur lui permet toujours de se viser elle-même à son arrivée.
      if (carte.id === 'volva-soigneuse' && !duel.moba) cibleId = meilleureCibleSoinIA(duel, cote, carte);
      const beneficiaires = carte.id === 'volva-soigneuse' && !duel.moba
        ? camp.creatures.filter((entite) => entite.id === cibleId) : camp.creatures;
      const soins = beneficiaires.reduce((total, entite) => total
        + Math.min(arrivee.amount ?? 0,
          Math.max(0, plafondSoinCreature(entite) - (entite.pv ?? 0))), 0);
      score += soins * 0.6 + Math.min(arrivee.etJoueur ?? 0, manquePv) * 0.8;
    }
    if (arrivee.type === 'heures') {
      // Le Guetteur du beffroi : un compte à rebours dont la sonnerie frappe
      // le sorcier adverse et pioche — ça vaut un petit bonus, pas plus.
      score += 1 + Math.max(0, Number(arrivee.compteurs) || 0) * 0.3;
    }
    if (arrivee.type === 'recyclage' || (arrivee.type === 'choix-zone' && arrivee.destination === 'main')) score += 1.5 + (camp.main.length <= 3 ? 1 : 0);
    if (arrivee.type === 'choix-zone' && arrivee.destination === 'cimetiere') score += 1;
    if (arrivee.type === 'defausse-adverse') score += duel[adv].main.length ? 1.2 : 0;
    if (arrivee.type === 'reanimation') {
      const derniere = [...camp.cimetiere].reverse().find((id) => {
        const defunte = duelCardById(id);
        return Boolean(defunte) && !magieById(id) && !armeById(id) && defunte.kind !== 'terrain';
      });
      if (derniere) {
        score += valeurEntite(entiteDeSecours(duelCardById(derniere), duel))
          - valeurEntite(entiteDeSecours(carte, duel));
      }
    }
    if (arrivee.type === 'retour-apres-tours') score += 2;
    if (arrivee.type === 'detruire-terrain-aleatoire') score += duel[adv].terrains.length ? 3 : 0;
  }
  // Filet de sécurité : une arrivée qui désigne sa cible (le venin de la
  // Vipère, la lune de Bakunawa, le passage du Faiseur) ne se joue pas sans
  // cible — le moteur refuserait la carte, et le sorcier l'annoncerait sans
  // fin. S'il reste une victime sur la table et que l'arrivée n'en a pas
  // choisi, la carte reste en main.
  if (!cibleId && moteur.arriveeCiblePortee(carte) && moteur.arriveeACibleLegale(duel, cote, carte)) {
    return { score: 0, cibleId: null };
  }
  // Le Tribut (set Ténèbres) : un contact qui vaut des PV à chaque frappe.
  if (carte.tribut) score += carte.tribut * 0.9;
  if (carte.destruction) score += 1;
  if (carte.degradation) score += nombreCorps(duel, duel[adv]) ? 1.5 : 0.3;
  if (carte.poison) score += nombreCorps(duel, duel[adv]) ? 1 : 0.3;
  if (carte.honneur) score += carte.honneur * (nombreCorps(duel, duel[adv]) ? 0.8 : 0.3);
  if (carte.combat) score += 2;
  // L'Abordage (set Lettres de Marque) : la prize à l'arrivée — une créature
  // adverse de coût ≤ seuil quitte la table sans mourir. Le moteur choisit
  // la meilleure prise tout seul (cibleId reste null ici). Le seuil peut
  // venir d’un sceau du camp (Lettre de marque, Pilote de la Carreira) : au
  // barème du set, coût de l’arrivante − 1.
  const seuilAbordageIa = Number.isFinite(carte.abordage)
    ? carte.abordage
    : (duel[cote]?.abordageDesArrivees || duel[cote]?.prochaineArriveeAbordage)
      ? Math.max(0, (Number(carte.cost) || 0) - 1)
      : null;
  if (seuilAbordageIa !== null) {
    const prisable = duel[adv].creatures.some((entite) => (duelCardById(entite.carteId)?.kind ?? 'creature') !== 'hero'
      && !duelCardById(entite.carteId)?.insaisissable
      && !entite.tenaciteDisponible
      && !estProtegee(entite, cardColors(carte))
      && ((duelCardById(entite.carteId)?.cost ?? 0) + Math.max(0, Number(entite.coutBonusArme) || 0)) <= seuilAbordageIa);
    if (prisable) score += 2.5;
  }
  // Le Pilote de la Carreira ne vaut que par la pose suivante : sans autre
  // créature en main à armer ce tour, son routier ne mène nulle part.
  if (carte.arrivee?.type === 'prochaine-arrivee-abordage') {
    const autresCreatures = duel[cote].main
      .filter((id) => id !== carte.id && duelCardById(id)).length;
    if (autresCreatures > 0) score += 1.5;
  }
  // La Malédiction (La Barbe Noire) : -2/-0 à TOUTES les créatures adverses,
  // sans adjacence — sa valeur suit donc la table d'en face déjà posée.
  if (carte.malediction) {
    const adverses = duel[autre(cote)].creatures.filter((entite) => entite.pv > 0).length;
    score += 1 + adverses * Math.max(0, Number(carte.malediction.atk) || 0) * 0.8;
  }
  // L'insaisissable refuse la cale adverse pour de bon.
  if (carte.insaisissable) score += 1;
  // Menace adverse : un corps qui défend ou qui renforce le front prend de la
  // valeur quand l'adversaire attaque — l'IA doit jouer ses créatures pour
  // répondre, pas seulement accumuler des sites. Un défenseur ou un mur est
  // encore plus précieux face à une table adverse pleine.
  const menaceAdverse = duel[adv].creatures
    .filter((entite) => (entite.atk ?? 0) > 0 && moteur.rpgPeutAttaquer(entite))
    .reduce((somme, entite) => somme + (entite.atk ?? 0), 0);
  const pvDefense = Math.max(0, camp.pv ?? 0) + (camp.bouclier ?? 0);
  if (menaceAdverse >= pvDefense * 0.6 || nombreCorps(duel, duel[adv]) >= 4) {
    score += 1.5;
    if (estDefenseur(carte) || (carte.def ?? 0) >= 3) score += 1.5;
    if (carte.distance || carte.coupRapide) score += 0.5; // un tireur soutient le front
  }
  return { score, cibleId };
}

/** En réponse à un blocage, ne pas dépenser un dégât pur sur un attaquant
 * qui va tomber sans tuer son bloqueur. On se limite aux échanges simples :
 * la moindre capacité ou source de hasard rend la prédiction incertaine. */
function ciblesCondamneesAuCombat(duel, cote, combat) {
  const exclues = new Set();
  if (!combat || combat.coteAttaquant !== autre(cote) || duel.brouillardCombat) return exclues;
  for (const id of combat.attaquants ?? []) {
    if (combat.ciblesAttaque?.[id]) continue;
    const bloqueurs = combat.blocages?.[id] ?? [];
    if (bloqueurs.length !== 1) continue;
    const attaquant = duel[autre(cote)].creatures.find((e) => e.id === id);
    const bloqueur = duel[cote].creatures.find((e) => e.id === bloqueurs[0]);
    if (!attaquant || !bloqueur || attaquant.overkill || estGelee(attaquant) || estGelee(bloqueur)) continue;
    if ([attaquant, bloqueur].some((e) => e.esquive || e.coupCritique || e.bouclierLumiere || armesPortees(e).length
      || duelCardById(e.carteId)?.combat)) continue;
    if (estProtegee(attaquant, couleursEntite(bloqueur))) continue;
    const degatsAttaquant = moteur.rpgDegatsApresReductionDistance(bloqueur, attaquant, attaquant.atk ?? 0);
    const degatsBloqueur = moteur.rpgDegatsApresReductionDistance(attaquant, bloqueur, bloqueur.atk ?? 0);
    if (degatsBloqueur >= (attaquant.pv ?? Infinity)
      && degatsAttaquant < (bloqueur.pv ?? 0)) exclues.add(id);
  }
  return exclues;
}

/** Tactical value of a living body, including current buffs, equipment and
 * keywords; a temporary body is much less valuable after its expiry. */
export function rpgValeurSacrificeIA(entite) {
  const carte = duelCardById(entite?.carteId) ?? {};
  const valeur = Math.max(0, valeurEntite(entite));
  return valeur * (carte.ephemere || carte.furtif ? 0.35 : 1);
}

export function rpgValeurInvocationIA(carte) {
  const entite = { ...carte, carteId: carte.id, pv: carte.def ?? 0,
    bouclier: carte.bouclierInitial ? 1 : 0, tenaciteDisponible: Boolean(carte.tenacite) };
  return rpgValeurSacrificeIA(entite);
}

/** Compare both tactical value and total current combat stats; one strong
 * creature is not thrown away simply because a weaker card costs more. */
export function rpgSacrificeEstDeclasseIA(carte, victimes) {
  const perte = victimes.reduce((s, e) => s + rpgValeurSacrificeIA(e), 0);
  const statsPerdues = victimes.reduce((s, e) => s + Math.max(0, Number(e.atk) || 0) + Math.max(0, Number(e.pv ?? e.def) || 0), 0);
  const statsNouvelles = Math.max(0, Number(carte.atk) || 0) + Math.max(0, Number(carte.def) || 0);
  return rpgValeurInvocationIA(carte) < perte || statsNouvelles < statsPerdues;
}

/** Legal ordinary sacrifices and exact two-/three-material Ascension recipes,
 * cheapest first. The field is bounded in MOBA; ties stay deterministic. */
export function rpgCombinaisonsSacrificesIA(duel, cote, carte) {
  const n = sacrificesInvocation(carte, duel, cote);
  if (!n) return [[]];
  const victimes = victimesInvocation(duel[cote]);
  const groupes = carte?.ascension ? combinaisonsAscension(duel[cote], carte) : [];
  if (!carte?.ascension && n === 1) for (const a of victimes) groupes.push([a]);
  else if (!carte?.ascension && n === 2) for (let i = 0; i < victimes.length; i++) for (let j = i + 1; j < victimes.length; j++) groupes.push([victimes[i], victimes[j]]);
  return groupes.sort((a, b) => a.reduce((s, e) => s + rpgValeurSacrificeIA(e), 0) - b.reduce((s, e) => s + rpgValeurSacrificeIA(e), 0)).slice(0, 40);
}

// Conservative one-combat lookahead: only a fully resolved next turn and
// legal combat can establish that a move prevents an otherwise lethal attack.
function adversaireGagneProchainCombat(duel, cote) {
  try {
    const probe = copierDuelPourRecherche(duel);
    moteur.rpgReglerHasard(probe, () => 0.5);
    const ennemi = autre(cote);
    if (probe.tour !== cote || probe.arriveeEnAttente || probe.effetCreatureEnAttente || probe.destructionsEnAttente?.length) return null;
    moteur.rpgFinDeTour(probe);
    if (moteur.rpgVainqueur(probe)) return moteur.rpgVainqueur(probe) === ennemi;
    if (probe.tour !== ennemi) return null;
    if (probe[ennemi].manaChoixEnAttente) moteur.rpgChoisirCouleurMana(probe, ennemi, choisirCouleurManaIA(probe, ennemi));
    const ids = choisirAttaquantsIA(probe, ennemi, { rng: () => 0.5 });
    if (!ids.length) return false;
    const cibles = choisirCiblesRapidesIA(probe, ennemi, ids);
    const blocs = choisirBloqueursIA(probe, ennemi, ids, cibles);
    if (!moteur.rpgLancerAttaque(probe, ennemi, ids, blocs, null, null, cibles).ok) return null;
    return moteur.rpgVainqueur(probe) === ennemi;
  } catch { return null; }
}

// En seconde principale classique, les attaques sont terminées même si la
// créature porte encore ses marqueurs de disponibilité individuels.
function attaqueDisponiblePourSacrifice(duel, victime) {
  return (duel.moba || duel.phase !== 'principale2') && moteur.rpgPeutAttaquer(victime);
}

/** Le prix d'une invocation se paie **depuis la main** : la créature de 5
 * étoiles ou plus remet une carte de la main dans le deck (deux à partir de 7).
 * L'IA rend les cartes les moins utiles — les moins chères d'abord, et les
 * non-créatures avant les créatures. Seule l'Ascension paie encore avec des
 * corps du plateau : elle rend alors la recette la moins chère.
 * `null` veut dire « ce prix ne peut pas être payé » — l'invocation est écartée. */
export function choisirSacrificesInvocationIA(duel, cote, carte, cibleId = null) {
  return moteur.rpgAvecCompteurEntitesIsole(() => choisirRetoursAuDeckIAInterne(duel, cote, carte));
}
/** Nom d'usage du choix de paiement, maintenant que rien n'est sacrifié. */
export const choisirRetoursAuDeckIA = choisirSacrificesInvocationIA;

function choisirRetoursAuDeckIAInterne(duel, cote, carte) {
  const camp = duel?.[cote];
  if (!camp || !carte?.id) return null;
  if (carte.ascension) {
    const recettes = combinaisonsAscension(camp, carte);
    if (!recettes.length) return null;
    const valeur = (ids) => ids.reduce((total, id) => {
      const e = camp.creatures.find((c) => c.id === id);
      return total + (Number(e?.atk) || 0) + (Number(e?.def ?? e?.pv) || 0);
    }, 0);
    return recettes.slice().sort((a, b) => valeur(a) - valeur(b))[0].map((e) => e.id);
  }
  const nombre = retoursAuDeckInvocation(carte, duel, cote);
  if (!nombre) return [];
  const main = [...(camp.main ?? [])];
  const idxPose = main.indexOf(carte.id);
  if (idxPose >= 0) main.splice(idxPose, 1);
  const candidates = main
    .map((id, index) => ({ id, index, fiche: duelCardById(id) ?? cardById(id) }))
    .filter(({ id, fiche }) => fiche && retourDeckAdmissible(id, carte));
  if (candidates.length < nombre) return null;
  candidates.sort((a, b) => ((Number(a.fiche.cost) || 0) - (Number(b.fiche.cost) || 0))
    || Number(a.fiche.kind === 'creature') - Number(b.fiche.kind === 'creature')
    || a.index - b.index);
  return candidates.slice(0, nombre).map(({ id }) => id);
}

/** Conserver un Djinn furtif en main si ses attaques et, en présence d'une
 * alliée simple seule sous le Voile, sa disparition ne produisent aucun effet.
 * Toute incertitude, possibilité de préparer le combat ou changement de plateau
 * laisse le choix habituel : on ne prédit ni les pioches ni les réponses. */
function djinnSansEffetCeTour(duel, cote, carte) {
  const camp = duel[cote];
  const allie = camp.creatures.find((e) => !e.site);
  // Avec d'autres alliés ou ennemis, une autre attaque pourrait débloquer ou
  // modifier celle du Djinn : ce plan n'est pas exploré ici.
  // Ces deux créatures n'ont ni effet d'attaque ni effet de mort alliée.
  const allieSimpleSousVoile = duel.brouillardCombat && nombreCorps(duel, camp) === 1
    && ['gardienne-des-portes-de-sable', 'ashigaru-des-braises'].includes(allie.carteId)
    && !allie.arme && !allie.armes?.length && nombreCorps(duel, duel[autre(cote)]) === 0;
  if (duel.moba || duel.tour !== cote || duel.phase !== 'principale'
    || (nombreCorps(duel, camp) && !allieSimpleSousVoile)
    || !carte.furtif || !carte.ephemere || carte.arrivee || carte.destruction
    || carte.honneur || carte.tenacite || carte.mortAlliee || retoursAuDeckInvocation(carte, duel, cote)
    // Une magie, une arme ou une invocation spéciale pourrait changer le plan.
    || camp.main.some((id) => !duelCardById(id) || duelCardById(id)?.kind === 'site'
      || (id !== carte.id && rpgCarteEmbuscade(id)))
    // Une autre créature peut être jouée au même tour et changer son intérêt.
    || camp.main.some((id) => id !== carte.id)) return false;
  try {
    return moteur.rpgAvecCompteurEntitesIsole(() => {
      const posee = copierDuelPourRecherche(duel);
      let jetsPose = 0;
      moteur.rpgReglerHasard(posee, () => { jetsPose += 1; return 0.5; });
      const pose = moteur.rpgJouerCreature(posee, cote, carte.id);
      if (!pose.ok || !pose.entite || !pose.entite.detruireFinDuTour || jetsPose
        || !moteur.rpgPeutAttaquer(pose.entite)) return false;
      const main = [...camp.main];
      main.splice(main.indexOf(carte.id), 1);
      const quotaApresPose = camp.invocationNormaleJouee || !rpgInvocationSpecialeSurSonTour(duel, cote, carte);
      const lignesApresPose = quotaApresPose
        ? [...new Set([...(camp.invocationsNormalesLignes ?? []), ligneQuotaInvocation(carte)])]
        : camp.invocationsNormalesLignes;
      const attendu = { ...camp, main, creatures: [...camp.creatures, pose.entite], invocationNormaleJouee: quotaApresPose,
        ...(lignesApresPose ? { invocationsNormalesLignes: lignesApresPose } : {}) };
      const vueDuel = (etat) => {
        const { joueur, sorcier, log, combatDeclare, combatFeed, combatAnimations, combatAnimationSeq, prochainUid, ...visible } = etat;
        return visible;
      };
      if (JSON.stringify(attendu) !== JSON.stringify(posee[cote])
        || JSON.stringify(duel[autre(cote)]) !== JSON.stringify(posee[autre(cote)])
        || JSON.stringify(vueDuel(duel)) !== JSON.stringify(vueDuel(posee))) return false;
      const choix = rpgCiblesIndividuellesClassique(posee, cote, pose.entite.id);
      const cibles = [...(choix.directe ? [null] : []), ...choix.cibles];
      if (!cibles.length) return false;
      const attaquesSansEffet = cibles.every((cibleId) => {
        const probe = copierDuelPourRecherche(posee);
        let jets = 0;
        moteur.rpgReglerHasard(probe, () => { jets += 1; return 0.5; });
        if (!rpgDeclarerAttaqueIndividuelleClassique(probe, cote, pose.entite.id, cibleId).ok
          || !rpgResoudreAttaqueIndividuelleClassique(probe, cote).ok || jets || moteur.rpgVainqueur(probe)) return false;
        const survivant = probe[cote].creatures.find((e) => e.id === pose.entite.id);
        const avant = survivant ? posee[cote] : { ...posee[cote],
          creatures: posee[cote].creatures.filter((e) => e.id !== pose.entite.id),
          cimetiere: [...posee[cote].cimetiere, carte.id] };
        const apres = survivant ? { ...probe[cote], creatures: probe[cote].creatures.map((e) =>
          e.id === pose.entite.id ? { ...e, attaquee: pose.entite.attaquee } : e) } : probe[cote];
        return JSON.stringify(avant) === JSON.stringify(apres)
          && JSON.stringify(posee[autre(cote)]) === JSON.stringify(probe[autre(cote)])
          && JSON.stringify(vueDuel(posee)) === JSON.stringify(vueDuel(probe));
      });
      if (!attaquesSansEffet || !nombreCorps(duel, camp)) return attaquesSansEffet;

      // Une alliée peut réagir à la mort de l'éphémère, même s'il ne frappe
      // pas. Comparer les deux fins de tour avec le moteur, sans réponses ni
      // hasard ; masquer les paquets et la main adverse avant toute simulation.
      const sans = copierDuelPourRecherche(duel);
      const avec = copierDuelPourRecherche(posee);
      const adv = autre(cote);
      let jets = 0;
      for (const etat of [sans, avec]) {
        for (const side of ['joueur', 'sorcier']) {
          etat[side].deck = etat[side].deck.map(() => 'ashigaru-des-braises');
        }
        etat[adv].main = etat[adv].main.map(() => 'ashigaru-des-braises');
        moteur.rpgReglerHasard(etat, () => { jets += 1; return 0.5; });
        moteur.rpgFinDeTour(etat);
        if (etat.tour !== adv || moteur.rpgVainqueur(etat) || etat.renfortChoixEnAttente
          || etat.arriveeEnAttente || etat.effetCreatureEnAttente || etat.destructionsEnAttente?.length
          || etat.defausseEnAttente || etat.siteEnAttente || etat.boualemEnAttente
          || etat.joueur.manaChoixEnAttente || etat.sorcier.manaChoixEnAttente
          || etat.transitionRetours || etat.finDeTour || etat.annonce) return false;
      }
      if (jets || avec[cote].creatures.some((e) => e.id === pose.entite.id)) return false;
      const vueCamp = (etatCamp) => {
        const { main: mainCachee, deck, ...visible } = etatCamp;
        return { ...visible, main: mainCachee.length, deck: deck.length };
      };
      const sansAllie = vueCamp(sans[cote]);
      // Les anciens champs d'invocation ne sont que des traces de la pose.
      const attenduFin = { ...sansAllie, main: sansAllie.main - 1, invocationNormaleJouee: quotaApresPose,
        ...(lignesApresPose ? { invocationsNormalesLignes: lignesApresPose } : {}),
        cimetiere: [...sansAllie.cimetiere, carte.id] };
      return JSON.stringify(attenduFin) === JSON.stringify(vueCamp(avec[cote]))
        && JSON.stringify(vueCamp(sans[adv])) === JSON.stringify(vueCamp(avec[adv]))
        && JSON.stringify(vueDuel(sans)) === JSON.stringify(vueDuel(avec));
    });
  } catch {
    return false;
  }
}

/** Plan borné après le combat : une Étincelle invoquée spécialement peut être
 * le second sacrifice nécessaire à une grosse créature sans effet d'arrivée.
 * Ne l'autoriser que si le moteur et la politique de sacrifice confirment les
 * deux poses sans aléa ni choix en attente. */
function etincellePrepareSacrifice(duel, cote, carte, exclus) {
  const camp = duel[cote];
  const allie = camp.creatures.find((e) => !e.site);
  const suiteId = camp.main.find((id) => id !== carte.id);
  if (duel.moba || duel.tour !== cote || duel.phase !== 'principale2'
    || carte.id !== 'djinn-de-la-premiere-etincelle' || camp.main.length !== 2
    || !['orochi', 'fleau-de-la-lune-noire'].includes(suiteId) || exclus.has(suiteId)
    || nombreCorps(duel, camp) !== 1
    // Ces trois créatures n'ont pas d'effet déclenché par leur destruction.
    || !['ashigaru-des-braises', 'novice-des-cendres', 'messagere-des-cendres'].includes(allie.carteId)
    || allie.arme || allie.armes?.length
    || !rpgInvocationSpecialeSurSonTour(duel, cote, carte)) return false;
  const suite = duelCardById(suiteId);
  if (!suite || invocationPossible(duel, cote, suite)) return false;
  try {
    return moteur.rpgAvecCompteurEntitesIsole(() => {
      const probe = copierDuelPourRecherche(duel);
      const adv = autre(cote);
      // Seules les tailles des zones cachées sont utilisées, jamais leur contenu.
      for (const side of ['joueur', 'sorcier']) probe[side].deck = probe[side].deck.map(() => 'ashigaru-des-braises');
      probe[adv].main = probe[adv].main.map(() => 'ashigaru-des-braises');
      let jets = 0;
      moteur.rpgReglerHasard(probe, () => { jets += 1; return 0.5; });
      const avant = copierDuelPourRecherche(probe);
      const pose = moteur.rpgJouerCreature(probe, cote, carte.id);
      if (!pose.ok || !pose.entite || jets || probe[cote].invocationNormaleJouee
        || moteur.rpgVainqueur(probe) || probe.renfortChoixEnAttente || probe.arriveeEnAttente
        || probe.effetCreatureEnAttente || probe.destructionsEnAttente?.length || probe.defausseEnAttente
        || probe.siteEnAttente || probe.boualemEnAttente || probe.annonce || probe.finDeTour
        || !invocationPossible(probe, cote, suite)) return false;
      const victimes = choisirSacrificesInvocationIA(probe, cote, suite);
      if (!victimes || victimes.length !== 2 || !victimes.includes(allie.id)
        || !victimes.includes(pose.entite.id)) return false;
      const resultat = moteur.rpgJouerCreature(probe, cote, suite.id, null, { sacrificeIds: victimes });
      if (!resultat.ok || !resultat.entite || jets || moteur.rpgVainqueur(probe)
        || probe.renfortChoixEnAttente || probe.arriveeEnAttente || probe.effetCreatureEnAttente
        || probe.destructionsEnAttente?.length || probe.defausseEnAttente || probe.siteEnAttente
        || probe.boualemEnAttente || probe.annonce || probe.finDeTour) return false;
      // Ne pas justifier la préparation par une simulation du prochain tour ou
      // par une carte cachée : le gain doit être matériel dès la seconde pose.
      return evaluerPositionIA(probe, cote) - evaluerPositionIA(avant, cote) >= 4;
    });
  } catch {
    return false;
  }
}

/** Coups actuellement jouables, ordonnés par l'heuristique historique. */
function candidatsCartesIA(duel, cote, options = {}) {
  const { profil, rng } = optionsIA(duel, cote, options);
  const camp = duel[cote];
  const exclus = options.exclus ?? new Set();
  const candidats = [];
  const ciblesCondamnees = options.seulementInstants ? ciblesCondamneesAuCombat(duel, cote, options.combat) : null;
  for (const carteId of [...camp.main, ...(camp.reserveAscension ?? []), ...(camp.reserveBoss ?? [])]) {
    if (sortTransfere(carteId) || equipementRetire(carteId)) continue;
    const carte = duelCardById(carteId) ?? magieById(carteId) ?? armeById(carteId);
    if (!carte || carte.kind === 'terrain' || terrainById(carteId)) continue;
    if (exclus.has(carteId)) continue;
    if (carte.ascension && !ascensionDisponible(duel, cote, carte)) continue;
    // En classique individuel la seconde phase principale vient après toutes
    // les attaques : un furtif sans effet d'arrivée ne pourra pas frapper avant
    // de disparaître. Ne pas écarter les arrivées ou les synergies de mort.
    if (!duel.moba && duel.phase === 'principale2' && carte.furtif && carte.ephemere
      && !carte.arrivee && !carte.destruction && retoursAuDeckInvocation(carte, duel, cote) === 0
      && !camp.creatures.some((e) => duelCardById(e.carteId)?.mortAlliee)
      && !etincellePrepareSacrifice(duel, cote, carte, exclus)) continue;
    // Hors de son tour (blocage, fin de tour) : seuls les sorts de réponse, et
    // jamais un contre — il n'y a rien à contrer.
    if (options.seulementInstants && (!carte.instant || carte.effet?.type === 'contresort')) continue;
    if (!moteur.rpgPeutPayer(camp, carte) || !invocationPossible(duel, cote, carte)) continue;
    // Le boss passe avant tout : dès qu'il est payable et débloqué, il est le seul choix.
    if (estBossTour(carte)) {
      if (options.seulementInstants || !bossDebloque(duel, cote)) continue;
      return [{ carteId, emplacement: rpgChoisirPlacementIA(duel, cote, carte, { sansIds: [], cibleId: null }), cibleId: null, cibleAllieeId: null, score: 1000 }];
    }
    if (!depensePermiseAvantBoss(duel, cote, Number(carte.cost) || 0) || prendPlaceDuBoss(duel, cote, carte)) continue;
    if (duelCardById(carteId)) {
      // Le prix vient de la main : le plateau ne se vide plus, sauf pour les
      // matériaux d'une Ascension.
      const materiaux = carte.ascension ? sacrificesInvocation(carte) : 0;
      const retours = retoursAuDeckInvocation(carte, duel, cote);
      const maxChamp = duel.modeMana === RPG_MODE_MANA_ESSAI ? 5 : 6;
      if ((nombreCorps(duel, camp) - materiaux) >= maxChamp) continue;
      if (!retours && !materiaux) {
        const memeLigne = camp.creatures.filter((e) => Boolean(e.distance) === Boolean(carte.distance)).length;
        if (memeLigne >= 3) continue;
      }
    }
    if (!options.seulementInstants && djinnSansEffetCeTour(duel, cote, carte)) continue;
    const evaluation = scoreCarte(duel, cote, carte, profil, rng, ciblesCondamnees);
    if (!evaluation || !(evaluation.score > 0)) continue;
    const effet = effetLie(carte, lienSatisfait(carte, camp.creatures)) ?? {};
    // Un simple dégât au visage non létal est rarement une raison de brûler
    // une réponse après avoir écarté une cible déjà condamnée.
    if (ciblesCondamnees?.size && evaluation.cibleId === 'sorcier'
      && effet.type === 'degats' && effet.cible === 'creature' && !effet.gel && !effet.echo
      && (effet.amount ?? 0) < (duel[autre(cote)].pv ?? 0) + (duel[autre(cote)].bouclier ?? 0)) continue;
    // Filet de sécurité : la cible désignée chez l'adversaire doit être
    // légale. Une créature protégée contre la couleur de la carte (ou dérobée
    // aux magies par le Serpent du monde) est refusée par le moteur — la carte
    // annoncée serait alors un tour perdu, le sorcier s'arrêtant sur un refus.
    if (evaluation.cibleId && evaluation.cibleId !== 'sorcier') {
      const visee = duel[autre(cote)].creatures
        .find((entite) => entite.id === evaluation.cibleId);
      if (visee && (estProtegee(visee, cardColors(carte)) || horsDAtteinteDuSort(visee, carte))) continue;
    }
    const destructionNeutre = carte.arrivee?.type === 'destruction-cible' && carte.arrivee?.portee === 'tous';
    let retourIds = choisirSacrificesInvocationIA(duel, cote, carte, evaluation.cibleId ?? null);
    if (destructionNeutre && retourIds === null && evaluation.cibleId) {
      retourIds = choisirSacrificesInvocationIA(duel, cote, carte, null);
    }
    if (retourIds === null) continue;
    if (destructionNeutre) {
      // La cible est choisie après paiement : le plateau ne bouge plus (le prix
      // vient de la main), mais une Ascension retire bien ses matériaux.
      const vue = { ...duel, [cote]: { ...camp, creatures: camp.creatures.filter((e) => !retourIds.includes(e.id)) } };
      evaluation.cibleId = choisirCibleAutoIA(vue, cote, carte, { profil, rng });
      const allie = vue[cote].creatures.find((e) => e.id === evaluation.cibleId);
      if (allie) evaluation.score -= valeurEntite(allie);
    }
    // L'IA choisit la colonne de pose de la créature qui entre en jeu : la
    // ligne est imposée par la fiche, la case libre la mieux placée est choisie
    // ici et transmise au moteur, au lieu de laisser le premier trou libre.
    const emplacement = ['creature', 'hero', 'site'].includes(carte.kind)
      ? rpgChoisirPlacementIA(duel, cote, carte, { sansIds: retourIds ?? [], cibleId: evaluation.cibleId ?? null }) : null;
    candidats.push({
      carteId,
      ...(retourIds.length ? { retourIds } : {}),
      ...(emplacement !== null ? { emplacement } : {}),
      cibleId: evaluation.cibleId ?? null,
      cibleAllieeId: evaluation.cibleAllieeId ?? null,
      score: evaluation.score - retourIds.reduce((total, id) => {
        // Une carte rendue au deck n'est pas perdue : elle coûte seulement son
        // tempo — plus cher si c'est une créature, et selon son coût imprimé.
        const fiche = duelCardById(id) ?? cardById(id);
        const victime = camp.creatures.find((e) => e.id === id);
        return victime
          ? total + 4 + (attaqueDisponiblePourSacrifice(duel, victime) ? 4 : 0)
          : total + 1.5 + (Number(fiche?.cost) || 0) * 0.5;
      }, 0) + (profil.style === 'controle' && carte.kind === 'magie' ? 0.5 : 0),
    });
  }
  return candidats.sort((a, b) => b.score - a.score);
}

/**
 * Copie isolée du duel pour essayer un coup sans toucher à la vraie partie.
 * Les états du moteur sont des données simples ; `structuredClone` conserve
 * aussi les propriétés optionnelles, avec un repli pour les WebView anciens.
 */
function copierDuelPourRecherche(duel) {
  if (typeof globalThis.structuredClone === 'function') return globalThis.structuredClone(duel);
  return JSON.parse(JSON.stringify(duel));
}

/** Applique un candidat dans une copie en passant par les vraies règles. */
function simulerCoupCarte(duel, cote, coup) {
  try {
    const simulation = copierDuelPourRecherche(duel);
    moteur.rpgReglerHasard(simulation, () => 0.5);
    let resultat;
    if (armeById(coup.carteId)) {
      resultat = moteur.rpgJouerArme(simulation, cote, coup.carteId, coup.cibleId);
    } else if (duelCardById(coup.carteId)) {
      resultat = moteur.rpgJouerCreature(simulation, cote, coup.carteId, coup.cibleId, { retourIds: coup.retourIds ?? coup.sacrificeIds ?? null, emplacement: coup.emplacement ?? null });
    } else if (magieById(coup.carteId)) {
      resultat = moteur.rpgLancerMagie(
        simulation, cote, coup.carteId, coup.cibleId, coup.cibleAllieeId,
      );
    }
    return resultat?.ok ? simulation : null;
  } catch {
    // Un effet qui ne peut pas être simulé ne doit jamais bloquer le vrai tour.
    return null;
  }
}

/**
 * Valeur publique d'une position : vie, table, terrains, main (en nombre de
 * cartes) et mana encore disponible. Le contenu de la main adverse n'est
 * jamais consulté : l'IA ne s'accorde pas de connaissance cachée.
 */
export function evaluerPositionIA(duel, cote) {
  const vainqueur = moteur.rpgVainqueur(duel);
  if (vainqueur === cote) return 100000;
  if (vainqueur && vainqueur !== 'egalite') return -100000;
  if (vainqueur === 'egalite') return 0;

  const valeurCamp = (camp) => {
    // Chaque PV gagné doit améliorer la position, y compris autour du seuil
    // de danger : pas de saut de coefficient qui ferait préférer 7 PV à 8.
    const pv = Math.max(0, camp.pv ?? 0);
    const vie = pv * 1.1 + Math.min(pv, 7) * .35 + (camp.bouclier ?? 0) * 0.8;
    const creatures = (camp.creatures ?? []).reduce((total, entite) => {
      const tempo = moteur.rpgPeutAttaquer(entite)
        ? Math.max(0, entite.atk ?? 0) * 0.12
        : 0;
      return total + valeurEntite(entite) + tempo + rpgValeurGrosseCreatureIA(entite);
    }, 0);
    const terrains = (camp.terrains ?? []).length * 1.15;
    const cartes = Math.min(12, camp.main?.length ?? 0) * 1.35;
    const mana = RPG_ELEMENTS.reduce((total, couleur) => total + (camp.mana?.[couleur] ?? 0), 0) * 0.1;
    return vie + creatures + terrains + cartes + mana;
  };

  return valeurCamp(duel[cote]) - valeurCamp(duel[autre(cote)])
    + rpgValeurEconomieIA(duel, cote) - rpgValeurEconomieIA(duel, autre(cote));
}

/** Les contres étroits sont dépensés avant les réponses universelles.
 * À portée égale, conserver l'Infiltration et l'attaque d'une source prête.
 * La liste est fournie par le moteur : aucun contournement de légalité. */
export function choisirSourceContreIA(duel, cote = 'sorcier') {
  const cout = (entite) => {
    const effet = duelCardById(entite.carteId)?.activation?.effet;
    const souplesse = { creature: 0, sort: 1, activation: 1, 'effet-creature': 1, 'sort-ou-activation': 3, carte: 4 }[effet?.cible] ?? 0;
    return souplesse * 3 + (entite.infiltration ? 2 : 0)
      + (moteur.rpgPeutAttaquer(entite) ? Math.max(0, entite.atk) * 0.25 : 0);
  };
  return moteur.rpgEffetsReponseDisponibles(duel, cote)
    .filter(e => duelCardById(e.carteId)?.activation?.effet?.type === 'contresort')
    .sort((a, b) => cout(a) - cout(b))[0] ?? null;
}

/** Le renfort qui dépasse le plafond permanent n'est pas un soin gagné :
 * sans cela, +0/+2 ferait dépenser le Veilleur même contre un tir à zéro. */
function evaluerApresReponseIA(duel, cote) {
  const vue = { ...duel };
  for (const side of ['joueur', 'sorcier']) {
    const camp = duel[side];
    vue[side] = { ...camp, creatures: camp.creatures.map(e => {
      const bonus = (camp.bonusTemporaires ?? []).filter(b => b.entiteId === e.id)
        .reduce((total, b) => total + Math.max(0, b.def ?? 0), 0);
      return bonus ? { ...e, pv: Math.min(e.pv, Math.max(0, (e.pvMax ?? e.def) - bonus)) } : e;
    }) };
  }
  return evaluerPositionIA(vue, cote);
}

/** Choisir entre passer, une réponse de plateau et un sort de réponse APRÈS
 * leur effet sur l'attaque annoncée. Évite les interceptions suicidaires,
 * les tirs absorbés et les sorts qui ne sauvent personne.
 * undefined = mode non pris en charge ; null = conserver ses ressources.
 * Recherche bornée, sans dérouler le prochain tour ni prédire les pioches.
 */
export function choisirReponseCombatIA(duel, cote = 'sorcier') {
  if (duel.moba || duel.brouillardCombat || !duel.combatDeclare?.cibleIndividuelle
    || duel.combatDeclare.cote === cote || !duel.fenetreReponse
    || rpgProfilIA(duel[cote]?.ia).niveau === 'recit') return undefined;
  return moteur.rpgAvecCompteurEntitesIsole(() => {
    try {
      const profil = rpgProfilIA(duel[cote]?.ia);
      const choix = moteur.rpgEffetsReponseDisponibles(duel, cote)
        .filter(e => duelCardById(e.carteId)?.activation?.reponseAttaque)
        .flatMap(e => moteur.rpgCiblesReponseAttaque(duel, cote, e.id)
          .map(cibleId => ({ type: 'reponse', entiteId: e.id, cibleId })));
      const magies = candidatsCartesIA(duel, cote, { seulementInstants: true, rng: () => .5, ia: duel[cote].ia })
        .slice(0, profil.largeur * 2)
        .map(coup => ({ ...coup, type: 'magie' }));
      if (!choix.length && !magies.length) return null;
      // Trois scénarios indépendants de l'aléatoire réel : issue ordinaire et
      // deux extrêmes pour ne pas prendre un critique/esquive pour une certitude.
      const scenarios = [{ jet: .03, poids: .1 }, { jet: .5, poids: .8 }, { jet: .97, poids: .1 }];
      const noter = (coup) => {
        let score = 0;
        for (const { jet, poids } of scenarios) {
          const probe = copierDuelPourRecherche(duel);
          // L'identité des pioches et de la main adverse ne fait pas partie
          // des connaissances de l'IA. Seuls leurs effectifs sont conservés.
          for (const side of ['joueur', 'sorcier']) {
            probe[side].deck = probe[side].deck.map(() => 'chien-du-guet');
            if (side !== cote) probe[side].main = probe[side].main.map(() => 'chien-du-guet');
          }
          moteur.rpgReglerHasard(probe, () => jet);
          if (coup) {
            const res = coup.type === 'reponse'
              ? moteur.rpgActiverEffetReponse(probe, cote, coup.entiteId, { cibleId: coup.cibleId })
              : moteur.rpgLancerMagie(probe, cote, coup.carteId, coup.cibleId, coup.cibleAllieeId);
            if (!res?.ok) return null;
          }
          if (!moteur.rpgVainqueur(probe)
            && !rpgResoudreAttaqueIndividuelleClassique(probe, duel.combatDeclare.cote).ok) return null;
          // Les choix suspendus ne sont pas un résultat acquis.
          if (probe.renfortChoixEnAttente || probe.arriveeEnAttente || probe.effetCreatureEnAttente
            || probe.destructionsEnAttente?.length || probe.defausseEnAttente || probe.siteEnAttente
            || probe.boualemEnAttente || probe.annonce) return null;
          score += poids * evaluerApresReponseIA(probe, cote);
        }
        // Une réponse par présence a une valeur future, même sans coût en or.
        return score - (coup?.type === 'reponse' ? 1.5 : 0);
      };
      const passer = noter(null);
      if (passer === null) return undefined;
      let meilleur = null;
      let maximum = passer + .1;
      for (const coup of [...choix, ...magies]) {
        const score = noter(coup);
        if (score !== null && score > maximum) { maximum = score; meilleur = coup; }
      }
      return meilleur;
    } catch {
      // Une sauvegarde ancienne ou un effet non simulable ne bloque pas le jeu.
      return undefined;
    }
  });
}

/** Recherche bornée des meilleurs coups de la phase principale. */
function rechercherMeilleureSuite(duel, cote, profil, profondeur, rng) {
  const valeurActuelle = evaluerPositionIA(duel, cote);
  let meilleur = { valeur: valeurActuelle, coup: null };
  if (profondeur <= 0 || Math.abs(valeurActuelle) >= 100000) return meilleur;

  const optionsRecherche = {
    ia: { niveau: profil.niveau, style: profil.style },
    rng,
    exclus: new Set(),
  };
  const candidats = candidatsCartesIA(duel, cote, optionsRecherche)
    .slice(0, profil.largeur);
  for (const coup of candidats) {
    const simulation = simulerCoupCarte(duel, cote, coup);
    if (!simulation) continue;
    const suite = rechercherMeilleureSuite(
      simulation, cote, profil, profondeur - 1, rng,
    );
    // Le score initial départage les positions très proches sans remplacer
    // l'évaluation réelle du plateau par une simple somme de bonus heuristiques.
    const departage = Math.min(0.25, Math.max(0, coup.score) * 0.0025);
    const valeur = suite.valeur + departage;
    if (valeur > meilleur.valeur) meilleur = { valeur, coup };
  }
  return meilleur;
}

/** Victoire en une attaque certaine, avec les règles classiques et si la
 * réponse adverse est passée. Aucune carte piochée ou issue aléatoire n'est
 * utilisée pour construire ce plan. */
function victoireImmediateClassique(duel, cote, attaquants) {
  for (const attaquant of attaquants.filter(moteur.rpgPeutAttaquer)) {
    const choix = rpgCiblesIndividuellesClassique(duel, cote, attaquant.id);
    for (const cibleId of [...(choix.directe ? [null] : []), ...choix.cibles]) {
      const probe = copierDuelPourRecherche(duel);
      let jets = 0;
      moteur.rpgReglerHasard(probe, () => { jets += 1; return 0.5; });
      if (!rpgDeclarerAttaqueIndividuelleClassique(probe, cote, attaquant.id, cibleId).ok
        || !rpgResoudreAttaqueIndividuelleClassique(probe, cote).ok || jets
        || probe.renfortChoixEnAttente || probe.arriveeEnAttente || probe.effetCreatureEnAttente
        || probe.destructionsEnAttente?.length || probe.defausseEnAttente || probe.siteEnAttente
        || probe.boualemEnAttente || probe.annonce || probe.combatDeclare) continue;
      if (['joueur', 'sorcier'].some((camp) => JSON.stringify(probe[camp].main) !== JSON.stringify(duel[camp].main)
        || JSON.stringify(probe[camp].deck) !== JSON.stringify(duel[camp].deck))) continue;
      if (moteur.rpgVainqueur(probe) === cote) return true;
    }
  }
  return false;
}

/** Donner la priorité à un Djinn prêt à gagner tout de suite plutôt que
 * dépenser l'unique invocation sur une présence durable. Les effets d'arrivée,
 * sacrifices et choix en attente restent soumis à la politique habituelle. */
function djinnGagnantImmediat(duel, cote, candidats) {
  if (duel.moba || duel.tour !== cote || duel.phase !== 'principale' || duel.brouillardCombat) return null;
  const furtifs = candidats.filter((coup) => {
    const carte = duelCardById(coup.carteId);
    return carte?.furtif && carte.ephemere && !carte.arrivee
      && !(coup.retourIds?.length ?? coup.sacrificeIds?.length) && !retoursAuDeckInvocation(carte, duel, cote);
  });
  if (!furtifs.length) return null;
  try {
    return moteur.rpgAvecCompteurEntitesIsole(() => {
      // Ne pas dépenser une carte si une créature déjà présente peut conclure.
      if (victoireImmediateClassique(duel, cote, duel[cote].creatures)) return null;
      for (const coup of furtifs) {
        const probe = copierDuelPourRecherche(duel);
        let jets = 0;
        moteur.rpgReglerHasard(probe, () => { jets += 1; return 0.5; });
        const pose = moteur.rpgJouerCreature(probe, cote, coup.carteId, coup.cibleId, { emplacement: coup.emplacement ?? null });
        if (!pose.ok || !pose.entite || jets || probe.renfortChoixEnAttente || probe.arriveeEnAttente
          || probe.effetCreatureEnAttente || probe.destructionsEnAttente?.length || probe.defausseEnAttente
          || probe.siteEnAttente || probe.boualemEnAttente || probe.annonce || probe.combatDeclare) continue;
        if (victoireImmediateClassique(probe, cote, [pose.entite])) return coup;
      }
      return null;
    });
  } catch {
    return null;
  }
}

/**
 * Le prochain coup du sorcier : la carte la plus utile avec sa cible, ou
 * null quand il n’a rien d’intéressant à faire. Les niveaux Normale et
 * Veilleur simulent en plus plusieurs séquences courtes avec les vraies règles
 * du moteur ; le Veilleur explore plus de réponses et deux coups à l'avance.
 */
export function choisirCarteIA(duel, cote, options = {}) {
  // La recherche crée des entités dans ses copies ; aucune ne doit consommer
  // les identifiants de la partie réelle, même en cas d'exception.
  return moteur.rpgAvecCompteurEntitesIsole(() => choisirCarteIAInterne(duel, cote, options));
}

function choisirCarteIAInterne(duel, cote, options) {
  const { profil, rng } = optionsIA(duel, cote, options);
  const candidats = candidatsCartesIA(duel, cote, options);
  if (!candidats.length) return null;
  if (profil.tauxErreur > 0 && candidats.length > 1 && rng() < profil.tauxErreur) {
    return candidats[Math.floor(rng() * candidats.length)];
  }
  if (!options.seulementInstants) {
    const victoire = planifierVictoireCarteIA(duel, cote, candidats, profil);
    if (victoire !== undefined) return victoire;
  }
  const djinnGagnant = options.seulementInstants ? null : djinnGagnantImmediat(duel, cote, candidats);
  if (djinnGagnant) return djinnGagnant;
  // Un sort de réponse se choisit en réponse immédiate : pas de planification de
  // phase principale, le joueur attend déjà la réponse du sorcier.
  if (!profil.profondeur || options.seulementInstants) return candidats[0];
  const plan = rechercherMeilleureSuite(duel, cote, profil, profil.profondeur, rng);
  // Si un effet personnalisé refuse la simulation, l'heuristique éprouvée
  // garde toujours la main et la partie continue normalement.
  return plan.coup ?? candidats[0];
}

/**
 * Défausse d’une carte de la main (Jörmungandr…) : l’IA écarte la carte la
 * moins précieuse — un terrain excédentaire si la table est déjà garnie,
 * sinon la carte au score le plus faible.
 */
/** La carte vue comme le sort dont son effet activé vient : ni son arrivée
 *  (elle ne se rejoue pas), ni son statut de créature — juste l'effet, avec
 *  ses couleurs pour la protection. */
function sortDeActivation(carte, activation) {
  // La portée d'une activation vit sur l'activation (`cible: 'creature'`,
  // `'creature-amie'`), alors que le choix de cible d'un sort la lit dans
  // l'effet : on la recopie pour que les deux se parlent.
  const effet = { ...activation.effet };
  if (activation.cible && activation.cible !== 'aucune' && !effet.cible) effet.cible = activation.cible;
  return { ...carte, kind: 'magie', capaciteCreature: true, arrivee: null, effet };
}

/** Les PV qui manquent réellement à une créature (son plafond, pas sa DEF). */
function pvManquants(entite) {
  const plafond = Number.isFinite(Number(entite.pvMax))
    ? Number(entite.pvMax)
    : Math.max(Number(entite.pv) || 0, Number(entite.def) || 0);
  return Math.max(0, plafond - (Number(entite.pv) || 0));
}

/**
 * Un effet qui ne désigne personne (le camp, un sorcier, la main) vaut-il
 * d'être dépensé ? Activer fait tomber `ready` : la créature n'attaque plus
 * ce tour-là — c'est le prix de chaque effet activé, l'IA ne le paie pas pour
 * rien.
 */
function activationSansCibleVaut(duel, cote, entite, effet) {
  const adv = autre(cote);
  const montant = Math.max(0, Number(effet.amount) || 0);
  const allies = duel[cote].creatures;
  const alliesSoignables = allies.filter((allie) => !allie.brulure
    && (!effet.exclutSites || cardById(allie.carteId)?.kind !== 'site'));
  switch (effet.type) {
    case 'etourdissement':
      return Boolean(effet.zoneAttaqueSource) && duel[adv].creatures.some(cible => cardById(cible.carteId)?.kind !== 'site' && !cible.distance
        && !estEtourdie(cible) && !moteur.rpgBouclierEstActif(cible)
        && cibleDegatsActivationAccessible(duel, cote, entite, adv, cible, effet)
        && !moteur.rpgEstProtegee(cible, cardColors(cardById(entite.carteId)))
        && !moteur.rpgEstProtegeeDesSorts(cible, cardColors(cardById(entite.carteId)), 'effet-creature'));
    case 'gain-or':
      return montant > 0;
    case 'jetons': {
      const modele = cardById(effet.jeton);
      if (!modele) return false;
      const places = casesLibresPour(duel[cote], modele, champMax(duel)).length;
      const nombre = effet.remplirChamp ? places : Math.max(0, Math.floor(Number(effet.nombre) || 1));
      return Math.min(places, nombre) > 0;
    }
    case 'renfort-ascension':
      return planRenfortAscension(duel[cote], effet).length > 0;
    case 'renfort-choisi':
      return (duel.modeMana !== RPG_MODE_MANA_ESSAI || allies.length < champMax(duel))
        && candidatsRenfortChoisi(duel[cote], effet).length > 0;
    case 'poison': {
      const couleurs = cardColors(duelCardById(entite.carteId));
      const nouveauPoison = { degats: effet.degats, tours: effet.tours };
      return duel[adv].creatures.some(e => cardById(e.carteId)?.kind !== 'site' && e.pv > 0
        && !moteur.rpgEstProtegee(e, couleurs)
        && !moteur.rpgEstProtegeeDesSorts(e, couleurs, 'effet-creature')
        && !moteur.rpgBouclierEstActif(e)
        && valeurRenouvellementPoison(e, nouveauPoison) > 0);
    }
    case 'reanimation':
      return candidatsRenfortChoisi(duel[cote], { ...effet, type: 'renfort-choisi', zone: 'cimetiere', ascensionAutorisee: !effet.sansAscension }).length > 0;
    case 'pioche':
    case 'pioche-defausse':
      return duel[cote].deck.length > 0 && duel[cote].main.length <= 5;
    case 'prochaine-arrivee-abordage':
      return !duel[cote].prochaineArriveeAbordage && duel[cote].main.some(id => ['creature', 'hero'].includes(duelCardById(id)?.kind));
    case 'destruction-totale':
      return duel[adv].creatures.reduce((total, cible) => total + valeurEntite(cible), 0)
        > allies.reduce((total, allie) => total + valeurEntite(allie), 0);
    case 'souffle-drain':
    case 'transfert':
      // Un boss n'attaque jamais : il n'a rien de mieux à faire de son tour.
      return estBossTour(entite.carteId) || duel[adv].pv <= montant || duel[cote].pv < duel[adv].pv;
    case 'soin':
      return duel[cote].pvMax - duel[cote].pv >= montant;
    case 'soin-tout':
    case 'soin-creatures':
      if (effet.cibleSoi) return (!entite.brulure && pvManquants(entite) > 0 && montant > 0)
        || Boolean(effet.fauchageProchainTour || effet.envolProchainTour
          || effet.volDeVieProchainTour || Number(effet.bonusDefProchainTour) > 0);
      return alliesSoignables.reduce((total, allie) => total + pvManquants(allie), 0)
        + (effet.etJoueur ? Math.min(effet.etJoueur, Math.max(0, duel[cote].pvMax - duel[cote].pv)) : 0) >= montant;
    case 'buff-allies-tour':
      // Le renfort du camp se paie d'une attaque : il faut du monde à grandir.
      return allies.length >= 2;
    case 'buff':
      if (effet.caleOccupeeSeulement) return allies.some(allie => allie.enCale && allie.id !== entite.id);
      if (effet.cible === 'creatures-adverses') {
        return duel[adv].creatures.some((adversaire) => (Number(adversaire.atk) || 0) > 0);
      }
      return allies.length >= 2;
    case 'defausse-adverse':
      return duel[adv].main.length > 0;
    case 'defaussePaquet':
      return duel[adv].deck.length > 0;
    case 'degats': {
      if (effet.cible === 'toutes-creatures') {
        const couleurs = cardColors(cardById(entite.carteId));
        const chanceEtourdissement = Math.min(1, Math.max(0, Number(effet.etourdissementChance) || 0));
        const camps = effet.inclutAllies ? [cote, adv] : [adv];
        let score = 0;
        for (const camp of camps) for (const cible of duel[camp].creatures) {
          if (!(Number(cible.pv) > 0)
            || (effet.exclutSites && cardById(cible.carteId)?.kind === 'site')
            || moteur.rpgEstProtegee(cible, couleurs)
            || moteur.rpgEstProtegeeDesSorts(cible, couleurs, 'effet-creature')
            || cible.bouclier || cible.bouclierLumiere
            || !(montant > 0 || chanceEtourdissement > 0
              || (Number(effet.poison?.degats) > 0 && Number(effet.poison?.tours) > 0))) continue;
          const degats = Math.min(montant, Math.max(0, Number(cible.pv) || 0));
          const tuee = degats > 0 && degats >= cible.pv;
          let valeur = tuee ? valeurEntite(cible) + degats * 0.35 : degats * 0.35;
          if (!tuee && degats > 0 && effet.poison?.degats > 0 && effet.poison?.tours > 0) {
            const pvRestants = Math.max(0, cible.pv - degats);
            valeur += valeurRenouvellementPoison(cible, effet.poison, pvRestants);
          }
          if (effet.etourdissement || chanceEtourdissement > 0) {
            valeur += (effet.etourdissement ? 1 : chanceEtourdissement) * valeurEntite(cible) * 0.25;
          }
          score += camp === adv ? valeur : -valeur;
        }
        return score > 0;
      }
      if (effet.zoneAttaqueSource) return duel[adv].creatures.some(cible => cardById(cible.carteId)?.kind !== 'site' && !cible.distance
        && !cardById(cible.carteId)?.structure
        && cibleDegatsActivationAccessible(duel, cote, entite, adv, cible, effet)
        && cible.pv <= montant && !cible.bouclier && !cible.bouclierLumiere
        && !moteur.rpgEstProtegee(cible, cardColors(cardById(entite.carteId))));
      if (effet.soinAllies) return duel[adv].creatures.some(e => cardById(e.carteId)?.kind !== 'site' && (Number(e.pv) || 0) > 0)
        || allies.some(e => cardById(e.carteId)?.kind !== 'site' && !e.brulure && pvManquants(e) > 0);
      // La vague ne part que si elle rapporte plus qu'elle ne coûte : ce
      // qu'elle abat chez l'adversaire contre ce qu'elle abat chez nous.
      const tombe = (liste) => liste.filter((creature) => (creature.id !== entite.id || Boolean(duelCardById(entite.carteId)?.activation?.sortAssocie))
        && (Number(creature.pv) || 0) <= montant);
      const victimes = tombe(duel[adv].creatures);
      if (!victimes.length) return false;
      const pertes = effet.cible === 'toutes-autres' ? tombe(allies) : [];
      return victimes.reduce((total, creature) => total + valeurEntite(creature), 0)
        > pertes.reduce((total, creature) => total + valeurEntite(creature), 0);
    }
    default:
      return false;
  }
}

/**
 * La cible d'un effet activé : le moteur donne la liste légale (protection,
 * seuil de coût, site indestructible, arme absente), l'IA y prend la meilleure
 * en rejouant le choix du sort dont l'effet vient.
 */
function cibleActivationIA(duel, cote, entite, sort, activation, options) {
  const { profil, rng } = optionsIA(duel, cote, options);
  const effet = activation.effet;
  const amie = ['creature-amie', 'creature-amie-ou-sorcier'].includes(activation.cible);
  const legales = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? []);
  const choisie = ['soin', 'soin-creatures'].includes(effet.type) && amie
    ? meilleureCibleSoinIA(duel, cote, sort)
    : ['retour-main', 'renvoi-main'].includes(effet.type)
      ? meilleureCibleRenvoiIA(duel, cote, sort)
      : ['debuff', 'blocage-force', 'empeche-blocage'].includes(effet.type)
        ? meilleureCibleMarqueeIA(duel, cote, sort)?.id ?? null
        : amie
          ? meilleureCibleAmie(duel, cote, sort, entite.id, sort, legales)
          : choisirCibleAutoIA(duel, cote, sort, { ...options, profil, rng, sourceId: entite.id });
  return choisie && legales.has(choisie) ? choisie : (entite.carteId === 'sonneur-fele' || effet.colonneSource ? duel[autre(cote)].creatures.filter(e => legales.has(e.id)).sort((a, b) => valeurEntite(b) - valeurEntite(a))[0]?.id ?? null : null);
}

/**
 * Capacité activée en jeu : l'effet d'un sort confié à une créature. Activer
 * fait tomber `ready` — la créature n'attaque plus ce tour — donc le coup ne
 * se joue que s'il rapporte : achever une proie, estropier une menace, panser
 * un allié qui tient, piocher quand la main est courte. Retourne null quand
 * rien ne mérite d'être dépensé.
 */
export function choisirActivationIA(duel, cote, options = {}) {
  const profil = options.profil ?? rpgProfilIA(options.ia ?? duel?.[cote]?.ia);
  if (duel.moba || duel.brouillardCombat || profil.niveau === 'recit'
    || duel.tour !== cote || !['principale', 'principale2'].includes(duel.phase)
    || duel.combatDeclare || duel.fenetreReponse) return choisirActivationHeuristiqueIA(duel, cote, options);
  const candidats = [];
  for (const e of duel[cote].creatures) {
    if (!moteur.rpgPeutActiverCapacite(duel, cote, e.id)) continue;
    const activation = rpgCarteEvolution(duelCardById(e.carteId), e)?.activation;
    const coup = choisirActivationHeuristiqueIA(duel, cote, { ...options, profil, rng: () => .5, sourceId: e.id });
    if (coup) candidats.push(coup);
    // Pour les effets ciblés simples, explorer aussi les cibles qui préparent
    // une seconde frappe plutôt que se limiter à une élimination immédiate.
    if (activation && activation.cible !== 'aucune' && !activation.effet.choixDegats
      && ['degats', 'debuff', 'soin', 'exil'].includes(activation.effet.type)) {
      for (const cibleId of moteur.rpgCiblesActivationLegales(duel, cote, e.id) ?? []) {
        if (cibleId !== coup?.cibleId) candidats.push({ entiteId: e.id, cibleId });
      }
    }
  }
  const plan = planifierActivationIA(duel, cote, candidats, profil);
  return plan === undefined ? choisirActivationHeuristiqueIA(duel, cote, options) : plan;
}

function choisirActivationHeuristiqueIA(duel, cote, options = {}) {
  const { profil = rpgProfilIA(duel?.[cote]?.ia), rng = Math.random } = options;
  const adv = autre(cote);
  for (const entite of duel[cote].creatures) {
    if (options.sourceId && entite.id !== options.sourceId) continue;
    const carte = rpgCarteEvolution(duelCardById(entite.carteId), entite);
    const activation = carte?.activation;
    if (!activation?.effet) continue;
    if (!moteur.rpgPeutActiverCapacite(duel, cote, entite.id)) continue;
    const effet = activation.effet;
    if (effet.type === 'teleportation-frappe') {
      const destination = (moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? [])
        .map(cibleId => ({ cibleId, cible: moteur.rpgPremiereCibleFaille(duel, cote, Number(cibleId.slice(7))) }))
        .filter(c => c.cible && !c.cible.infiltration)
        .sort((a, b) => valeurEntite(b.cible) - valeurEntite(a.cible))[0];
      if (destination) return { entiteId: entite.id, cibleId: destination.cibleId };
      continue;
    }
    const montant = Math.max(0, Number(effet.selonAttaque
      ? entite.atk + (effet.bonusAvantCombat?.atk ?? 0)
      : effet.amount) || 0);
    if (effet.type === 'destruction-site-legendaire') {
      const legales = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? []);
      const cible = duel[adv].creatures.filter(e => legales.has(e.id))
        .sort((a, b) => Number(Boolean(b.siteEveille)) - Number(Boolean(a.siteEveille)) || valeurEntite(b) - valeurEntite(a))[0];
      if (cible) return { entiteId: entite.id, cibleId: cible.id };
      continue;
    }
    if (activation.cible === 'aucune') {
      const forme = zoneFormeCarte(activation.zoneCarteId ?? activation.sortAssocie);
      if (forme && ['degats', 'retour-main', 'destruction-coutmax', 'soin-creatures'].includes(effet.type)) {
        const soin = effet.type === 'soin-creatures';
        const chanceEtourdissement = Math.min(1, Math.max(0, Number(effet.etourdissementChance) || 0));
        let meilleur = null; let scoreMax = Math.max(0, Number(activation.prixPv) || 0) * 0.75;
        for (const zone of zonesPossibles(forme, cote, forme === 'rangee' ? campDeZoneImpose(effet, cote) : null)) {
          let score = Math.max(0, Number(effet.etSorcier) || 0);
          for (const camp of [cote, adv]) {
            if (camp === cote && !soin && effet.cible !== 'toutes-autres' && !effet.inclutAllies) continue;
            for (const [index, cible] of duel[camp].creatures.entries()) {
              if (!entiteDansZone(zone, camp, cible, index) || cardById(cible.carteId)?.kind === 'site'
                || moteur.rpgEstProtegee(cible, activation.couleur ?? carte.element)
                || (effet.exclutSoi && cible.id === entite.id)
                || (effet.exclutType && cardHasPrintedType(cible.carteId, effet.exclutType))) continue;
              let valeur;
              if (soin) {
                valeur = cible.brulure ? 0 : Math.min(montant, pvManquants(cible));
              } else if (effet.type === 'degats') {
                // Un bouclier avale la vague : rien à gagner sur cette cible.
                if (camp === adv && (cible.bouclier || cible.bouclierLumiere)) continue;
                const impact = Math.min(montant, Math.max(0, Number(cible.pv) || 0));
                valeur = impact + (cible.pv <= montant ? valeurEntite(cible)
                  : chanceEtourdissement * valeurEntite(cible));
              } else if (effet.type === 'retour-main') {
                valeur = valeurEntite(cible) * 0.6;
              } else {
                valeur = moteur.rpgCoutEntite(cible) <= effet.coutMax ? valeurEntite(cible)
                  : (effet.gel && !cible.gelToursRestants ? valeurEntite(cible) * 0.35 : 0);
              }
              score += camp === adv || soin ? valeur : -valeur;
            }
          }
          if (score > scoreMax) { scoreMax = score; meilleur = zone; }
        }
        if (meilleur) return { entiteId: entite.id, cibleId: null, zone: meilleur };
        continue;
      }
      if (activationSansCibleVaut(duel, cote, entite, effet)) return { entiteId: entite.id, cibleId: null };
      continue;
    }
    if (effet.ouSorcier) {
      const legales = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? []);
      const cible = duel[cote].creatures.filter(e => legales.has(e.id) && !e.brulure && pvManquants(e) > 0)
        .sort((a, b) => pvManquants(b) - pvManquants(a) || valeurEntite(b) - valeurEntite(a))[0];
      if (cible) return { entiteId: entite.id, cibleId: cible.id };
      if ((duel[cote].pvMax ?? duel[cote].pv) > duel[cote].pv) return { entiteId: entite.id, cibleId: 'sorcier' };
      continue;
    }
    if (effet.type === 'etourdissement') {
      const legales = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? []);
      const cible = duel[adv].creatures.filter(e => legales.has(e.id) && !estEtourdie(e) && !moteur.rpgBouclierEstActif(e))
        .sort((a, b) => menace(b) - menace(a) || valeurEntite(b) - valeurEntite(a))[0];
      if (cible) return { entiteId: entite.id, cibleId: cible.id };
      continue;
    }
    if (effet.type === 'combat') {
      const cibles = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? []);
      const champions = new Set(effet.sourceCible === 'creature-amie' ? moteur.rpgChampionsActivationLegales(duel, cote, entite.id) : [entite.id]);
      let meilleur = null; let scoreMax = 0;
      for (const adversaire of duel[adv].creatures) {
        if (!cibles.has(adversaire.id) || moteur.rpgBouclierEstActif(adversaire)) continue;
        for (const champion of duel[cote].creatures) {
          if (!champions.has(champion.id)) continue;
          const dommageAdverse = (estEtourdie(champion) || champion.gelToursRestants > 0 || moteur.rpgEstProtegee(adversaire, activation.couleur ?? carte.element)) ? 0
            : moteur.rpgDegatsApresReductionDistance(adversaire, champion,
              Math.max(0, (champion.atk ?? 0) + (effet.bonusAvantCombat?.atk ?? 0)));
          const dommageChampion = (estEtourdie(adversaire) || adversaire.gelToursRestants > 0 || moteur.rpgEstProtegee(champion, cardColors(duelCardById(adversaire.carteId)))) ? 0
            : moteur.rpgDegatsApresReductionDistance(champion, adversaire, Math.max(0, adversaire.atk ?? 0));
          const pvChampion = champion.pv + (effet.bonusAvantCombat?.def ?? 0);
          const score = Math.min(dommageAdverse, adversaire.pv) * 0.4
            + (dommageAdverse >= adversaire.pv ? valeurEntite(adversaire) : 0)
            - Math.min(dommageChampion, pvChampion) * 0.4
            - (dommageChampion >= pvChampion ? valeurEntite(champion) : 0)
            + (dommageChampion < pvChampion ? (effet.orSiSurvit ?? 0) : 0);
          if (score > scoreMax) { scoreMax = score; meilleur = { entiteId: entite.id, cibleId: adversaire.id, championId: champion.id }; }
        }
      }
      if (meilleur) return meilleur;
      continue;
    }
    if (effet.choixDegats) {
      const legales = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id, { plusieursCibles: true }) ?? []);
      const faibles = duel[adv].creatures.filter(c => legales.has(c.id) && c.pv > 0 && c.pv <= 2
        && !moteur.rpgBouclierEstActif(c)).sort((a, b) => valeurEntite(b) - valeurEntite(a));
      if (faibles.length >= 2) return { entiteId: entite.id, cibleId: faibles[0].id, cibleSecondaireId: faibles[1].id };
    }
    if (effet.type === 'equiper-cimetiere') {
      const armes = [...duel[cote].cimetiere].reverse().filter((id) => !equipementRetire(id) && carteEstArme(cardById(id)));
      const legales = new Set(moteur.rpgCiblesActivationLegales(duel, cote, entite.id) ?? []);
      const porteurs = duel[cote].creatures.filter((candidate) => legales.has(candidate.id))
        .sort((a, b) => valeurEntite(b) - valeurEntite(a));
      for (const armeCarteId of armes) {
        const arme = cardById(armeCarteId);
        // Une hache mord avant son bonus ; le Sabre maudit retire de la DEF.
        // Ne pas dépenser la capacité sur une arme qui tuerait son porteur.
        const cout = Math.max(0, Number(arme.blessurePorteur) || 0)
          + Math.max(0, -(Number(arme.effet?.def) || 0));
        const porteur = porteurs.find((candidate) => candidate.pv > cout && porteurEquipementPertinentIA(candidate, arme));
        if (porteur) return { entiteId: entite.id, cibleId: porteur.id, armeCarteId };
      }
      continue;
    }
    const sort = sortDeActivation(carte, activation);
    if (effet.selonAttaque) sort.effet.amount = montant;
    const cibleId = cibleActivationIA(duel, cote, entite, sort, activation, { ...options, profil, rng });
    if (!cibleId) continue;
    const cible = [...duel[cote].creatures, ...duel[adv].creatures].find((candidate) => candidate.id === cibleId);
    if (!cible) continue;
    const alliee = duel[cote].creatures.some((candidate) => candidate.id === cibleId);
    // Une créature qui n'attaque pas de toute façon (un mur, une créature
    // gelée, une créature qui ne peut pas attaquer) dépense son effet pour
    // rien : elle n'a aucune attaque à perdre. Les autres paient la leur.
    const gratuite = !moteur.rpgPeutAttaquer(entite);
    let vautLeCoup = false;
    if (effet.type === 'degats') {
      const kill = montant >= (Number(cible.pv) || 0);
      vautLeCoup = (kill && valeurEntite(cible) >= 3) || (gratuite && menace(cible) >= 4);
    } else if (alliee) {
      if (['soin', 'soin-creatures'].includes(effet.type)) {
        vautLeCoup = pvManquants(cible) >= 1 && (gratuite || valeurEntite(cible) >= 2 || menace(cible) >= 4);
      } else if (['bouclier', 'bouclier-tour', 'bouclier-lumiere'].includes(effet.type)) {
        vautLeCoup = !cible.bouclier && duel[adv].creatures.length > 0 && valeurEntite(cible) >= 2;
      } else {
        vautLeCoup = (effet.rapidite && rapiditeOuvreAttaque(cible))
          || moteur.rpgPeutAttaquer(cible) || valeurEntite(cible) >= 4;
      }
    } else if (['retour-main', 'renvoi-main'].includes(effet.type)) {
      vautLeCoup = menace(cible) >= 7 || valeurEntite(cible) >= 4;
    } else if (effet.type === 'debuff') {
      vautLeCoup = menace(cible) >= 4;
    } else if (['destruction-cible', 'exil', 'destruction-arme'].includes(effet.type)) {
      vautLeCoup = valeurEntite(cible) >= 2 || armesPortees(cible).length > 0;
    }
    if (vautLeCoup) return { entiteId: entite.id, cibleId };
  }
  return null;
}

export function choisirDefausseIA(duel, cote = 'sorcier') {
  const camp = duel?.[cote];
  const main = camp?.main ?? [];
  if (!main.length) return -1;
  const terrainsEnJeu = (camp.terrains ?? []).length;
  const terrainsEnMain = main.filter((id) => terrainById(id)).length;
  const valeurEnMain = (id) => {
    if (terrainById(id)) {
      return terrainsEnJeu + terrainsEnMain > 5 ? 0.5 : 3;
    }
    const carte = duelCardById(id) ?? magieById(id);
    if (!carte) return 0;
    return (carte.cost ?? 1) + (carte.rarity === 'mythique' ? 4 : carte.rarity === 'rare' ? 2 : 1);
  };
  let meilleurIndex = 0;
  let pireValeur = Infinity;
  for (let i = 0; i < main.length; i += 1) {
    const v = valeurEnMain(main[i]);
    if (v < pireValeur) {
      pireValeur = v;
      meilleurIndex = i;
    }
  }
  return meilleurIndex;
}
