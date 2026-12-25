import { useEffect } from 'react';

/** Les décors SVG animés du plateau : leurs filtres sont recalculés à chaque
 * image, sur le même budget que l'effet joué par-dessus. */
const DECORS = '.rpg-decor-anime, .rpg-riviere-nil';

/** Fige le décor le temps d'un effet de zone. Les animations reprennent là où
 * elles se sont arrêtées : rien ne saute à la reprise. */
export default function useDecorFige(tableRef, fige) {
  useEffect(() => {
    if (!fige) return undefined;
    const decors = [...(tableRef.current?.querySelectorAll(DECORS) ?? [])];
    const svgs = decors.flatMap((decor) => [...decor.querySelectorAll('svg')]);
    for (const decor of decors) decor.dataset.fige = '';
    for (const svg of svgs) svg.pauseAnimations?.();
    return () => {
      for (const decor of decors) delete decor.dataset.fige;
      for (const svg of svgs) svg.unpauseAnimations?.();
    };
  }, [tableRef, fige]);
}
