import { rpgFormeEvolution } from './rpgEvolution.js';
import { duelCardById } from './rpgCards.js';

// Les anciennes sauvegardes ont pu figer Défenseur (ou Provocation) sur
// ces entités. Ce marqueur imprimé ne doit pas survivre au rééquilibrage.
const cartesSansDefenseurImprime = new Set([
  'berserk-des-trois-hivers',
  'jarl-au-marteau-de-guerre',
  'gardienne-des-sables-ensevelis',
  'gardienne-des-derniers-noms',
  'guetteuse-des-marees',
  'hatamoto-des-cendres',
  'berserk-du-crepuscule',
  'archere-des-remparts-d-ocre',
  'vigie-des-glaces',
  'harponneur-des-digues',
  'lestrygon-lanceur-de-rocs',
]);

/** Ce qui prime sur tout Défenseur, imprimé ou prêté par un effet : Silence,
 * la suspension d'une activation, et la Furie. Une créature en Furie ne garde
 * plus son camp et peut attaquer ; elle redevient Défenseur si elle retombe. */
export function defenseurPerdu(entite) {
  return Boolean(entite?.silence || entite?.defenseurSuspendu || entite?.furieDeclenchee);
}

/** Seuls les Défenseurs protègent leur camp : sans eux, l'attaquant choisit
 * librement une créature ou le sorcier. Voir `choixAttaque`.
 * L'ancienne propriété des Tours reste reconnue dans les parties sauvegardées. */
// Les anciennes sauvegardes peuvent encore porter l'ancien marqueur : il
// représente désormais Défenseur, sans conserver ses anciennes règles.
export function estDefenseur(entite) {
  if (defenseurPerdu(entite)) return false;
  // Un Défenseur donné par un effet reste actif.
  if (cartesSansDefenseurImprime.has(entite?.carteId ?? entite?.id)) {
    return Boolean(entite.defenseurAccorde || entite.prioriteAttaqueRapide);
  }
  const carte = entite?.carteId && duelCardById(entite.carteId);
  const defenseurImprime = rpgFormeEvolution(carte, entite)?.defenseur ?? carte?.defenseur;
  return Boolean(entite?.defenseur || entite?.defenseurAccorde || entite?.prioriteAttaqueRapide || entite?.provocation
    // Une sauvegarde antérieure peut contenir un ancien instantané de la
    // carte : ses capacités imprimées actuelles restent applicables.
    || defenseurImprime);
}

/** Les boss des tours : ils gardent leur camp, attaquent quand même et
 * atteignent les volantes. */
export function attaqueEnDefenseur(entite) {
  return Boolean((entite?.carteId ? duelCardById(entite.carteId) : entite)?.attaqueEnDefenseur);
}

/** Défenseur interdit toute déclaration d’attaque, sans empêcher blocages,
 * ripostes ou effets. La suspension temporaire du mot-clé reste respectée.
 * Seuls les boss des tours gardent leur camp tout en attaquant
 * (`attaqueEnDefenseur`). */
export function cibleAttaquePermiseDefenseur(attaquant) {
  return !estDefenseur(attaquant) || attaqueEnDefenseur(attaquant);
}

/** Ce que cet attaquant peut frapper, pour toutes les attaques du jeu.
 * `accessibles` : les cibles adverses qu'il peut viser (Envol, Infiltration et
 * protections déjà filtrés), quelles que soient leur ligne et leur colonne. Un
 * Défenseur impossible à viser n'y figure pas : il n'arrête pas l'attaque.
 *
 * - Sans Défenseur accessible, ou avec Infiltration : toutes les cibles et le
 *   sorcier.
 * - Avec un Défenseur accessible : lui seul (`prioritaires`).
 * - Envol survole les Défenseurs au sol (`survoles`) : le sorcier et les
 *   créatures À distance restent ouverts, sauf si un Défenseur a aussi Envol.
 *
 * `directe` : la frappe sur le sorcier est permise. */
export function choixAttaque(attaquant, accessibles = []) {
  if (!attaquant || !cibleAttaquePermiseDefenseur(attaquant)) {
    return { cibles: [], prioritaires: [], survoles: [], directe: false };
  }
  const defenseurs = attaquant.infiltration ? [] : accessibles.filter(estDefenseur);
  if (!defenseurs.length) return { cibles: accessibles, prioritaires: [], survoles: [], directe: true };
  if (attaquant.envol && !defenseurs.some((e) => e.envol)) {
    return {
      cibles: accessibles.filter((e) => e.distance || defenseurs.includes(e)),
      prioritaires: [], survoles: defenseurs, directe: true,
    };
  }
  return { cibles: defenseurs, prioritaires: defenseurs, survoles: [], directe: false };
}

/** Une mêlée au sol ne peut pas viser une volante. Envol, À distance,
 * Attaque ciblée et les boss des tours l'atteignent. */
export function volanteHorsDePortee(attaquant, cible) {
  return Boolean(cible?.envol && !attaquant?.envol && !attaquant?.distance && !attaquant?.coupRapide
    && !attaqueEnDefenseur(attaquant));
}
