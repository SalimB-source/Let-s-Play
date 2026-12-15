import { peutViserEnCombat } from './rpgClairvoyance.js';
import { defenseurImposePriorite } from './rpgDefenseur.js';
import { rpgCiblesIndividuellesClassique, rpgDefenseursPrioritairesClassique } from './rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from './rpgMobaAttaqueIndividuelle.js';

/** Explique le choix d'attaque sans réimplémenter la portée ou les lignes.
 * La comparaison avec une copie infiltrée retire seulement le filtre de
 * priorité ; elle n'est jamais envoyée au moteur ni appliquée au duel. */
export function prioriteDefenseurVisuelle(duel, cote, attaquantId) {
  const attaquant = duel?.[cote]?.creatures?.find((e) => e.id === attaquantId);
  if (!attaquant || attaquant.infiltration) return null;
  const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
  const ennemis = duel[adverse]?.creatures ?? [];
  const sansPriorite = { ...duel, [cote]: { ...duel[cote], creatures: duel[cote].creatures.map((e) => e.id === attaquantId ? { ...e, infiltration: true } : e) } };
  const cibleur = duel.moba ? rpgMobaCiblesIndividuelles : rpgCiblesIndividuellesClassique;
  const choix = cibleur(duel, cote, attaquantId);
  const sans = cibleur(sansPriorite, cote, attaquantId);
  const autorisees = new Set(choix.cibles);
  let prioritaires;
  if (duel.moba) {
    // Le moteur a déjà appliqué la priorité globale, la portée et l’exception
    // Infiltration ; l’interface ne refait que qualifier les choix légaux.
    prioritaires = choix.cibles.filter((id) => {
      const cible = ennemis.find((e) => e.id === id);
      return cible && defenseurImposePriorite(cible, ennemis, { duel, cote: adverse });
    });
  } else {
    prioritaires = rpgDefenseursPrioritairesClassique(duel, cote, attaquantId).map((e) => e.id);
  }
  if (!prioritaires.length) return null;
  const prioritairesSet = new Set(prioritaires);
  return {
    prioritaires: prioritairesSet,
    protegees: new Set(sans.cibles.filter((id) => !autorisees.has(id) && peutViserEnCombat(attaquant, ennemis.find(e => e.id === id)))),
    directe: Boolean(choix.directe),
    uniquementDefenseurs: choix.cibles.every((id) => prioritairesSet.has(id)),
  };
}

/** Ancien combat collectif : seule l'Attaque ciblée choisit une créature. */
export function prioriteDefenseurCollective(attaquant, possibles = []) {
  if (!attaquant?.coupRapide || attaquant.infiltration) return null;
  const gardes = possibles.filter((e) => defenseurImposePriorite(e, possibles));
  if (!gardes.length) return null;
  return {
    prioritaires: new Set(gardes.map((e) => e.id)),
    protegees: new Set(possibles.filter((e) => !gardes.includes(e)).map((e) => e.id)),
    directe: false, uniquementDefenseurs: true,
  };
}

export function textePrioriteDefenseur(priorite) {
  if (!priorite) return null;
  if (!priorite.uniquementDefenseurs) return priorite.directe
    ? '🛡 Défenseur prioritaire sur le plateau ; autres Défenseurs, autres cibles et attaque directe possibles.'
    : '🛡 Défenseur prioritaire sur le plateau ; les autres cibles restent possibles avec Infiltration.';
  if (priorite.directe) return '🛡 Pour viser une créature, choisissez un Défenseur. L’attaque directe reste possible.';
  return '🛡 Attaque : choisissez un Défenseur.';
}
