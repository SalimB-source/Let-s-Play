import { useLayoutEffect, useRef } from 'react';
import { DUREE_TONNERRE, dessinerTonnerre, preparerTonnerre } from './rpgTonnerre.js';
import './rpg-tonnerre.css';

/** De combien chaque carte a bougé depuis le relevé : une morte n'a plus
 * d'élément, la foudre garde alors son ancienne place. */
function mesurerDecalages(toile, cartes, elements) {
  const cadre = toile.getBoundingClientRect(), echelle = cadre.width / toile.offsetWidth || 1;
  return cartes.map(({ entityId, left, top, width, height }) => {
    // L'élément est cherché une fois, puis seulement s'il a quitté la table.
    if (!elements.get(entityId)?.isConnected) elements.set(entityId, toile.parentElement?.querySelector(`.rpg-card[data-entity-id="${entityId}"]`));
    const r = elements.get(entityId)?.getBoundingClientRect();
    if (!r?.width) return { x: 0, y: 0 };
    return { x: (r.left + r.width / 2 - cadre.left) / echelle - left - width / 2,
      y: (r.top + r.height / 2 - cadre.top) / echelle - top - height / 2 };
  });
}

/** Le calque du tonnerre couvre toute la table, sans capter aucun geste. Son
 * animation CSS sert d'horloge au dessin : il suit donc une pause de la page. */
export default function RpgTonnerre({ effet }) {
  const toileRef = useRef(null);
  useLayoutEffect(() => {
    const toile = toileRef.current;
    const ctx = window.CanvasRenderingContext2D ? toile?.getContext('2d') : null;
    if (!ctx) return undefined;
    // En Conquête, le terrain n'occupe que le centre de l'écran : l'orage
    // déborde sur tout le plateau pour ne pas s'arrêter net à ses bords.
    const plateau = toile.closest('.moba')?.getBoundingClientRect(), terrain = toile.getBoundingClientRect();
    const marge = plateau ? { x: Math.max(0, terrain.left - plateau.left), y: Math.max(0, terrain.top - plateau.top) } : { x: 0, y: 0 };
    if (plateau) Object.assign(toile.style, { left: `${-marge.x}px`, top: `${-marge.y}px`, width: `${plateau.width}px`, height: `${plateau.height}px` });
    const w = toile.offsetWidth, h = toile.offsetHeight;
    if (!w || !h) return undefined;
    const decaler = (r) => ({ ...r, left: r.left + marge.x, top: r.top + marge.y });
    const scene = { ...effet, frappes: effet.frappes.map(decaler), cibles: effet.cibles.map(decaler), cartes: effet.cartes.map(decaler) };
    // Au plus trois millions de pixels : fluide aussi sur un écran 4K.
    const densite = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3e6 / (w * h)));
    toile.width = Math.round(w * densite); toile.height = Math.round(h * densite);
    const etat = preparerTonnerre(scene, { w, h, densite });
    const horloge = toile.getAnimations?.()[0];
    const depart = performance.now();
    const suivies = [...scene.frappes, ...scene.cibles], elements = new Map();
    let trame = 0;
    const avancer = () => {
      // La Conquête étire l'horloge selon la vitesse choisie : on dessine en proportion.
      const ms = horloge ? Number(horloge.currentTime) / Number(horloge.effect.getComputedTiming().duration) * DUREE_TONNERRE : performance.now() - depart;
      dessinerTonnerre(ctx, etat, ms, mesurerDecalages(toile, suivies, elements));
      if (ms < DUREE_TONNERRE) trame = window.requestAnimationFrame(avancer);
    };
    avancer();
    return () => window.cancelAnimationFrame(trame);
  }, [effet]);
  return <canvas ref={toileRef} className="rpg-tonnerre" data-rpg-tonnerre={[...effet.frappes, ...effet.cibles].map((carte) => carte.entityId).join(' ')} aria-hidden="true" />;
}
