import { useLayoutEffect, useRef } from 'react';
import { densiteFluide } from './rpgFluidite.js';
import { adoucirBords } from './rpgSortZoneCanvas.js';
import { DUREE_EVOLUTION_MS, MARGES_EVOLUTION, dessinerEvolution, preparerEvolution } from './rpgEvolutionCanvas.js';

/**
 * Une couche (`arriere` ou `avant`) de la montée de niveau, dessinée sur un
 * canevas qui déborde de la carte. L'horloge est l'animation CSS
 * `rpg-evolution-horloge` du calque `.rpg-card__evolution-fx` : le dessin suit
 * donc la vitesse des animations et la pause du plateau.
 */
function progression(calque, debut) {
  const anim = calque?.getAnimations?.().find((a) => a.animationName === 'rpg-evolution-horloge');
  const duree = Number(anim?.effect?.getComputedTiming?.().duration) || 0;
  const t = Number(anim?.currentTime);
  if (anim && duree && Number.isFinite(t)) return Math.max(0, Math.min(1, t / duree));
  return Math.min(1, (performance.now() - debut) / DUREE_EVOLUTION_MS);
}

export default function RpgEvolutionToile({ couche, niveau, cle }) {
  const toileRef = useRef(null);
  useLayoutEffect(() => {
    const toile = toileRef.current;
    const calque = toile?.parentElement;
    if (!toile || !calque || typeof requestAnimationFrame === 'undefined') return undefined;
    const w = Math.max(1, calque.offsetWidth), h = Math.max(1, calque.offsetHeight);
    const m = MARGES_EVOLUTION;
    // Un peu plus de définition pour les étincelles fines.
    const dpr = densiteFluide(Math.min(2.5, (window.devicePixelRatio || 1) * 1.6));
    toile.width = Math.round(w * (1 + m.gauche + m.droite) * dpr);
    toile.height = Math.round(h * (1 + m.haut + m.bas) * dpr);
    const ctx = toile.getContext?.('2d');
    if (!ctx) return undefined;
    const etat = preparerEvolution(cle, { w, h }, niveau);
    const debut = performance.now();
    let dernier = -1, image = 0;
    const dessiner = () => {
      const u = progression(calque, debut);
      if (u !== dernier) {
        dernier = u;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, toile.width, toile.height);
        ctx.setTransform(dpr, 0, 0, dpr, w * m.gauche * dpr, h * m.haut * dpr);
        dessinerEvolution(ctx, etat, u, couche);
        adoucirBords(ctx, toile.width, toile.height, .12);
      }
      image = requestAnimationFrame(dessiner);
    };
    dessiner();
    return () => cancelAnimationFrame(image);
  }, [couche, niveau, cle]);
  const m = MARGES_EVOLUTION;
  return <canvas ref={toileRef} className={`rpg-card__evolution-toile rpg-card__evolution-toile--${couche}`} aria-hidden="true"
    style={{
      left: `${-m.gauche * 100}%`, top: `${-m.haut * 100}%`,
      width: `${(1 + m.gauche + m.droite) * 100}%`, height: `${(1 + m.haut + m.bas) * 100}%`,
    }} />;
}
