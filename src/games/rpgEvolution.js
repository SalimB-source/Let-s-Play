/** Évolution permanente d'une présence : la carte et son identité ne changent pas.
 * Les blessures et les bonus extérieurs sont conservés par des deltas de stats.
 * Le retour en main/cimetière ne conserve que carteId : la prochaine présence
 * recommence donc au niveau 1. Aucun niveau gagné hors du champ de bataille.
 */
export function rpgNiveauEvolution(carte, entite) {
  const maximum = carte?.evolution?.niveaux?.length ?? 1;
  return Math.min(maximum, Math.max(1, Math.trunc(Number(entite?.niveauEvolution ?? carte?.niveauEvolution) || 1)));
}

/** Le prix en or de chaque montée de niveau : 1 or pour le niveau 2, puis
 * 2 or pour le niveau 3. Le joueur paie lui-même, comme pour la Structure. */
export const RPG_PRIX_EVOLUTION = Object.freeze({ 2: 1, 3: 2 });

/** Prix pour faire monter cette présence d'un niveau, `null` au niveau maximal
 * ou pour une carte sans évolution. */
export function rpgPrixEvolution(carte, entite) {
  if (!carte?.evolution?.niveaux?.length) return null;
  const suivant = rpgNiveauEvolution(carte, entite) + 1;
  if (suivant > carte.evolution.niveaux.length) return null;
  return RPG_PRIX_EVOLUTION[suivant] ?? 1;
}

/** Une seule scène par montée réelle, sans la rejouer après le niveau 3. */
export function rpgTransitionEvolutionAnimee(niveauAvant, niveauApres) {
  const avant = Math.max(1, Math.trunc(Number(niveauAvant) || 1));
  const apres = Math.max(1, Math.trunc(Number(niveauApres) || 1));
  return avant < 3 && apres > avant && apres <= 3;
}

export function rpgFormeEvolution(carte, entite) {
  return carte?.evolution?.niveaux?.[rpgNiveauEvolution(carte, entite) - 1] ?? null;
}

/** Fiche de lecture seulement ; ne modifie jamais le catalogue ni l'entité. */
export function rpgCarteEvolution(carte, entite) {
  if (!carte) return carte;
  const niveau = rpgNiveauEvolution(carte, entite);
  const fiche = carte.evolution ? {
    ...carte, ...rpgFormeEvolution(carte, entite), niveauEvolution: niveau,
    ...((rpgFormeEvolution(carte, entite)?.activation ?? carte.activation)?.niveauMinimum > niveau ? { activation: null } : {}),
    text: carte.text,
  } : carte;
  if (!entite?.silence) {
    // Les afflictions reçues (entite.poison/degradation) ne confèrent jamais
    // ces capacités : seuls les gains de Furie de la fiche les prêtent.
    const gains = entite?.furieDeclenchee && entite?.pv > 0 ? fiche.furieGains : null;
    return gains?.poison || gains?.degradation || entite?.poisonAccorde ? {
      ...fiche,
      ...(gains?.poison ? { poison: gains.poison } : {}),
      ...(gains?.degradation ? { degradation: gains.degradation } : {}),
      ...(entite?.poisonAccorde ? { poison: { ...entite.poisonAccorde } } : {}),
    } : fiche;
  }
  // A Silenced presence keeps its identity and stats, but contributes no
  // printed/evolved abilities. Equipment is handled by the duel engine.
  const annulees = [
    'activation', 'arrivee', 'destruction', 'mortAlliee', 'honneur', 'cargaison', 'tenacite',
    'aura', 'compagnie', 'banniere', 'malediction', 'resonance', 'resonanceDefense',
    'resonanceExclutSource', 'resonanceTribu', 'furie', 'furieGains', 'bonusBlessureReelle', 'croissanceTour',
    'croissanceSurvieCombat', 'regeneration', 'natureSauvage', 'effetEvolution', 'bonusContreType', 'bonusContreElement',
    'critiqueEnInfiltration', 'gelEnInfiltration', 'gelCombatChance', 'primeChasseur', 'traquePirates',
    'declenchePrise', 'finTour', 'porteurMeurt', 'riposteAttaque', 'reactionAttaque',
    'combat', 'abordage', 'abordageDynamique', 'butin', 'caleComble', 'clairvoyance',
    'contreAttaque', 'coupCritique', 'coupRapide', 'defenseur', 'distance', 'doitBloquer',
    'envol', 'esquive', 'fauchage', 'furtif', 'infiltration', 'insaisissable', 'mur',
    'nePeutPasAttaquer', 'overkill', 'poison', 'degradation', 'prioriteAttaqueRapide', 'protection',
    'protectionSorts', 'protectionSortsContre', 'rapidite', 'retourDeclenche', 'retourDeck',
    'forceAttaqueDebutTourAdverse', 'degatsArcDebutTour', 'epines', 'bouclierInitial',
    'tribut', 'volDeVie', 'ephemere', 'detruireFinDuTour',
  ];
  const neutraliser = (forme) => ({ ...forme, ...Object.fromEntries(annulees.map((cle) => [cle, null])) });
  const silencee = neutraliser(fiche);
  // Les lectures d'une forme de niveau ne doivent pas contourner le masque.
  if (fiche.evolution?.niveaux) {
    silencee.evolution = { ...fiche.evolution, niveaux: fiche.evolution.niveaux.map(neutraliser) };
  }
  return silencee;
}

