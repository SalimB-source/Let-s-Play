/**
 * La montée de niveau d'une créature, dessinée image par image autour de la
 * carte (tout est fonction de la progression `u`, 0 → 1, lue sur l'horloge CSS
 * du calque). Volontairement simple :
 *  - 18 → 50 %  une ligne de lumière remonte la carte et efface l'ancienne
 *               forme (le masque CSS du recto suit exactement cette ligne) ;
 *  - 10 → 95 %  un halo doré respire une fois derrière la carte ;
 *  - 24 → 98 %  un peu de poussière d'or s'élève et s'éteint.
 *
 * Deux couches : `arriere` (sous la carte : halo) et `avant` (sur la carte :
 * ligne de lumière, poussière). Les bords du canevas sont fondus.
 */
import { clamp01, enveloppe, hasard, tache } from './rpgSortZoneCanvas.js';

/** Durée de l'animation, la même que dans `rpg-battle.css`. */
export const DUREE_EVOLUTION_MS = 1300;

/** Débord du canevas autour de la carte, en fraction de sa taille. */
export const MARGES_EVOLUTION = Object.freeze({ gauche: .7, droite: .7, haut: .6, bas: .5 });

/** Début et fin de la ligne de lumière, et sa position (fraction de hauteur,
 *  0 = haut de la carte) : la même loi que le `mask-position` du recto. */
export const FRONT = Object.freeze({ debut: .18, fin: .5 });
export function positionFront(u) {
  const p = clamp01((u - FRONT.debut) / (FRONT.fin - FRONT.debut));
  return 1.25 - 1.5 * p;
}

const OR = [255, 206, 102];
const OR_CLAIR = [255, 240, 196];

export function preparerEvolution(cle, carte, niveau = 2) {
  const r = hasard(`evolution|${cle}`);
  const a = (min, max) => min + (max - min) * r();
  // Le niveau 3 sème un peu plus de poussière et un halo un peu plus vif.
  const intensite = niveau >= 3 ? 1.3 : 1;
  const poussiere = Array.from({ length: Math.round(16 * intensite) }, () => {
    const t0 = a(.24, .5);
    return { t0, vie: a(.34, .48), x: a(-.02, 1.02), y: clamp01(positionFront(t0) + a(0, .25)), vy: a(.2, .5), derive: a(-.08, .08), taille: a(1, 2.2) };
  });
  return { carte, intensite, poussiere };
}

export function dessinerEvolution(ctx, etat, u, couche) {
  const { carte: { w: W, h: H }, intensite } = etat;
  const cx = W / 2, cy = H / 2, unite = Math.sqrt(W * H);
  ctx.globalCompositeOperation = 'lighter';

  if (couche === 'arriere') {
    const halo = enveloppe(u, .1, .5, .55, .95) * intensite;
    tache(ctx, OR, cx, cy, unite * 1.05, .6 * halo);
    tache(ctx, OR_CLAIR, cx, cy, unite * .8, .35 * halo);
  } else {
    // La ligne de lumière, visible seulement le long de la carte.
    const y = positionFront(u) * H;
    const force = clamp01(y / H + .1) * clamp01(1.1 - y / H);
    if (force > 0) {
      const visible = Math.min(1, force * 6);
      const bande = H * .13;
      const g = ctx.createLinearGradient(0, y - bande, 0, y + bande);
      g.addColorStop(0, 'rgba(255,214,130,0)');
      g.addColorStop(.42, 'rgba(255,232,180,.6)');
      g.addColorStop(.5, 'rgba(255,255,245,1)');
      g.addColorStop(.58, 'rgba(255,232,180,.6)');
      g.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.globalAlpha = visible;
      ctx.fillStyle = g;
      ctx.fillRect(0, y - bande, W, bande * 2);
      tache(ctx, OR, cx, y, W * .75, .35 * visible);
    }
    for (const p of etat.poussiere) {
      const k = (u - p.t0) / p.vie;
      if (k < 0 || k > 1) continue;
      tache(ctx, OR_CLAIR, (p.x + p.derive * k) * W, (p.y - p.vy * k) * H, p.taille * 2.4, Math.sin(Math.PI * k) * .85, .4);
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
