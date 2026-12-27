/**
 * Le coup final : l'attaque qui vide les points de vie se ralentit, la vue se
 * rapproche du vaincu, puis il parle et éclate. Temps et dessin, sans React.
 */
import { clamp01, hasard, lisse, tache } from './rpgSortZoneCanvas.js';
import { CONTACT_POIDS } from './rpgPoidsCoups.js';
import { DUREE_REPLIQUE } from './rpgAvatarEclats.js';

/** Vitesse des gestes jusqu'au contact, puis l'arrêt bref sur le choc. */
export const RALENTI = .38;
const ARRET = { duree: 150, vitesse: .12 };
export const CONTACT_FINAL = Math.round(CONTACT_POIDS / RALENTI);
/** Ce que le ralenti ajoute à la durée d'un geste : les minuteries l'attendent. */
export const RETARD_RALENTI = Math.round(CONTACT_FINAL + ARRET.duree - CONTACT_POIDS - ARRET.duree * ARRET.vitesse);
/** Avant la dernière phrase du vaincu : le temps du coup et de son écho. */
export const ATTENTE_COUP_FINAL = 1300;
/** La vue reste proche jusqu'à la rupture de l'avatar, puis recule. */
const RETENUE = ATTENTE_COUP_FINAL + DUREE_REPLIQUE + 620;
export const DUREE_COUP_FINAL = RETENUE + 900;
export const ZOOM_FINAL = 1.14;

/** Le camp dont l'avatar reçoit le coup qui termine le duel, sinon `null` :
 * une égalité, un abandon ou une mort par sort gardent leur fin habituelle. */
export function campDuCoupFinal(vainqueur, frappe) {
  if (!(frappe > 0)) return null;
  return vainqueur === 'joueur' ? 'ennemi' : vainqueur === 'sorcier' ? 'joueur' : null;
}

/** Les pas du ralenti : `[à partir de, vitesse]`. */
export const PAS_RALENTI = [[0, RALENTI], [CONTACT_FINAL, ARRET.vitesse], [CONTACT_FINAL + ARRET.duree, 1]];

export const PAS_ZOOM = [
  { scale: 1, offset: 0, easing: 'cubic-bezier(.45, 0, .2, 1)' },
  { scale: 1 + (ZOOM_FINAL - 1) * .85, offset: (CONTACT_FINAL + ARRET.duree) / DUREE_COUP_FINAL, easing: 'linear' },
  { scale: ZOOM_FINAL, offset: RETENUE / DUREE_COUP_FINAL, easing: 'cubic-bezier(.4, 0, .3, 1)' },
  { scale: 1, offset: 1 },
];

/**
 * La charge de l'attaquant : il se ramasse, fond sur l'avatar, le percute au
 * contact, puis regagne sa case. `dx, dy` vont de sa carte à l'avatar ; il
 * s'arrête un peu avant le centre pour que le visage frappé reste visible.
 */
export function pasDeCharge(dx, dy, rayon) {
  const distance = Math.hypot(dx, dy) || 1, k = Math.max(0, 1 - rayon * .75 / distance);
  const recul = Math.min(26, distance * .08) / distance;
  const a = (m) => `${(dx * m).toFixed(1)}px ${(dy * m).toFixed(1)}px`;
  const au = (ms) => ms / ATTENTE_COUP_FINAL;
  return [
    { translate: a(0), offset: 0, easing: 'ease-out' },
    { translate: a(-recul), offset: au(CONTACT_FINAL * .45), easing: 'cubic-bezier(.6, 0, .9, .55)' },
    { translate: a(k), offset: au(CONTACT_FINAL), easing: 'linear' },
    { translate: a(k * .97), offset: au(CONTACT_FINAL + ARRET.duree), easing: 'cubic-bezier(.35, 0, .25, 1)' },
    { translate: a(0), offset: 1 },
  ];
}

export function preparerCoupFinal({ id, centre, rayon }, vue) {
  const r = hasard(`final|${id}`);
  const braises = Array.from({ length: 64 }, () => {
    const angle = r() * Math.PI * 2, v = rayon * (1.4 + r() * 4.6);
    return { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, vie: 620 + r() * 900, rayon: rayon * (.03 + r() * .045), phase: r() * 6.28, t0: r() * 60 };
  });
  const fumees = Array.from({ length: 16 }, (_, i) => {
    const angle = (i + r()) / 16 * Math.PI * 2;
    return { vx: Math.cos(angle), vy: Math.sin(angle), loin: rayon * (1.2 + r() * 1.7), rayon: rayon * (.5 + r() * .5), vie: 800 + r() * 700 };
  });
  return { centre, rayon, braises, fumees, vue };
}

/** Le calque : la table s'assombrit autour du vaincu, le choc éclate une fois. */
export function dessinerCoupFinal(ctx, { centre, rayon, braises, fumees, vue }, ms) {
  const { w, h, densite } = vue;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (ms >= DUREE_COUP_FINAL) return;
  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  const ombre = lisse(0, CONTACT_FINAL * .8, ms) * (1 - lisse(RETENUE, DUREE_COUP_FINAL, ms));
  const portee = Math.hypot(w, h);
  const voile = ctx.createRadialGradient(centre.x, centre.y, rayon * 1.5, centre.x, centre.y, portee * .72);
  voile.addColorStop(0, 'rgba(5,3,6,0)'); voile.addColorStop(.22, `rgba(5,3,6,${.3 * ombre})`); voile.addColorStop(1, `rgba(5,3,6,${.78 * ombre})`);
  ctx.fillStyle = voile; ctx.fillRect(0, 0, w, h);
  const t = ms - CONTACT_FINAL;
  if (t < 0 || t > 1800) return;
  for (const f of fumees) {
    const k = clamp01(t / f.vie), e = 1 - (1 - k) ** 3;
    if (k < 1) tache(ctx, [72, 48, 40], centre.x + f.vx * f.loin * e, centre.y + f.vy * f.loin * e, f.rayon * (1 + e), .34 * lisse(0, .1, k) * (1 - k));
  }
  ctx.globalCompositeOperation = 'lighter';
  const eclat = lisse(0, 40, t) * Math.exp(-t / 240);
  tache(ctx, [255, 92, 30], centre.x, centre.y, rayon * 5.5, .6 * eclat);
  tache(ctx, [255, 188, 104], centre.x, centre.y, rayon * 2.4, .8 * eclat);
  tache(ctx, [255, 250, 236], centre.x, centre.y, rayon * 1.05, .95 * eclat);
  for (const b of braises) {
    const k = (t - b.t0) / b.vie;
    if (k <= 0 || k >= 1) continue;
    const s = (t - b.t0) / 1000, f = (1 - Math.exp(-3 * s)) / 3;
    const x = centre.x + b.vx * f + Math.sin(b.phase + s * 6) * rayon * .1, y = centre.y + b.vy * f + rayon * s * s * .9;
    const a = lisse(0, .06, k) * (1 - k);
    tache(ctx, [255, 84, 20], x, y, b.rayon * 5, .55 * a); tache(ctx, [255, 232, 188], x, y, b.rayon * 1.5, a, .3);
  }
  ctx.globalCompositeOperation = 'source-over';
}
