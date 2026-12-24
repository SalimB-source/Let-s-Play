/**
 * La montée de niveau d'une créature, dessinée image par image autour de la
 * carte (même principe que les effets de zone : tout est fonction de la
 * progression `u`, 0 → 1, lue sur l'horloge CSS du calque).
 *
 * Déroulé, calé sur `rpg-evolution-levee` (2 s) :
 *  - 0 → 22 %   l’énergie converge en spirale vers la carte, qui se charge sur place ;
 *  - 15 → 80 %  halo, rayons tournants et cercle de runes sous la carte ;
 *  - 42 → 58 %  un front de lumière remonte la carte et efface l'ancienne
 *               forme (le masque CSS du recto suit exactement ce front),
 *               en semant des étincelles ;
 *  - 84 → 100 % l’éclat du niveau, la carte se repose : onde de choc et gerbe d'éclats au sol.
 *
 * Deux couches : `arriere` (sous la carte : halo, rayons, runes, onde) et
 * `avant` (sur la carte : énergie, front, étincelles). Rien n'y trace de
 * rectangle et les bords du canevas sont fondus.
 */
import { clamp01, enveloppe, hasard, lisse, tache } from './rpgSortZoneCanvas.js';

/** Débord du canevas autour de la carte, en fraction de sa taille. */
export const MARGES_EVOLUTION = Object.freeze({ gauche: 1.3, droite: 1.3, haut: 1.05, bas: .75 });

/** Début et fin du front de lumière, et sa position (fraction de hauteur,
 *  0 = haut de la carte) : la même loi que le `mask-position` du recto. */
export const FRONT = Object.freeze({ debut: .42, fin: .58 });
export function positionFront(u) {
  const p = clamp01((u - FRONT.debut) / (FRONT.fin - FRONT.debut));
  return 1.25 - 1.5 * p;
}

const OR = [255, 206, 102];
const OR_CLAIR = [255, 240, 196];

export function preparerEvolution(cle, carte, niveau = 2) {
  const r = hasard(`evolution|${cle}`);
  const a = (min, max) => min + (max - min) * r();
  const intensite = niveau >= 3 ? 1.35 : 1;
  const etat = { carte, intensite, p: {} };
  etat.p.convergence = Array.from({ length: Math.round(70 * intensite) }, () => ({
    t0: a(0, .12), vie: a(.12, .2), angle: a(0, 6.28), rayon: a(1.1, 2.1), spin: a(1.2, 2.6) * (r() < .5 ? -1 : 1), taille: a(1.2, 3),
  }));
  etat.p.rayons = Array.from({ length: 14 }, (_, i) => ({ angle: (i / 14) * 6.28 + a(-.12, .12), longueur: a(1.3, 2), largeur: a(.05, .12), phase: a(0, 6.28) }));
  etat.p.runes = Array.from({ length: 18 }, () => ({ taille: a(.5, 1), forme: Math.floor(a(0, 3)) }));
  etat.p.montee = Array.from({ length: Math.round(46 * intensite) }, () => ({
    t0: a(.18, .72), vie: a(.18, .3), x: a(-.2, 1.2), y: a(.6, 1.1), vy: a(.6, 1.2), derive: a(-.08, .08), taille: a(1, 2.4), phase: a(0, 6.28),
  }));
  etat.p.etincelles = Array.from({ length: Math.round(90 * intensite) }, () => {
    const t0 = a(FRONT.debut, FRONT.fin - .01);
    return { t0, vie: a(.08, .18), x: a(-.04, 1.04), y: positionFront(t0), vx: a(-.7, .7), vy: a(-1.1, -.2), taille: a(.8, 2) };
  });
  etat.p.eclats = Array.from({ length: Math.round(48 * intensite) }, () => ({
    t0: a(.85, .9), vie: a(.12, .2), angle: a(Math.PI * 1.05, Math.PI * 1.95), vitesse: a(.6, 1.5), taille: a(1, 2.4),
  }));
  return etat;
}

