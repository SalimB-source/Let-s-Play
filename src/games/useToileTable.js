import { useLayoutEffect, useRef } from 'react';
import { densiteFluide, mesurerPendantEffet } from './rpgFluidite.js';

/** De combien chaque carte a bougé depuis le relevé : une morte n'a plus
 * d'élément, l'effet garde alors son ancienne place. */
function mesurerDecalages(toile, cartes, elements) {
  // Rien à suivre : ne pas forcer une mise en page à chaque image.
  if (!cartes.length) return cartes;
  const cadre = toile.getBoundingClientRect(), echelle = cadre.width / toile.offsetWidth || 1;
  return cartes.map(({ entityId, left, top, width, height }) => {
    if (!entityId) return { x: 0, y: 0 };
    // L'élément est cherché une fois, puis seulement s'il a quitté la table.
    if (!elements.get(entityId)?.isConnected) elements.set(entityId, toile.parentElement?.querySelector(`.rpg-card[data-entity-id="${entityId}"]`));
    const r = elements.get(entityId)?.getBoundingClientRect();
    if (!r?.width) return { x: 0, y: 0 };
    return { x: (r.left + r.width / 2 - cadre.left) / echelle - left - width / 2,
      y: (r.top + r.height / 2 - cadre.top) / echelle - top - height / 2 };
  });
}

/**
 * Peint un effet sur un calque qui couvre toute la table, sans capter aucun
 * geste. L'animation CSS du calque sert d'horloge au dessin : il suit donc une
 * pause de la page et la vitesse choisie.
 *  - `ouvrir(effet, marge, vue)` rend `{ etat, suivies }` ;
 *  - `dessiner(ctx, etat, ms, decalages)` peint une image ;
 *  - `pixels` borne la définition, pour rester fluide sur un écran 4K ;
 *  - `cadrer(effet, marge, table)`, facultatif, borne la toile à la région
 *    `{ x, y, w, h }` où l'effet se joue : `ouvrir` la reçoit dans `vue` ;
 *  - `penombre(etat, ms)`, facultatif, rend l'opacité du calque placé juste
 *    avant la toile : il assombrit toute la table sans repeindre un pixel.
 */
export default function useToileTable(effet, { duree, pixels, cadrer, penombre, ouvrir, dessiner }) {
  const toileRef = useRef(null);
  useLayoutEffect(() => {
    const toile = toileRef.current;
    const ctx = window.CanvasRenderingContext2D ? toile?.getContext('2d') : null;
    if (!ctx) return undefined;
    // En Conquête, le terrain n'occupe que le centre de l'écran : l'effet
    // déborde sur tout le plateau pour ne pas s'arrêter net à ses bords.
    const plateau = toile.closest('.moba')?.getBoundingClientRect(), terrain = toile.getBoundingClientRect();
    const marge = plateau ? { x: Math.max(0, terrain.left - plateau.left), y: Math.max(0, terrain.top - plateau.top) } : { x: 0, y: 0 };
    const voile = penombre ? toile.previousElementSibling : null;
    if (plateau) for (const calque of [toile, voile]) if (calque) Object.assign(calque.style, { left: `${-marge.x}px`, top: `${-marge.y}px`, width: `${plateau.width}px`, height: `${plateau.height}px` });
    const w = toile.offsetWidth, h = toile.offsetHeight;
    if (!w || !h) return undefined;
    const densite = densiteFluide(Math.min(2, window.devicePixelRatio || 1, Math.sqrt(pixels / (w * h))));
    mesurerPendantEffet();
    const cadre = cadrer?.(effet, marge, { w, h }) ?? { x: 0, y: 0, w, h };
    if (cadrer) Object.assign(toile.style, { left: `${cadre.x - marge.x}px`, top: `${cadre.y - marge.y}px`, width: `${cadre.w}px`, height: `${cadre.h}px` });
    toile.width = Math.round(cadre.w * densite); toile.height = Math.round(cadre.h * densite);
    const { etat, suivies } = ouvrir(effet, marge, { ...cadre, densite });
    const horloge = toile.getAnimations?.()[0];
    const depart = performance.now(), elements = new Map();
    let trame = 0;
    const avancer = () => {
      const ms = horloge ? Number(horloge.currentTime) / Number(horloge.effect.getComputedTiming().duration) * duree : performance.now() - depart;
      if (voile) voile.style.opacity = penombre(etat, ms);
      dessiner(ctx, etat, ms, mesurerDecalages(toile, suivies, elements));
      if (ms < duree) trame = window.requestAnimationFrame(avancer);
    };
    avancer();
    return () => window.cancelAnimationFrame(trame);
    // Les réglages sont des constantes de module.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effet]);
  return toileRef;
}
