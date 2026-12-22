import { largeurEntite } from './rpgEmpreinteBase.js';
import { duelCardById } from './rpgCards.js';
import { positionDe } from './rpgChamp.js';
import { estDefenseur } from './rpgDefenseur.js';
import { rpgDefenseursPrioritairesClassique } from './rpgCombatIndividuelClassique.js';
import { prioriteDefenseurVisuelle } from './rpgPrioriteDefenseurVisuelle.js';
import { lignesActives } from './rpgLignes.js';

/** Position approximative à l'écran, uniquement pour orienter le signal. */
function positionVisuelle(duel, cote, entite) {
  if (duel.moba) {
    const voie = { left: 0, center: 2, right: 4 }[entite.mobaLane] ?? 2;
    const emplacement = duel.moba.lanes?.find((lane) => lane.id === entite.mobaLane)?.slots?.[cote]?.indexOf(entite.id) ?? -1;
    return { x: voie + (emplacement > 0 ? 0.35 : 0), y: cote === 'joueur' ? 2 : 0 };
  }
  const index = Number.isInteger(entite.emplacement) && entite.emplacement >= 0
    ? entite.emplacement : duel[cote].creatures.findIndex((e) => e.id === entite.id);
  if (lignesActives(duel)) {
    const position = positionDe({ ...entite, emplacement: index }, cote);
    if (position) return { x: position.colonne + (largeurEntite(entite) - 1) / 2, y: position.rangee };
  }
  return { x: index, y: (entite.campPose ?? cote) === 'joueur' ? 2 : 0 };
}

/** Défenseurs prioritaires annoncés sur chaque créature, sans modifier les règles ni le duel. Les moteurs
 * restent la source de vérité pour les Défenseurs réellement prioritaires :
 * portée, Infiltration, protection, Envol et voies conquises comprises. */
export function attractionsDefenseur(duel) {
  const attractions = new Map();
  if (!duel?.joueur?.creatures || !duel?.sorcier?.creatures) return attractions;
  for (const cote of ['joueur', 'sorcier']) {
    const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
    const ennemis = duel[adverse].creatures;
    if (!ennemis.some(estDefenseur)) continue;
    for (const entite of duel[cote].creatures) {
      const carte = duelCardById(entite?.carteId);
      // L'annonce indique la priorité réelle pour chaque type d'attaque,
      // y compris les tirs, sans changer les règles du moteur.
      if (!entite || entite.infiltration || !carte || carte.kind === 'site') continue;
      const prioritaires = duel.moba
        ? [...(prioriteDefenseurVisuelle(duel, cote, entite.id)?.prioritaires ?? [])].map((id) => ennemis.find((ennemi) => ennemi.id === id)).filter(Boolean)
        : rpgDefenseursPrioritairesClassique(duel, cote, entite.id);
      if (!prioritaires.length) continue;
      const source = positionVisuelle(duel, cote, entite);
      const cibles = prioritaires.map((defenseur) => {
        const cible = positionVisuelle(duel, adverse, defenseur);
        return { defenseur, dx: cible.x - source.x, dy: cible.y - source.y };
      }).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy) || String(a.defenseur.id).localeCompare(String(b.defenseur.id)));
      const { defenseur, dx, dy } = cibles[0];
      attractions.set(`${cote}:${entite.id}`, {
        defenseurId: defenseur.id,
        defenseurs: cibles.map(({ defenseur: cible }) => ({
          id: cible.id,
          nom: cible.name ?? duelCardById(cible.carteId)?.name ?? 'le Défenseur',
        })),
        nom: defenseur.name ?? duelCardById(defenseur.carteId)?.name ?? 'le Défenseur',
        angle: Math.round(Math.atan2(dy || (dx ? 0 : cote === 'joueur' ? -1 : 1), dx) * 180 / Math.PI),
      });
    }
  }
  return attractions;
}