export function dessinerEvolution(ctx, etat, u, couche) {
  const { carte: { w: W, h: H }, intensite } = etat;
  const cx = W / 2, cy = H / 2, unite = Math.sqrt(W * H);
  const age = (p) => (u - p.t0) / p.vie;
  ctx.globalCompositeOperation = 'lighter';

  if (couche === 'arriere') {
    // Halo derrière la carte soulevée.
    const presence = enveloppe(u, .08, .24, .74, .9);
    tache(ctx, OR, cx, cy, unite * 1.25, .5 * presence * intensite);
    tache(ctx, OR_CLAIR, cx, cy, unite * .7, .45 * presence);
    // Le front de lumière embrase aussi le halo.
    const front = enveloppe(u, FRONT.debut - .02, FRONT.debut + .04, FRONT.fin - .02, FRONT.fin + .1);
    tache(ctx, OR_CLAIR, cx, cy, unite * 1.6, .35 * front);
    // Rayons qui tournent lentement.
    for (const ray of etat.p.rayons) {
      const angle = ray.angle + u * .9;
      const l = unite * ray.longueur * (.75 + .25 * Math.sin(u * 7 + ray.phase));
      const demi = ray.largeur;
      const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(angle) * l, cy + Math.sin(angle) * l);
      g.addColorStop(0, 'rgba(255,236,180,.55)');
      g.addColorStop(.5, 'rgba(255,196,90,.18)');
      g.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.globalAlpha = Math.min(1, presence * (.6 + .6 * front));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle - demi) * l, cy + Math.sin(angle - demi) * l);
      ctx.lineTo(cx + Math.cos(angle + demi) * l, cy + Math.sin(angle + demi) * l);
      ctx.closePath(); ctx.fill();
    }
    // Cercle de runes, à plat sous la carte.
    const cercle = enveloppe(u, .1, .26, .7, .84);
    if (cercle > 0) {
      const ry = W * .22, rx = W * .78, oy = H * 1.12;
      ctx.save();
      ctx.globalAlpha = cercle * .9;
      ctx.strokeStyle = 'rgba(255,214,120,.95)';
      ctx.shadowColor = 'rgba(255,190,80,.95)'; ctx.shadowBlur = 8;
      ctx.lineWidth = 1.6;
      const ouverture = lisse(.1, .3, u) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(cx, oy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + ouverture); ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, oy, rx * .78, ry * .78, 0, Math.PI / 2, Math.PI / 2 + ouverture); ctx.stroke();
      etat.p.runes.forEach((rune, i) => {
        const angle = (i / etat.p.runes.length) * Math.PI * 2 + u * 1.6;
        if (((angle + Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) > ouverture) return;
        const x = cx + Math.cos(angle) * rx * .89, y = oy + Math.sin(angle) * ry * .89, t = 3.2 * rune.taille;
        ctx.beginPath();
        if (rune.forme === 0) { ctx.moveTo(x, y - t); ctx.lineTo(x, y + t); ctx.moveTo(x - t * .6, y - t * .3); ctx.lineTo(x + t * .6, y + t * .3); }
        else if (rune.forme === 1) { ctx.moveTo(x - t * .6, y + t); ctx.lineTo(x, y - t); ctx.lineTo(x + t * .6, y + t); }
        else { ctx.moveTo(x - t * .5, y - t); ctx.lineTo(x + t * .5, y); ctx.lineTo(x - t * .5, y + t); }
        ctx.stroke();
      });
      ctx.restore();
      ctx.globalCompositeOperation = 'lighter';
      tache(ctx, OR, cx, oy, rx * 1.1, .28 * cercle);
    }
    // Onde de choc quand la carte retombe.
    const choc = clamp01((u - .855) / .14);
    if (choc > 0 && choc < 1) {
      const rx = W * (.55 + 1.9 * Math.sqrt(choc)), ry = rx * .36, oy = H * .92;
      ctx.globalAlpha = (1 - choc) * .9;
      ctx.strokeStyle = 'rgba(255,232,170,.95)';
      ctx.lineWidth = 5 * (1 - choc) + .5;
      ctx.beginPath(); ctx.ellipse(cx, oy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      tache(ctx, OR, cx, oy, rx * .9, .4 * (1 - choc));
    }
  } else {
    // L'énergie converge en spirale vers la carte.
    for (const p of etat.p.convergence) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const rayon = p.rayon * (1 - k * k), angle = p.angle + p.spin * k;
      const x = cx + Math.cos(angle) * rayon * W, y = cy + Math.sin(angle) * rayon * H * .8;
      tache(ctx, k > .7 ? OR_CLAIR : OR, x, y, p.taille * 3, Math.sin(Math.PI * k) * .95, .35);
    }
    // Éclair blanc quand l'énergie atteint la carte.
    tache(ctx, OR_CLAIR, cx, cy, unite * .9, .5 * enveloppe(u, .16, .21, .22, .32));
    // Lueurs qui montent autour de la carte suspendue.
    for (const p of etat.p.montee) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = (p.x + p.derive * k + Math.sin(k * 6 + p.phase) * .03) * W, y = (p.y - p.vy * k) * H;
      tache(ctx, OR_CLAIR, x, y, p.taille * 2.6, Math.sin(Math.PI * k) * .8, .4);
    }
    // Le front de lumière remonte la carte.
    if (u >= FRONT.debut - .005 && u <= FRONT.fin + .03) {
      const y = positionFront(u) * H;
      const force = u <= FRONT.fin ? 1 : 1 - (u - FRONT.fin) / .03;
      const visible = clamp01(y / H + .1) * clamp01(1.1 - y / H);
      const bande = H * .12;
      const g = ctx.createLinearGradient(0, y - bande, 0, y + bande);
      g.addColorStop(0, 'rgba(255,220,140,0)');
      g.addColorStop(.42, 'rgba(255,236,190,.7)');
      g.addColorStop(.5, 'rgba(255,255,245,1)');
      g.addColorStop(.58, 'rgba(255,236,190,.7)');
      g.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.globalAlpha = force * visible;
      ctx.fillStyle = g;
      ctx.fillRect(-W * .08, y - bande, W * 1.16, bande * 2);
      tache(ctx, OR_CLAIR, -W * .02, y, bande * 2.2, .9 * force * visible);
      tache(ctx, OR_CLAIR, W * 1.02, y, bande * 2.2, .9 * force * visible);
      tache(ctx, OR, cx, y, W * .9, .5 * force * visible);
      ctx.globalAlpha = force * visible;
      ctx.fillStyle = 'rgba(255,255,250,.95)';
      ctx.fillRect(-W * .02, y - 1.2, W * 1.04, 2.4);
    }
    for (const p of etat.p.etincelles) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = (p.x + p.vx * k * .35) * W, y = (p.y + p.vy * k * .35 + .5 * k * k) * H;
      tache(ctx, k < .4 ? [255, 255, 240] : OR, x, y, p.taille * 2.4, (1 - k) * .95, .45);
    }
    // Révélation : la nouvelle forme s'illumine puis se pose.
    tache(ctx, OR_CLAIR, cx, cy, unite * .8, .3 * enveloppe(u, FRONT.fin - .02, FRONT.fin + .02, FRONT.fin + .04, FRONT.fin + .16));
    // Gerbe d'éclats à l'impact.
    for (const p of etat.p.eclats) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const d = p.vitesse * Math.sqrt(k) * W;
      const x = cx + Math.cos(p.angle) * d * 1.2, y = H * .95 + Math.sin(p.angle) * d * .55 + k * k * H * .15;
      tache(ctx, OR_CLAIR, x, y, p.taille * 2.2, (1 - k) * .95, .45);
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}