export function rpgAvancerEvolution(carte, entite) {
  if (!carte?.evolution || entite?.silence || !(entite?.pv > 0)) return false;
  const niveau = rpgNiveauEvolution(carte, entite);
  const suivant = carte.evolution.niveaux[niveau];
  if (!suivant) return false;
  const actuel = rpgFormeEvolution(carte, entite);
  const atk = suivant.atk - actuel.atk, def = suivant.def - actuel.def;
  entite.atk += atk;
  entite.def += def;
  entite.pv += def;
  entite.pvMax += def;
  // Ajouter le Tribut gagné sans écraser un éventuel bonus temporaire.
  const tribut = (Number(suivant.tribut) || 0) - (Number(actuel.tribut) || 0);
  if (tribut) entite.tribut = (Number(entite.tribut) || 0) + tribut;
  // Une capacité différente acquise à l'évolution possède sa propre charge :
  // ce n'est pas une recharge de l'ancienne (Solde devient l'Entaille au N3).
  if (suivant.activation && suivant.activation !== actuel.activation) {
    entite.activationUtiliseeMatch = false;
    entite.activationUtiliseeCeTour = false;
    entite.activationUtilisee = false;
    delete entite.activationRechargeToursRestants;
  }
  entite.niveauEvolution = niveau + 1;
  // Certaines créatures changent de rang et de nom sans changer de carte.
  if (suivant.name) entite.name = suivant.name;
  // L'Infiltration est acquise au niveau 2, pas renouvelée à chaque tour
  // ni au niveau 3 si la première attaque l'a déjà consommée.
  if (suivant.infiltration && !actuel.infiltration) {
    entite.infiltration = true;
    entite.infiltrationImprimeeConsommee = false;
  }
  if (suivant.fauchage) entite.fauchage = true;
  if (suivant.envol) entite.envol = true;
  if (suivant.volDeVie) entite.volDeVie = true;
  if (suivant.clairvoyance) entite.clairvoyance = true;
  if (suivant.contreAttaque) entite.contreAttaque = true;
  if (suivant.overkill) entite.overkill = true;
  // Le marqueur imprimé peut disparaître ; un Défenseur accordé par un
  // autre effet reste distinct et continue de protéger le camp.
  if (suivant.defenseur != null) entite.defenseur = suivant.defenseur;
  return true;
}
