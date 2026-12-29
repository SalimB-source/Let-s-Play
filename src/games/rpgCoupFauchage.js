/**
 * Le Fauchage : la lame part de l'attaquant, prend son élan au ras de la table
 * puis balaie toute la rangée. Chaque carte crache ses étincelles à l'instant
 * où le fil la traverse, et l'entaille reste ouverte avant de refroidir.
 */
import { clamp01, hasard, lisse, tache } from './rpgSortZoneCanvas.js';
import { aPeindre, milieu, passeLumineuse, rgba, toileAutour, tracerCanal, trait } from './rpgTonnerre.js';
import { dessinerEtincelles, dessinerSillage, placeSurChemin, pointSurChemin, tracerChemin, tracerSillage } from './rpgSillage.js';

const ACIER = Object.freeze({ halo: [132, 138, 166], lueur: [222, 226, 240], coeur: [255, 254, 250] });
const BRAISE = Object.freeze({ halo: [255, 96, 24], lueur: [255, 190, 104], coeur: [255, 248, 226] });
const ELAN = 150, BALAYAGE = 190;

function peindreEntaille(vue, canal, e) {
  const { ctx, calque } = toileAutour([canal], 18, vue);
  const effiler = (couleur, facteur) => (c) => {
    c.strokeStyle = couleur;
    const n = canal.length - 1;
    for (let i = 0; i < n; i += 1) { c.lineWidth = Math.max(.3, e * facteur * Math.sin(Math.PI * (i + .5) / n) ** .6); c.beginPath(); c.moveTo(canal[i].x, canal[i].y); c.lineTo(canal[i + 1].x, canal[i + 1].y); c.stroke(); }
  };
  ctx.lineCap = 'round';
  effiler('rgba(8,4,2,.9)', 1.5)(ctx);
  passeLumineuse(ctx, calque, vue.densite, 10, 'rgba(255,96,20,1)', 3, effiler('rgba(255,120,40,.8)', .8));
  effiler('rgba(255,226,176,.95)', .32)(ctx);
  return calque;
}

export function preparerFauchage(coup, vue) {
  const r = hasard(`fauchage|${coup.id}`);
  const { x, y, width, height, source, victimes } = coup;
  const depart = milieu(source), sens = coup.inverse ? 1 : -1;
  // La lame entre par le bout de rangée le plus proche de l'attaquant.
  const droite = depart.x <= x + width / 2 ? 1 : -1, cx = x + width / 2, cy = y + height / 2;
  const bout = (k, dy) => ({ x: cx + droite * width * k, y: cy + sens * height * dy });
  const chemin = tracerChemin([depart, bout(-.5, -1.05), bout(-.62, -.3), bout(-.36, .1), bout(0, .3), bout(.36, .1), bout(.62, -.42)]);
  const entree = placeSurChemin(chemin, bout(-.6, -.2));
  const largeur = Math.min(height * .95, 120);
  const sillage = tracerSillage(r, chemin, { largeur, bord: -sens * droite, profil: (k) => (k < entree ? .25 * k / entree : .25 * (1 - (k - entree) / (1 - entree)) + .9 * Math.sin(Math.PI * (k - entree) / (1 - entree)) ** .8) });
  const instant = (k) => (k <= entree ? ELAN * Math.sqrt(k / entree) : ELAN + BALAYAGE * (k - entree) / (1 - entree));
  const touches = victimes.map((carte) => {
    const k = placeSurChemin(chemin, milieu(carte)), p = pointSurChemin(chemin, k);
    return { carte, point: p, debut: instant(k), principale: carte.entityId === coup.cible };
  });
  const dents = chemin.points.slice(Math.ceil((entree + .03) * (chemin.points.length - 1)));
  const canal = tracerCanal(r, dents[0], dents.at(-1), 0, 6).map((_, i, tous) => {
    const p = pointSurChemin({ points: dents }, i / (tous.length - 1));
    return { x: p.x + (r() - .5) * 2, y: p.y + (r() - .5) * 2.6 };
  });
  const etincelles = touches.flatMap(({ carte, point, debut, principale }) => Array.from({ length: principale ? 34 : 20 }, () => {
    const angle = point.angle + (r() - .5) * 1.5, v = carte.width * (1 + r() * 3.4);
    return { x: point.x + (r() - .5) * carte.width * .5, y: point.y + (r() - .5) * 8, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - carte.width * (.3 + r() * .8),
      t0: debut + r() * 35, vie: 260 + r() * 460, taille: .7 + r() * 1.5, grand: carte.height };
  }));
  const poussieres = Array.from({ length: 16 }, () => {
    const k = entree + (1 - entree) * (.08 + r() * .84), p = pointSurChemin(chemin, k);
    return { x: p.x, y: p.y + (r() - .3) * height * .4, dx: droite * width * (.05 + r() * .12), t0: instant(k) + 20 + r() * 60, vie: 520 + r() * 260, rayon: height * (.2 + r() * .26) };
  });
  const entaille = aPeindre(() => peindreEntaille(vue, canal, Math.max(2.6, Math.min(5.5, height * .045))));
  return { chemin, sillage, entree, touches, etincelles, poussieres, entaille, droite, file: [entaille], impact: ELAN, suivies: victimes };
}

