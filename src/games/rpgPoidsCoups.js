/**
 * Le poids d'un coup : plus il blesse, plus la carte recule, plus ses voisines
 * tremblent et plus le sol se fend. Mesures et dessin, sans React ni règle.
 */
import { clamp01, hasard, lisse, tache } from './rpgSortZoneCanvas.js';
import { milieu, toileAutour, tracerFissures, trait } from './rpgTonnerre.js';

export const DUREE_POIDS = 2400;
/** L'instant du contact : celui où la marque d'impact et son chiffre s'ouvrent. */
export const CONTACT_POIDS = 230;

/** 0 effleure, 1 frappe, 2 cogne, 3 écrase. */
export function forceDuCoup(montant) {
  const degats = Number(montant) || 0;
  return degats >= 6 ? 3 : degats >= 4 ? 2 : degats >= 2 ? 1 : 0;
}

const RECUL = [2, 7, 13, 21];
const TREMBLE = [0, 0, 3.2, 6];
/** Portée du tremblement, en largeurs de carte. */
const PORTEE = 3.4;

/** Le sens du recul : à l'opposé de celui qui frappe. */
export function directionDuCoup(marque, impact) {
  const estCible = marque.point === impact.destination
    || (Math.hypot(marque.point.x - (impact.destination?.x ?? Infinity), marque.point.y - (impact.destination?.y ?? Infinity)) < 1);
  const depuis = estCible ? impact.source : impact.destination;
  const dx = marque.point.x - (depuis?.x ?? marque.point.x), dy = marque.point.y - (depuis?.y ?? marque.point.y - 1);
  const l = Math.hypot(dx, dy) || 1;
  return { x: dx / l, y: dy / l };
}

/** Les pas du recul : la carte part net, revient, dépasse à peine, se pose. */
export function reculDuCoup(force, { x, y }, echelle = 1) {
  const d = RECUL[force] * echelle;
  return [[0, 0], [1, .16], [.82, .3], [-.16, .62], [.05, .82], [0, 1]]
    .map(([k, offset]) => ({ translate: `${(x * d * k).toFixed(2)}px ${(y * d * k).toFixed(2)}px`, offset }));
}

/** Le tremblement d'une voisine : le choc arrive plus tard et plus faible au loin.
 * `null` si elle ne sent rien. */
export function tremblementVoisin(force, distance, largeur, graine) {
  const k = 1 - distance / (largeur * PORTEE);
  const d = TREMBLE[force] * k;
  if (!(d > .5)) return null;
  const r = hasard(`tremble|${graine}`), sens = r() < .5 ? -1 : 1;
  return { retard: Math.round(distance * .22),
    pas: [[0, 0, 0], [sens, -.8, .14], [-.8 * sens, .5, .32], [.5 * sens, -.3, .54], [-.22 * sens, .1, .77], [0, 0, 1]]
      .map(([x, y, offset]) => ({ translate: `${(x * d).toFixed(2)}px ${(y * d).toFixed(2)}px`, offset })) };
}

/** Les fentes, creusées et non lumineuses : un fond noir, une arête éclairée.
 * Effacées sous les cartes : c'est le sol qui casse. */
function peindreFentes(vue, fentes, cartes, echelle) {
  const { ctx, calque } = toileAutour(fentes.map((f) => f.canal), 8, vue);
  const tracer = (couleur, e) => { ctx.strokeStyle = couleur; for (const f of fentes) trait(ctx, f.canal, e * f.force * echelle, .15); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.translate(1.1 * echelle, 1.3 * echelle); tracer('rgba(255,226,186,.5)', 2.6); ctx.restore();
  tracer('rgba(24,14,10,.55)', 6);
  tracer('rgba(5,3,4,.95)', 2.8);
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
  for (const c of cartes) ctx.fillRect(c.left, c.top, c.width, c.height);
  return calque;
}

/** `coups` : `{ boite, force }` ; `cartes` : les boîtes posées sur la table. */
export function preparerPoids({ id, coups, cartes }, vue) {
  const r = hasard(`poids|${id}`);
  const prets = coups.filter(({ force }) => force > 0).map(({ boite, force }) => {
    const centre = milieu(boite), echelle = Math.max(.6, boite.width / 104);
    const fentes = force > 1 ? tracerFissures(r, centre, { width: boite.width * (force === 3 ? 1.02 : .8), height: boite.height * (force === 3 ? 1.02 : .8) }) : [];
    const poussieres = Array.from({ length: 8 + force * 8 }, () => {
      const angle = r() * Math.PI * 2, bx = Math.cos(angle), by = Math.sin(angle);
      return { x: centre.x + bx * boite.width * .5, y: centre.y + by * boite.height * .5, vx: bx, vy: by,
        loin: (12 + 16 * force) * (.5 + r()) * echelle, rayon: (7 + r() * 9 + force * 2) * echelle, vie: 520 + r() * 420, clair: r() };
    });
    const eclats = Array.from({ length: force > 1 ? force * 9 : 0 }, () => {
      const angle = r() * Math.PI * 2, v = (70 + 130 * r()) * echelle * (force === 3 ? 1.25 : 1);
      return { x: centre.x + Math.cos(angle) * boite.width * .5, y: centre.y + Math.sin(angle) * boite.height * .5,
        vx: Math.cos(angle) * v, vy: Math.sin(angle) * v * .7, saut: (18 + 30 * r()) * echelle, vie: 380 + r() * 340, rayon: (1.2 + r() * 1.8) * echelle, ton: r() };
    });
    return { centre, boite, force, poussieres, eclats, calque: fentes.length ? peindreFentes(vue, fentes, cartes, echelle) : null };
  });
  return { coups: prets, densite: vue.densite };
}

export function dessinerPoids(ctx, { coups, densite: d }, ms) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const t = ms - CONTACT_POIDS;
  if (t < 0 || ms >= DUREE_POIDS) return;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  for (const { centre, boite, force, poussieres, eclats, calque } of coups) {
    // L'ombre du choc écrase le sol, puis se relève.
    tache(ctx, [6, 4, 5], centre.x, centre.y, boite.height * (.8 + .12 * force), (.2 + .16 * force) * Math.exp(-t / 260));
    if (calque) {
      const alpha = lisse(0, 45, t) * (1 - lisse(700, DUREE_POIDS - CONTACT_POIDS, t));
      if (alpha > .004) { ctx.globalAlpha = alpha; ctx.drawImage(calque.toile, calque.x, calque.y, calque.l, calque.t); ctx.globalAlpha = 1; }
    }
    for (const p of poussieres) {
      const k = clamp01(t / p.vie);
      if (k >= 1) continue;
      const f = 1 - (1 - k) ** 3;
      tache(ctx, p.clair > .5 ? [196, 178, 152] : [128, 112, 98], p.x + p.vx * p.loin * f, p.y + p.vy * p.loin * f - 6 * k, p.rayon * (1 + 1.5 * f), (.14 + .06 * force) * lisse(0, .1, k) * (1 - k));
    }
    for (const e of eclats) {
      const k = t / e.vie;
      if (k >= 1) continue;
      const s = t / 1000, f = (1 - Math.exp(-4 * s)) / 4;
      tache(ctx, e.ton > .6 ? [214, 196, 168] : [74, 64, 58], e.x + e.vx * f * 2, e.y + e.vy * f * 2 - e.saut * 4 * k * (1 - k), e.rayon, 1 - k ** 3, .5);
    }
  }
}
