import { rpgFormeEvolution } from './rpgEvolution.js';
import { positionDe } from './rpgChamp.js';
import { mobaPartageVoie } from './rpgMoba.js';
import { possedeClairvoyance, peutViserEnCombat } from './rpgClairvoyance.js';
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

/** Les Défenseurs attirent les attaques accessibles, même engagés ou gelés,
 * sauf celles des créatures avec Infiltration.
 * L'ancienne propriété des Tours reste reconnue dans les parties sauvegardées.
 * On filtre d'abord les cibles autrement légales : un Défenseur impossible à
 * viser ne doit pas rendre les autres cibles impossibles. Pour une frappe
 * directe en revanche, même un Défenseur inaccessible barre la voie à Envol,
 * sauf s’il est la seule créature adverse et possède Infiltration.
 */
// Les anciennes sauvegardes peuvent encore porter l'ancien marqueur : il
// représente désormais Défenseur, sans conserver ses anciennes règles.
export function estDefenseur(entite) {
  // Silence neutralise le mot-clé imprimé et les Défenseurs prêtés par effet.
  if (entite?.silence) return false;
  // La suspension prime aussi sur le mot-clé imprimé et les anciens instantanés.
  if (entite?.defenseurSuspendu) return false;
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

/** Un Défenseur À distance derrière une mêlée ne provoque pas. La créature
 * reste Défenseur (restrictions d'attaque intactes) et reste ciblable suivant
 * la portée normale. L'écran se lit sur tout son camp, pas sur les seules
 * cibles accessibles à l'attaquant. Sans grille, la mêlée forme le front ;
 * en Conquête, seul le front de sa voie compte. */
export function defenseurImposePriorite(entite, allies = [], { duel = null, cote = null } = {}) {
  if (!estDefenseur(entite)) return false;
  if (!entite.distance) return true;
  return !allies.some((allie) => {
    if (allie === entite || (entite.id != null && allie.id === entite.id)
      || allie.distance || allie.coupRapide || allie.pv <= 0
      || duelCardById(allie.carteId)?.kind === 'site') return false;
    if (duel?.moba) return mobaPartageVoie(duel.moba, allie.mobaLane, entite.mobaLane);
    if (duel?.lignes && cote) {
      const devant = positionDe(allie, cote), derriere = positionDe(entite, cote);
      if (devant && derriere) return devant.colonne === derriere.colonne
        && (cote === 'joueur' ? devant.rangee < derriere.rangee : devant.rangee > derriere.rangee);
    }
    return true;
  });
}

/** Défenseur interdit toute déclaration d’attaque, sans empêcher blocages,
 * ripostes ou effets. La suspension temporaire du mot-clé reste respectée. */
export function cibleAttaquePermiseDefenseur(attaquant) {
  return !estDefenseur(attaquant);
}

export function ciblesDefenseur(cibles = [], attaquant = null, allies = cibles, contexte = {}) {
  cibles = cibles.filter((cible) => cibleAttaquePermiseDefenseur(attaquant));
  if (attaquant?.infiltration) return cibles;
  const defenseurs = cibles.filter((e) => defenseurImposePriorite(e, allies, contexte));
  return defenseurs.length ? defenseurs : cibles;
}

/** Une créature adverse avec Envol interdit la frappe directe *tant qu'une
 * cible reste atteignable* : le vol ne protège plus le sorcier, il protège
 * seulement les créatures qu'il rend intouchables. L'appelant fournit les
 * créatures du champ ou de la voie, sans Sites.
 *
 * `ciblesAtteignables` (facultatif) est la liste des créatures que CET
 * attaquant peut réellement viser, tous filtres déjà appliqués. Fournie et
 * vide, elle rend la frappe directe légale même face à un champ peuplé :
 * l'attaquant n'a plus aucune créature à portée, frapper le sorcier est sa
 * seule action. ABSENTE, la règle historique s'applique (une créature volante
 * suffit à interdire la frappe directe) pour les appelants qui n'ont pas
 * encore calculé l'atteignabilité.
 *
 * Attaque ciblée exige une colonne / voie vide de créatures, indépendamment
 * de leur atteignabilité. Pour les autres attaques, champ vide, unique
 * infiltrée ou Envol sans Défenseur autorisent la
 * frappe. */
export function attaqueDirectePermise(attaquant, creaturesAdverses = [], ciblesAtteignables = null, contexte = {}) {
  // Défenseur limite les cibles d'attaque, pas les dégâts de ses capacités.
  if (estDefenseur(attaquant)) return false;
  // L'appelant fournit la colonne / voie qui fait face à l'attaquant.
  // Attaque ciblée traverse les écrans pour viser une créature, jamais pour
  // contourner sa présence et tirer sur le sorcier (même avec Envol).
  if (attaquant?.coupRapide) return !creaturesAdverses.some(e => duelCardById(e.carteId)?.kind !== 'site');
  if (attaquant?.envol && creaturesAdverses.some(possedeClairvoyance)) return false;
  if (Array.isArray(ciblesAtteignables) && ciblesAtteignables.length === 0) return true;
  return creaturesAdverses.length === 0
    || (creaturesAdverses.length === 1 && Boolean(creaturesAdverses[0]?.infiltration) && !peutViserEnCombat(attaquant, creaturesAdverses[0]))
    || Boolean(attaquant?.envol && !creaturesAdverses.some((e) => defenseurImposePriorite(e, creaturesAdverses, contexte)));
}
