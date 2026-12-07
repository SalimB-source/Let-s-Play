/** « Attaquer avec tous » enchaîne des combats individuels, sans contourner
 * les cibles légales ni les priorités Défenseur. Le plan est recalculé avant
 * chaque déclaration : une cible morte ne bloque pas le reste de la vague. */
import { rpgPeutAttaquer } from './rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from './rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from './rpgMobaAttaqueIndividuelle.js';
import { mobaVoiesCombat } from './rpgMoba.js';

/** Créatures prêtes dont la seule action légale est la frappe directe, dans
 * l'ordre du champ. Vide hors duel classique/PvP (le MOBA a ses voies). */
export function rpgVagueDirecteClassique(duel, cote) {
  if (!duel || duel.moba || !duel[cote]?.creatures) return [];
  return duel[cote].creatures.filter((entite) => {
    if (!rpgPeutAttaquer(entite)) return false;
    const choix = rpgCiblesIndividuellesClassique(duel, cote, entite.id);
    return choix.directe && !choix.cibles.length;
  });
}

/** Une attaque automatique par créature prête : frappe directe si légale,
 * sinon première cible légale dans l’ordre du champ (Défenseur prioritaire
 * compris). Les créatures sans aucune attaque légale sont laissées au repos. */
export function rpgPlanAttaqueTousClassique(duel, cote) {
  if (!duel || duel.moba || !duel[cote]?.creatures) return [];
  return duel[cote].creatures.flatMap((entite) => {
    if (!rpgPeutAttaquer(entite)) return [];
    const choix = rpgCiblesIndividuellesClassique(duel, cote, entite.id);
    if (choix.directe) return [{ id: entite.id, cibleId: null }];
    return choix.cibles.length ? [{ id: entite.id, cibleId: choix.cibles[0] }] : [];
  });
}

export function rpgAttaqueTousDisponible(duel, cote) {
  return rpgPlanAttaqueTousClassique(duel, cote).length > 0;
}

/** Même règle en Conquête, voie par voie : chaque créature prête dont aucune
 * voie ne porte de cible atteignable peut frapper le sorcier directement. La
 * voie retenue est la première qui ouvre la frappe directe. */
export function rpgVagueDirecteMoba(duel, side) {
  if (!duel?.moba || !duel[side]?.creatures) return [];
  return duel[side].creatures.flatMap((entite) => {
    if (!rpgPeutAttaquer(entite)) return [];
    const voie = mobaVoiesCombat(duel.moba, entite.mobaLane).find((voieAttaque) => {
      const choix = rpgMobaCiblesIndividuelles(duel, side, entite.id, voieAttaque);
      return choix.directe && !choix.cibles.length;
    });
    return voie ? [{ id: entite.id, voie }] : [];
  });
}

/** Même choix en Conquête, dans une voie active de l’attaquant. La priorité
 * Défenseur est lue dans chaque voie, sans inventer de frappe hors voie. */
export function rpgPlanAttaqueTousMoba(duel, cote) {
  if (!duel?.moba || !duel[cote]?.creatures) return [];
  return duel[cote].creatures.flatMap((entite) => {
    if (!rpgPeutAttaquer(entite)) return [];
    const options = mobaVoiesCombat(duel.moba, entite.mobaLane).map((voie) => ({
      voie, choix: rpgMobaCiblesIndividuelles(duel, cote, entite.id, voie),
    }));
    const directe = options.find(({ choix }) => choix.directe);
    if (directe) return [{ id: entite.id, cibleId: null, voie: directe.voie }];
    const cible = options.find(({ choix }) => choix.cibles.length);
    return cible ? [{ id: entite.id, cibleId: cible.choix.cibles[0], voie: cible.voie }] : [];
  });
}

export function rpgAttaqueTousMobaDisponible(duel, cote) {
  return rpgPlanAttaqueTousMoba(duel, cote).length > 0;
}

/** Revalider les attaquants encore en file, dans leur ordre initial. On saute
 * ceux devenus incapables d’attaquer, sans annuler les suivants ni ajouter
 * une créature arrivée après le lancement de la vague. */
export function rpgProchaineAttaqueTous(duel, cote, ids = []) {
  const plan = duel?.moba ? rpgPlanAttaqueTousMoba(duel, cote) : rpgPlanAttaqueTousClassique(duel, cote);
  for (const id of ids) {
    const attaque = plan.find((candidate) => candidate.id === id);
    if (attaque) return attaque;
  }
  return null;
}
