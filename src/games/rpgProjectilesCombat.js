import { rpgTransmettreDetailsVisuels } from './rpgEffetsCreatureVisuels.js';
/** Les signatures ciblées finissent avant ce nettoyage, vitesse de jeu incluse. */
export const DUREE_PROJECTILES_COMBAT = 3400;

/** Un trait de feu (Harakiri, capacité de Braise) s'éteint en 1,2 s : le
 * retirer aussitôt libère ses calques et rend la main au décor animé. */
export const DUREE_TRAIT_FEU = 1250;
export const estTraitFeu = (tir) => (tir.effetVisuel ?? tir.variante) === 'feu';

/** Une Salve descend du ciel vers chaque case, quel que soit le camp.
 * Les autres projectiles gardent leur trajectoire depuis le lanceur. */
export function trajectoireProjectile(variante, source, cible, facteur = 1) {
  const depart = variante === 'fleches-glace' ? { x: cible.x - 24, y: cible.y - 140 } : source;
  const dx = (cible.x - depart.x) * facteur;
  const dy = (cible.y - depart.y) * facteur;
  return { x: depart.x, y: depart.y, dx, dy, angle: Math.atan2(dy, dx) * 180 / Math.PI };
}

/** Géométrie figée avant résolution : les cibles mortes restent joignables. */
export function projectilesCombat(animations, instantane, positionsSources = []) {
  return animations.filter((a) => a.type === 'projectile-combat').flatMap((a) => {
    const source = a.source?.type === 'sorcier'
      ? instantane.avatarRects?.[a.source.cote]
      : instantane.find((e) => e.entityId === a.source?.entiteId)
        ?? positionsSources.find((e) => e.entityId === a.source?.entiteId);
    const cible = a.cible?.type === 'sorcier'
      ? instantane.vieRects?.[a.cible.cote] ?? instantane.avatarRects?.[a.cible.cote]
      : instantane.find((e) => e.entityId === a.cible?.entiteId)
        ?? positionsSources.find((e) => e.entityId === a.cible?.entiteId);
    if (!source || !cible) return [];
    return [{ id: a.id, variante: a.variante, ...rpgTransmettreDetailsVisuels(a), ...(a.variation ? { variation: a.variation } : {}),
      ...trajectoireProjectile(a.variante,
        { x: source.left + source.width / 2, y: source.top + source.height / 2 },
        { x: cible.left + cible.width / 2, y: cible.top + cible.height / 2 }) }];
  });
}
