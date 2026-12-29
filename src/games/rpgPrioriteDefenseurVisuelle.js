import { peutViserEnCombat } from './rpgClairvoyance.js';
import { choixAttaque } from './rpgDefenseur.js';
import { rpgCiblesIndividuellesClassique } from './rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from './rpgMobaAttaqueIndividuelle.js';

/** Explique le choix d'attaque sans réimplémenter la portée. La copie
 * infiltrée retire seulement le filtre des Défenseurs ; elle n'est jamais
 * envoyée au moteur ni appliquée au duel. */
export function prioriteDefenseurVisuelle(duel, cote, attaquantId) {
  const attaquant = duel?.[cote]?.creatures?.find((e) => e.id === attaquantId);
  if (!attaquant || attaquant.infiltration || attaquant.repriseInfiltrationAnnoncee) return null;
  const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
  const ennemis = duel[adverse]?.creatures ?? [];
  const sansPriorite = { ...duel, [cote]: { ...duel[cote], creatures: duel[cote].creatures.map((e) => e.id === attaquantId ? { ...e, infiltration: true } : e) } };
  const cibleur = duel.moba ? rpgMobaCiblesIndividuelles : rpgCiblesIndividuellesClassique;
  const ouvertes = new Set(cibleur(sansPriorite, cote, attaquantId).cibles);
  return priorite(attaquant, ennemis.filter((e) => ouvertes.has(e.id) && peutViserEnCombat(attaquant, e)));
}

function priorite(attaquant, accessibles) {
  const { cibles, prioritaires, survoles, directe } = choixAttaque(attaquant, accessibles);
  if (!prioritaires.length && !survoles.length) return null;
  return {
    prioritaires: new Set(prioritaires.map((e) => e.id)),
    protegees: new Set(accessibles.filter((e) => !cibles.includes(e)).map((e) => e.id)),
    directe,
  };
}

/** Ancien combat collectif : seule l'Attaque ciblée choisit une créature. */
export function prioriteDefenseurCollective(attaquant, possibles = []) {
  if (!attaquant?.coupRapide || attaquant.infiltration) return null;
  return priorite(attaquant, possibles);
}

export function textePrioriteDefenseur(priorite) {
  if (!priorite) return null;
  return priorite.directe
    ? '🛡 Envol : attaquez le sorcier, une créature À distance ou un Défenseur.'
    : '🛡 Attaque : choisissez un Défenseur.';
}