export const nuitFauchage = (etat, ms) => .34 * lisse(0, ELAN, ms) * (1 - lisse(380, 900, ms));

function tete({ entree }, ms) {
  if (ms <= 0) return 0;
  return ms < ELAN ? entree * (ms / ELAN) ** 2 : entree + (1 - entree) * (ms - ELAN) / BALAYAGE;
}

export function dessinerFauchage(ctx, etat, ms, decalage) {
  const { chemin, sillage, entree, touches, droite } = etat;
  const k = clamp01(tete(etat, ms));
  ctx.globalCompositeOperation = 'source-over';
  for (const p of etat.poussieres) {
    const u = (ms - p.t0) / p.vie;
    if (u > 0 && u < 1) tache(ctx, [150, 128, 104], p.x + p.dx * u, p.y - 14 * u, p.rayon * (.6 + u), .2 * Math.sin(Math.PI * u));
  }
  // L'entaille s'ouvre derrière la lame, brûle, puis refroidit.
  if (k > entree) {
    const alpha = 1 - lisse(480, 1020, ms), { toile, x, y, l, t } = etat.entaille(), p = pointSurChemin(chemin, k);
    if (alpha > .004) {
      const part = clamp01((droite > 0 ? p.x - x : x + l - p.x) / l) * l;
      ctx.save(); ctx.beginPath(); ctx.rect(droite > 0 ? x : x + l - part, y, k >= 1 ? l : part, t); if (k < 1) ctx.clip();
      ctx.globalAlpha = alpha; ctx.drawImage(toile, x, y, l, t); ctx.restore();
    }
  }
  ctx.globalCompositeOperation = 'lighter';
  const lueur = (1 - lisse(ELAN + BALAYAGE, 560, ms)) * lisse(20, ELAN, ms);
  if (lueur > 0) { const p = pointSurChemin(chemin, k); tache(ctx, ACIER.halo, p.x, p.y, sillage.largeur * 2.8, .3 * lueur); }
  for (const [n, t] of touches.entries()) {
    const age = ms - t.debut; if (age < 0 || age > 420) continue;
    const e = Math.exp(-age / 90), d = decalage(n);
    tache(ctx, ACIER.lueur, t.point.x + d.x, t.point.y + d.y, t.carte.height * .75, (t.principale ? .6 : .42) * e);
    tache(ctx, [255, 255, 255], t.point.x + d.x, t.point.y + d.y, t.carte.width * .3, (t.principale ? .85 : .5) * e, .2);
  }
  // La traîne rattrape la lame : le croissant se vide au lieu de s'éteindre.
  const queue = k < 1 ? Math.max(0, tete(etat, ms - 135)) : Math.min(1, tete(etat, ELAN + BALAYAGE - 135) + (1 - tete(etat, ELAN + BALAYAGE - 135)) * lisse(0, 260, ms - ELAN - BALAYAGE));
  dessinerSillage(ctx, sillage, queue, k, 1 - lisse(ELAN + BALAYAGE + 20, ELAN + BALAYAGE + 260, ms), ACIER);
  dessinerEtincelles(ctx, etat.etincelles, ms, BRAISE);
}
