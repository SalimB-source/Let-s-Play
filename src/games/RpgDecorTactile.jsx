import { useEffect, useRef } from 'react';
import { vignettePlateau } from './rpgPlateaux.js';
import { densiteFluide } from './rpgFluidite.js';
import { nouvelleToile } from './rpgSortZoneCanvas.js';
import { dessinerTouche, dureeTouche, matiereTouchee, pointPeinture, preparerTouche } from './rpgDecorTactile.js';
import './rpg-decor-tactile.css';

/** Tout ce qui a déjà un geste à soi : le décor ne répond qu'entre eux. */
const OCCUPE = 'button, a, input, select, textarea, summary, label, nav, [role="button"], [role="dialog"], .rpg-card, .rpg-hand__card, .rpg-wizard-plate';
const PAS = 13, TOUCHES_MAX = 44, PIXELS = 1.8e6;

/** Une petite copie lisible de la peinture : sa vignette, déjà légère. */
function lirePeinture(plateau) {
  const peinture = { plateau, image: null };
  const img = new Image();
  img.onload = () => {
    try {
      const w = 168, h = 112, ctx = nouvelleToile(w, h).getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, w, h);
      peinture.image = { data: ctx.getImageData(0, 0, w, h).data, width: w, height: h };
    } catch { /* image illisible : la table reste une simple peinture */ }
  };
  img.src = vignettePlateau(plateau, import.meta.env.BASE_URL) ?? '';
  return peinture;
}

function couleurs({ data, width, height }, point) {
  const px = Math.round(point.x * (width - 1)), py = Math.round(point.y * (height - 1));
  const lire = (dx, dy) => {
    const i = (Math.min(height - 1, Math.max(0, py + dy)) * width + Math.min(width - 1, Math.max(0, px + dx))) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const pres = [], loin = [];
  for (let dy = -3; dy <= 3; dy += 1) for (let dx = -3; dx <= 3; dx += 1) (Math.abs(dx) < 2 && Math.abs(dy) < 2 ? pres : loin).push(lire(dx, dy));
  return { couleur: [0, 1, 2].map((c) => pres.reduce((n, p) => n + p[c], 0) / pres.length), voisines: [...pres, ...loin] };
}

/**
 * Le calque qui répond au toucher du décor, sous les cartes. Il ne capte aucun
 * geste : il écoute la table et ignore ce qui a déjà une action. `adverse` est
 * le plateau de la moitié haute quand la table est découpée.
 */
export default function RpgDecorTactile({ surfaceRef, plateau, adverse = null, actif = true }) {
  const toileRef = useRef(null);
  useEffect(() => {
    const surface = surfaceRef.current, toile = toileRef.current;
    const ctx = actif && window.CanvasRenderingContext2D ? toile?.getContext('2d') : null;
    if (!surface || !ctx) return undefined;
    const bas = lirePeinture(plateau), haut = adverse ? lirePeinture(adverse) : bas;
    let touches = [], trame = 0, sequence = 0, dernier = null, densite = 1;

    const peindre = () => {
      const maintenant = performance.now();
      touches = touches.filter((t) => maintenant - t.debut < dureeTouche(t));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, toile.width, toile.height);
      ctx.setTransform(densite, 0, 0, densite, 0, 0);
      for (const t of touches) dessinerTouche(ctx, t, maintenant - t.debut);
      trame = touches.length ? window.requestAnimationFrame(peindre) : 0;
    };
    const toucher = (event, trainee) => {
      const cadre = surface.getBoundingClientRect(), echelle = cadre.width / surface.offsetWidth || 1;
      const table = { width: toile.offsetWidth, height: toile.offsetHeight };
      const point = { x: (event.clientX - cadre.left) / echelle, y: (event.clientY - cadre.top) / echelle };
      const lisere = adverse ? surface.querySelector('.rpg-plateau-lisere')?.getBoundingClientRect() : null;
      const frontiere = lisere ? (lisere.top + lisere.height / 2 - cadre.top) / echelle : -Infinity;
      const depart = trainee && dernier ? dernier : null;
      const chemin = depart ? Math.hypot(point.x - depart.x, point.y - depart.y) : 0;
      if (depart && chemin < PAS) return;
      dernier = point;
      // Un doigt rapide saute des points : le sillon, lui, reste continu.
      const pas = Math.min(TOUCHES_MAX, Math.max(1, Math.floor(chemin / PAS)));
      for (let i = 1; i <= pas; i += 1) {
        const k = depart ? i / pas : 1, de = depart ?? point;
        poser({ x: de.x + (point.x - de.x) * k, y: de.y + (point.y - de.y) * k }, table, frontiere, trainee);
      }
      touches = touches.slice(-TOUCHES_MAX);
      if (touches.length && !trame) trame = window.requestAnimationFrame(peindre);
    };
    const poser = (point, table, frontiere, trainee) => {
      const peinture = point.y < frontiere ? haut : bas;
      if (!peinture.image || !table.width) return;
      const { couleur, voisines } = couleurs(peinture.image, pointPeinture(point, table, peinture.image));
      const l = Math.round(table.width * densite), h = Math.round(table.height * densite);
      if (!touches.length || toile.width !== l || toile.height !== h) {
        densite = densiteFluide(Math.min(2, window.devicePixelRatio || 1, Math.sqrt(PIXELS / (table.width * table.height))));
        toile.width = Math.round(table.width * densite); toile.height = Math.round(table.height * densite);
      }
      sequence += 1;
      touches.push({ ...preparerTouche({ id: sequence, ...point, couleur, matiere: matiereTouchee(peinture.plateau, couleur, voisines),
        taille: Math.min(1.8, Math.max(1, table.height / 480)), trainee }), debut: performance.now() });
    };
    const appuyer = (event) => {
      if (event.isPrimary === false || event.button > 0 || event.target.closest?.(OCCUPE)) return;
      dernier = null;
      toucher(event, false);
      surface.addEventListener('pointermove', glisser, { passive: true });
    };
    const glisser = (event) => { if (event.isPrimary !== false && !event.target.closest?.(OCCUPE)) toucher(event, true); };
    const lever = () => surface.removeEventListener('pointermove', glisser);
    surface.addEventListener('pointerdown', appuyer, { passive: true });
    window.addEventListener('pointerup', lever);
    window.addEventListener('pointercancel', lever);
    return () => {
      window.cancelAnimationFrame(trame);
      lever();
      surface.removeEventListener('pointerdown', appuyer);
      window.removeEventListener('pointerup', lever);
      window.removeEventListener('pointercancel', lever);
      ctx.clearRect(0, 0, toile.width, toile.height);
    };
  }, [surfaceRef, plateau, adverse, actif]);
  return <canvas ref={toileRef} className="rpg-decor-tactile" aria-hidden="true" />;
}
