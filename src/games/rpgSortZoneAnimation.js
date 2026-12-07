import { casesDeZone } from './rpgZones.js';
import { cardById } from './rpgCards.js';

export const SORT_ZONE_ANIMATION_DUREE = 1100;

/** Une vague par portion de zone, cases vides comprises, jamais par victime.
 * Les mesures précèdent les morts et le retournement PvP est déjà appliqué. */
export function animationsSortsZone(animations = [], positions = [], reduit = false) {
  if (reduit) return [];
  return animations.filter(a => a.type === 'sort-zone').flatMap(a => {
    const cases = casesDeZone(a.zone);
    const element = a.carteId === 'tempete-de-foudre-et-de-givre' ? 'foudre' : cardById(a.carteId)?.element ?? 'sable';
    return ['joueur', 'sorcier'].flatMap(camp => {
      const rects = positions.filter(p => p.camp === camp && cases.some(c => c.camp === camp && c.index === p.index));
      if (!rects.length) return [];
      const x = Math.min(...rects.map(p => p.left)), y = Math.min(...rects.map(p => p.top));
      return [{ id: `${a.id}-${camp}`, element, camp, forme: a.zone.forme,
        x, y, width: Math.max(...rects.map(p => p.left + p.width)) - x,
        height: Math.max(...rects.map(p => p.top + p.height)) - y }];
    });
  });
}
