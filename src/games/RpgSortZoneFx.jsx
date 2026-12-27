import { useLayoutEffect, useRef } from 'react';
import './rpg-sort-zone-fx.css';
import { densiteFluide, mesurerPendantEffet } from './rpgFluidite.js';
import { MARGES, PIXELS_ZONE, adoucirBords, dessinerZone, preparerZone } from './rpgSortZoneCanvas.js';
import { PIXELS_FEU, dessinerFeu, margesFeu, preparerFeu } from './rpgZoneFeu.js';

/**
 * Le passage d'un sort de zone sur les cases qu'il couvre : un calque par
 * portion de zone, purement décoratif (aucun geste intercepté).
 *
 * Glace, sable, ténèbres et eau sont dessinés particule par particule sur un
 * canevas qui déborde de la zone (`rpgSortZoneCanvas.js`) : pics de glace qui
 * jaillissent puis volent en éclats, rafale de sable, fumée d'ombre et vrilles,
 * déferlante. Le feu a son propre dessin (`rpgZoneFeu.js`) : une déflagration,
 * puis un incendie qui gagne toute la zone. Aucun cadre ni masque
 * rectangulaire : seuls des contours fondus dessinent l'effet.
 *
 * L'horloge du dessin est l'animation CSS `rpg-zone-vie-horloge` du calque : elle
 * suit donc `--rpg-anim-scale` (vitesse ×0,5 / ×2) et se met en pause avec
 * le reste de la table.
 *
 * La foudre garde son éclair en CSS. Les douze particules communes
 * (`__particule`) restent présentes pour les lecteurs du DOM (tests) mais ne
 * s'affichent qu'en mode CSS.
 */
const ELEMENTS_CANEVAS = new Set(['braise', 'neige', 'sable', 'tenebres', 'eau']);

function progression(conteneur) {
  const anim = conteneur.getAnimations?.().find((a) => a.animationName?.startsWith('rpg-zone-vie'));
  if (!anim) return null;
  const duree = Number(anim.effect?.getComputedTiming?.().duration) || 0;
  const t = Number(anim.currentTime);
  if (!duree || !Number.isFinite(t)) return null;
  return Math.max(0, Math.min(1, t / duree));
}

/** La taille de la zone et le débord du canevas, communs au dessin et au style. */
function mesuresZone({ element, forme, width, height }) {
  const zone = { w: Math.max(1, Number(width) || 1), h: Math.max(1, Number(height) || 1), forme };
  return { w: zone.w, h: zone.h, zone, ...(element === 'braise' ? { marges: margesFeu(zone), pixels: PIXELS_FEU } : { marges: MARGES, pixels: PIXELS_ZONE }) };
}

function ToileZone({ effet }) {
  const toileRef = useRef(null);
  useLayoutEffect(() => {
    const toile = toileRef.current;
    // Le calque parent porte l'horloge (son ref n'est pas encore posé ici).
    const conteneur = toile?.parentElement;
    if (!toile || !conteneur) return undefined;
    const { w, h, zone, marges, pixels } = mesuresZone(effet);
    const ox = w * marges.gauche, oy = h * marges.haut;
    const largeur = w * (1 + marges.gauche + marges.droite);
    const hauteur = h * (1 + marges.haut + marges.bas);
    const dpr = densiteFluide(Math.min(2, window.devicePixelRatio || 1, Math.sqrt(pixels / (largeur * hauteur))));
    mesurerPendantEffet();
    toile.width = Math.round(largeur * dpr);
    toile.height = Math.round(hauteur * dpr);
    const ctx = toile.getContext?.('2d');
    if (!ctx) return undefined;
    const cle = effet.id ?? `${effet.x},${effet.y}`, feu = effet.element === 'braise';
    const etat = feu ? preparerFeu(cle, zone) : preparerZone(effet.element, cle, { w, h });
    const peindre = feu ? dessinerFeu : dessinerZone;
    const debut = typeof performance !== 'undefined' ? performance.now() : 0;
    let dernier = -1;
    let image = 0;
    const dessiner = () => {
      let u = progression(conteneur);
      if (u === null) {
        // Sans animation lisible (navigateur ancien) : une horloge propre.
        const maintenant = typeof performance !== 'undefined' ? performance.now() : 0;
        u = Math.min(1, (maintenant - debut) / 1300);
      }
      if (u !== dernier) {
        dernier = u;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, toile.width, toile.height);
        ctx.setTransform(dpr, 0, 0, dpr, ox * dpr, oy * dpr);
        peindre(ctx, etat, u);
        adoucirBords(ctx, toile.width, toile.height);
      }
      image = requestAnimationFrame(dessiner);
    };
    dessiner();
    return () => cancelAnimationFrame(image);
  }, [effet.element, effet.id, effet.forme, effet.x, effet.y, effet.width, effet.height]);
  const { marges } = mesuresZone(effet);

  return <canvas ref={toileRef} className="rpg-sort-zone-fx__toile"
    style={{
      left: `${-marges.gauche * 100}%`, top: `${-marges.haut * 100}%`,
      width: `${(1 + marges.gauche + marges.droite) * 100}%`, height: `${(1 + marges.haut + marges.bas) * 100}%`,
    }} />;
}

export default function RpgSortZoneFx({ effet }) {
  const canevas = ELEMENTS_CANEVAS.has(effet.element);
  return <span className={`rpg-sort-zone-fx rpg-sort-zone-fx--${effet.element}${canevas ? ' rpg-sort-zone-fx--canevas' : ''}`} aria-hidden="true"
    data-sort-zone-fx={effet.forme} data-sort-zone-camp={effet.camp} data-sort-zone-element={effet.element}
    style={{ left: effet.x, top: effet.y, width: effet.width, height: effet.height }}>
    {canevas ? <ToileZone effet={effet} /> : <>
      <i className="rpg-sort-zone-fx__sceau" />
      <i className="rpg-sort-zone-fx__vague" />
      <i className="rpg-sort-zone-fx__impact" />
    </>}
    {Array.from({ length: 12 }, (_, i) => <i key={i} className="rpg-sort-zone-fx__particule"
      style={{ '--x': `${8 + (i * 37 % 84)}%`, '--y': `${12 + (i * 23 % 72)}%`, '--angle': `${i * 30}deg`, '--delai': `${i * 13}ms`,
        '--derive': `${((i * 17) % 21) - 10}px` }} />)}
  </span>;
}
