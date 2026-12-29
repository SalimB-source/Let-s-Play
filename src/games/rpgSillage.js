/**
 * Le sillage d'une arme : un faisceau de filaments d'acier qui suit un chemin,
 * plus dense et plus clair vers le fil de la lame. Comme le tonnerre, tout est
 * tiré une fois puis calculé depuis la position de la lame : ni flou ni dégradé
 * n'est refait à chaque image.
 */
import { tache } from './rpgSortZoneCanvas.js';
import { rgba } from './rpgTonnerre.js';

/** Une courbe souple qui passe par tous les points, en pas réguliers. */
export function tracerChemin(points, pas = 72) {
  const p = [points[0], ...points, points.at(-1)], brut = [];
  for (let i = 1; i < p.length - 2; i += 1) for (let k = 0; k < 24; k += 1) {
    const t = k / 24, t2 = t * t, t3 = t2 * t;
    const axe = (n) => .5 * (2 * p[i][n] + (p[i + 1][n] - p[i - 1][n]) * t
      + (2 * p[i - 1][n] - 5 * p[i][n] + 4 * p[i + 1][n] - p[i + 2][n]) * t2
      + (3 * p[i][n] - p[i - 1][n] - 3 * p[i + 1][n] + p[i + 2][n]) * t3);
    brut.push({ x: axe('x'), y: axe('y') });
  }
  brut.push(points.at(-1));
  const cumul = [0];
  for (let i = 1; i < brut.length; i += 1) cumul.push(cumul[i - 1] + Math.hypot(brut[i].x - brut[i - 1].x, brut[i].y - brut[i - 1].y));
  const total = cumul.at(-1) || 1;
  let i = 1;
  const chemin = Array.from({ length: pas + 1 }, (_, n) => {
    const but = total * n / pas;
    while (i < cumul.length - 1 && cumul[i] < but) i += 1;
    const k = (but - cumul[i - 1]) / (cumul[i] - cumul[i - 1] || 1);
    return { x: brut[i - 1].x + (brut[i].x - brut[i - 1].x) * k, y: brut[i - 1].y + (brut[i].y - brut[i - 1].y) * k };
  });
  return { points: chemin, longueur: total };
}

/** La place du chemin la plus proche d'un point, de 0 à 1. */
export function placeSurChemin({ points }, but) {
  let mieux = 0, ecart = Infinity;
  points.forEach((p, i) => { const d = Math.hypot(p.x - but.x, p.y - but.y); if (d < ecart) { ecart = d; mieux = i; } });
  return mieux / (points.length - 1);
}

export function pointSurChemin({ points }, k) {
  const v = Math.max(0, Math.min(1, k)) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(v)), f = v - i;
  const a = points[i], b = points[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, angle: Math.atan2(b.y - a.y, b.x - a.x) };
}

/**
 * `bord` : le côté du chemin où traîne la matière (1 ou -1), ou 0 pour une
 * lance dont les filaments se serrent des deux côtés. `profil(k)` donne la
 * largeur du faisceau le long du chemin ; `pointe` (en part du chemin) recule
 * les filaments du bord, pour que le front s'effile au lieu d'être coupé net.
 */
export function tracerSillage(r, chemin, { largeur, fils = 30, bord = 1, pointe = .08, profil = (k) => Math.sin(Math.PI * k) ** .7 }) {
  const { points } = chemin, n = points.length - 1;
  const normales = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: -(b.y - a.y) / l, y: (b.x - a.x) / l };
  });
  return { chemin, largeur, fils: Array.from({ length: fils }, (_, i) => {
    const rang = (i + r() * .9) / fils, ecart = bord ? bord * rang ** 1.35 : (r() < .5 ? -1 : 1) * rang ** 1.5;
    const phase = r() * 6.28, onde = .02 + r() * .05;
    return { rang, epaisseur: largeur * (.018 + r() * .05) * (1.25 - rang * .6), force: (1 - rang) ** 1.25 * (.45 + r() * .55), queue: .5 + r() * .5, retrait: pointe * (rang * .8 + r() * .35),
      canal: points.map((p, k) => {
        const d = largeur * profil(k / n) * (ecart + Math.sin(k * .16 + phase) * onde);
        return { x: p.x + normales[k].x * d, y: p.y + normales[k].y * d };
      }) };
  }) };
}

function troncon(ctx, canal, de, a) {
  const n = canal.length - 1, i0 = Math.max(0, Math.min(n, de * n)), i1 = Math.max(0, Math.min(n, a * n));
  if (i1 - i0 < .05) return;
  const lieu = (v) => { const i = Math.min(n - 1, Math.floor(v)), f = v - i; return [canal[i].x + (canal[i + 1].x - canal[i].x) * f, canal[i].y + (canal[i + 1].y - canal[i].y) * f]; };
  ctx.beginPath(); ctx.moveTo(...lieu(i0));
  for (let i = Math.floor(i0) + 1; i < i1; i += 1) ctx.lineTo(canal[i].x, canal[i].y);
  ctx.lineTo(...lieu(i1)); ctx.stroke();
}

const PARTS = 5;
/** Le faisceau entre la queue et la tête (de 0 à 1), en mélange additif. */
export function dessinerSillage(ctx, { chemin, largeur, fils }, queue, tete, force, teinte) {
  if (tete - queue < .004 || force <= .01) return;
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
  const passe = (canal, de, epaisseur, alpha, couleur, a = tete) => {
    if (a - de < .004) return;
    ctx.strokeStyle = couleur;
    for (let k = 0; k < PARTS; k += 1) {
      const t = (k + 1) / PARTS;
      ctx.globalAlpha = Math.min(1, alpha * t * t); ctx.lineWidth = Math.max(.4, epaisseur * (.35 + .65 * t));
      troncon(ctx, canal, de + (a - de) * k / PARTS, de + (a - de) * t);
    }
  };
  // La lueur portée par la lame : quelques traits larges et très légers.
  for (const [e, a] of [[.95, .05], [.55, .08], [.28, .13]]) passe(fils[0].canal, queue, largeur * e, force * a, rgba(teinte.halo, 1), tete - largeur * e * .4 / chemin.longueur);
  for (const f of fils) passe(f.canal, tete - (tete - queue) * f.queue, f.epaisseur, force * f.force, f.rang < .22 ? rgba(teinte.coeur, 1) : f.rang < .55 ? rgba(teinte.lueur, 1) : rgba(teinte.halo, 1), tete - f.retrait);
  // Le fil : le seul trait net, presque blanc.
  passe(chemin.points, queue + (tete - queue) * .25, largeur * .075, force * .55, rgba(teinte.lueur, 1));
  passe(chemin.points, queue + (tete - queue) * .4, largeur * .032, force, rgba(teinte.coeur, 1));
  if (tete < 1) {
    const p = pointSurChemin(chemin, tete);
    tache(ctx, teinte.lueur, p.x, p.y, largeur * .55, .55 * force); tache(ctx, teinte.coeur, p.x, p.y, largeur * .2, .9 * force, .2);
  }
}

/** Des étincelles qui giclent, freinent puis retombent. */
export function dessinerEtincelles(ctx, etincelles, ms, teinte) {
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const e of etincelles) {
    const age = ms - e.t0, k = age / e.vie;
    if (k <= 0 || k >= 1) continue;
    const s = age / 1000, v = Math.exp(-3.2 * s), frein = (1 - v) / 3.2;
    const x = e.x + e.vx * frein, y = e.y + e.vy * frein + e.grand * 2 * s * s, vy = e.vy * v + e.grand * 4 * s;
    ctx.globalAlpha = (1 - k) ** .8; ctx.lineWidth = e.taille; ctx.strokeStyle = rgba(k < .3 ? teinte.coeur : k < .65 ? teinte.lueur : teinte.halo, 1);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - e.vx * v * .03, y - vy * .03); ctx.stroke();
  }
}
