/**
 * Le décor qui répond au toucher : la matière peinte sous le doigt décide de
 * l'effet. La lave jette des braises, l'eau se ride, le sable et la neige se
 * creusent, la pierre et le bois fument, le feuillage s'envole.
 * Lecture de la peinture et dessin, sans React ni règle de jeu.
 *
 * Comme les autres effets, tout est fonction du temps : une touche est tirée
 * une fois, puis chaque image se calcule depuis `ms`.
 */
import { clamp01, hasard, lisse, tache } from './rpgSortZoneCanvas.js';

/** Les matières de chaque peinture, de la plus reconnaissable à celle du sol :
 * la dernière est prise quand aucune couleur ne parle. */
const MATIERES = {
  'galaxie-des-heures': ['etoiles'], 'table-des-heures': ['feu', 'bois'],
  'erg-du-sahara': ['feu', 'feuilles', 'sable'], 'caravane-de-gourara': ['eau', 'feuilles', 'sable'],
  'place-du-souk': ['eau', 'feu', 'pierre'], 'village-viking': ['feu', 'neige', 'pierre'],
  'champ-de-bataille-viking': ['neige', 'pierre'], 'ruines-de-tipaza': ['eau', 'feu', 'feuilles', 'sable'],
  'cour-de-l-empereur': ['eau', 'feuilles', 'pierre'], 'plaines-de-yotei': ['feuilles'],
  'necropole-des-dalles': ['eau', 'feuilles', 'sable'], 'palais-du-pharaon': ['feu', 'eau', 'pierre'],
  'navire-pirate': ['eau', 'feu', 'bois'], 'cercle-des-corbeaux': ['neige', 'pierre'],
  'sablier-renverse': ['sable', 'pierre'], 'fosse-de-l-oubliee': ['pierre'],
  'cimetiere-des-noms-effaces': ['feu', 'feuilles', 'pierre'], 'cour-du-fleau': ['feu', 'pierre'],
  'desert-de-verre': ['feu', 'sable', 'eau'], 'abysses-phosphorescentes': ['eau'], 'iles-celestes': ['neige', 'eau'],
  'sylve-des-anciens': ['eau', 'feuilles', 'pierre'], 'predateurs-de-la-canopee': ['feu', 'feuilles', 'pierre'],
  'colosses-du-sous-bois': ['eau', 'feuilles', 'pierre'],
};

/** Teinte en degrés, saturation et éclat entre 0 et 1. */
function teinteDe([r, g, b]) {
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: max ? d / max : 0, v: max / 255 };
}
const RECONNAIT = {
  feu: ({ h, s, v }) => ((h < 48 || h > 345) && s > .6 && v > .62) || ((h < 18 || h > 345) && s > .65 && v > .42),
  eau: ({ h, s }) => h > 150 && h < 235 && s > .24,
  neige: ({ s, v }) => s < .3 && v > .5,
  sable: ({ h, s, v }) => h > 15 && h < 55 && s > .25 && v > .3,
  feuilles: ({ h, s }) => (h > 55 && h < 150 && s > .18) || (h > 300 && s > .2),
};

/**
 * La matière touchée. `couleur` est la moyenne sous le doigt ; `voisines`, les
 * couleurs alentour : un filet de lave est plus fin qu'un doigt.
 */
export function matiereTouchee(plateau, couleur, voisines = []) {
  const possibles = MATIERES[plateau] ?? ['pierre'];
  const teinte = teinteDe(couleur);
  return possibles.slice(0, -1).find((matiere) => (matiere === 'feu'
    ? [couleur, ...voisines].some((c) => RECONNAIT.feu(teinteDe(c))) : RECONNAIT[matiere](teinte))) ?? possibles.at(-1);
}

/** Le point de la peinture sous un point de la table, posée en `cover` centré. */
export function pointPeinture({ x, y }, table, image) {
  const k = Math.max(table.width / image.width, table.height / image.height);
  return { x: clamp01((x - (table.width - image.width * k) / 2) / k / image.width),
    y: clamp01((y - (table.height - image.height * k) / 2) / k / image.height) };
}

/** Durée d'une touche : les creux et les rides s'effacent après les éclats. */
const DUREES = { feu: 1300, eau: 1700, sable: 2600, neige: 2600, pierre: 1300, bois: 1200, feuilles: 1900, etoiles: 1700 };
export const dureeTouche = (touche) => DUREES[touche.matiere];

const vers = (c, but, k) => c.map((v, i) => Math.round(v + (but[i] - v) * k));

/** Tire une touche. `trainee` : le doigt glisse, chaque trace est plus légère. */
export function preparerTouche({ id, x, y, matiere, couleur, taille = 1, trainee = false }) {
  const r = hasard(`decor|${id}`);
  const nombre = { feu: 26, eau: 12, sable: 20, neige: 20, pierre: 20, bois: 18, feuilles: 14, etoiles: 22 }[matiere];
  const vivacite = { feu: 150, eau: 95, sable: 62, neige: 55, pierre: 72, bois: 62, feuilles: 60, etoiles: 40 }[matiere];
  const grains = Array.from({ length: Math.ceil(nombre * (trainee ? .3 : 1)) }, () => {
    const angle = matiere === 'feu' ? -Math.PI / 2 + (r() - .5) * 2.1 : r() * Math.PI * 2, v = vivacite * (.35 + r()) * taille;
    return { vx: Math.cos(angle) * v, vy: Math.sin(angle) * v * (matiere === 'feu' ? 1 : .6), x: (r() - .5) * 14 * taille, y: (r() - .5) * 9 * taille,
      t0: r() * (trainee ? 40 : 140), vie: .45 + r() * .55, rayon: (.8 + r() * 1.7) * taille, clair: r(), phase: r() * 6.28, spin: (r() - .5) * 9 };
  });
  const bosses = Array.from({ length: 9 }, (_, i) => ({ angle: (i + r() * .6) / 9 * Math.PI * 2, loin: .8 + r() * .35, rayon: .42 + r() * .3 }));
  return { id, x, y, matiere, couleur, taille, trainee, grains, bosses };
}

/** Un creux dans le sable ou la neige : l'ombre au fond, un bourrelet éclairé
 * d'un côté. Des taches irrégulières, jamais un anneau net. */
function creux(ctx, t, ms, duree) {
  const alpha = lisse(0, 130, ms) * (1 - lisse(duree * .45, duree, ms)) * (t.trainee ? .56 : 1), R = (t.trainee ? 14 : 21) * t.taille;
  const ombre = vers(t.couleur, t.matiere === 'neige' ? [38, 56, 86] : [34, 20, 8], .72);
  const jour = vers(t.couleur, t.matiere === 'neige' ? [246, 251, 255] : [255, 208, 138], .5);
  for (const b of t.bosses) {
    const x = t.x + Math.cos(b.angle) * R * b.loin, y = t.y + Math.sin(b.angle) * R * b.loin * .72;
    // La lumière vient d'en haut à gauche : le bord d'en face l'accroche.
    const face = Math.cos(b.angle - Math.PI * .25);
    tache(ctx, face > 0 ? jour : ombre, x, y, R * b.rayon * (face > 0 ? 1 : 1.25), Math.abs(face) * .85 * alpha);
  }
  tache(ctx, ombre, t.x - R * .12, t.y - R * .1, R, .85 * alpha);
}

/** Les rides de l'eau : des crêtes brisées, éclairées par morceaux. */
function rides(ctx, t, ms, duree) {
  const ecume = vers(t.couleur, [222, 250, 252], .72), fond = vers(t.couleur, [2, 14, 24], .7);
  for (let i = 0; i < (t.trainee ? 1 : 3); i += 1) {
    const k = clamp01((ms - i * 210) / (duree - 520));
    if (k <= 0 || k >= 1) continue;
    const R = (6 + 62 * (1 - (1 - k) ** 1.8)) * t.taille, alpha = (1 - k) ** 1.5 * (1 - i * .22);
    for (let n = 0; n < 30; n += 1) {
      const a = n / 30 * Math.PI * 2, brise = .55 + .45 * Math.sin(a * 3 + t.grains[0].phase + i * 2) * Math.cos(a * 2 - ms / 900);
      const ondule = R * (1 + .045 * Math.sin(a * 5 + ms / 160));
      const x = t.x + Math.cos(a) * ondule, y = t.y + Math.sin(a) * ondule * .62, e = (3.8 + 3 * (1 - k)) * t.taille;
      tache(ctx, fond, x, y + e * .8, e * 1.6, .46 * alpha * brise);
      tache(ctx, ecume, x, y, e, .9 * alpha * brise);
    }
  }
}

export function dessinerTouche(ctx, t, ms) {
  const duree = DUREES[t.matiere], { matiere } = t;
  if (ms < 0 || ms >= duree) return;
  ctx.globalCompositeOperation = 'source-over';
  if (matiere === 'sable' || matiere === 'neige') creux(ctx, t, ms, duree);
  if (matiere === 'eau') rides(ctx, t, ms, duree);
  // La poussière, la vapeur d'eau ou la fumée du choc.
  const voile = { sable: [214, 176, 118], neige: [232, 242, 250], pierre: [206, 200, 190], bois: [186, 146, 100], feu: [44, 26, 20] }[matiere];
  if (voile) for (const b of t.trainee ? t.bosses.slice(0, 3) : t.bosses) {
    const k = clamp01(ms / (900 * (.7 + b.rayon)));
    tache(ctx, vers(t.couleur, voile, .75), t.x + Math.cos(b.angle) * 34 * k ** .5 * t.taille, t.y + (Math.sin(b.angle) * 16 * k ** .5 - 16 * k) * t.taille,
      (10 + 26 * k) * t.taille, (matiere === 'pierre' || matiere === 'bois' ? .4 : .28) * (t.trainee ? .5 : 1) * lisse(0, .12, k) * (1 - k));
  }
  const lumineux = matiere === 'feu' || matiere === 'etoiles';
  if (lumineux) {
    ctx.globalCompositeOperation = 'lighter';
    const e = lisse(0, 70, ms) * Math.exp(-ms / 260) * (t.trainee ? .45 : 1), halo = matiere === 'feu' ? [255, 92, 18] : [120, 92, 255];
    tache(ctx, halo, t.x, t.y, 74 * t.taille, .5 * e); tache(ctx, matiere === 'feu' ? [255, 190, 96] : [206, 196, 255], t.x, t.y, 26 * t.taille, .75 * e);
    if (matiere === 'feu') tache(ctx, [255, 246, 224], t.x, t.y, 10 * t.taille, .9 * e);
  }
  for (const g of t.grains) {
    const k = (ms - g.t0) / (duree * g.vie * (matiere === 'sable' || matiere === 'neige' ? .4 : 1));
    if (k <= 0 || k >= 1) continue;
    const s = (ms - g.t0) / 1000, f = (1 - Math.exp(-3.4 * s)) / 1.6;
    let x = t.x + g.x + g.vx * f, y = t.y + g.y + g.vy * f;
    const visible = lisse(0, .08, k) * (1 - k);
    if (matiere === 'feu') {
      x += Math.sin(g.phase + s * 7) * 5 * s; y += -16 * s + 46 * s * s;
      tache(ctx, [255, 84, 16], x, y, g.rayon * 5, .5 * visible); tache(ctx, vers([255, 236, 196], [255, 96, 24], k), x, y, g.rayon * 1.6, visible, .3);
    } else if (matiere === 'etoiles') {
      const angle = s * 1.3, dx = x - t.x, dy = y - t.y, scintille = .6 + .4 * Math.sin(g.phase + s * 5);
      x = t.x + dx * Math.cos(angle) - dy * Math.sin(angle); y = t.y + dx * Math.sin(angle) + dy * Math.cos(angle);
      tache(ctx, g.clair > .6 ? [255, 204, 130] : [150, 128, 255], x, y, g.rayon * 4, .5 * visible * scintille); tache(ctx, [255, 250, 255], x, y, g.rayon * 1.1, visible * scintille, .3);
    } else if (matiere === 'feuilles') {
      const l = 3.4 * g.rayon, h = Math.max(.4, Math.abs(Math.sin(g.phase + s * 4))) * l * .42;
      ctx.save(); ctx.translate(x + Math.sin(g.phase + s * 3) * 9, y - 12 * s + 20 * s * s); ctx.rotate(g.phase + g.spin * s * .35);
      ctx.globalAlpha = lisse(0, .1, k) * (1 - lisse(.6, 1, k)); ctx.fillStyle = `rgb(${vers(t.couleur, g.clair > .5 ? [255, 226, 150] : [22, 18, 8], .32)})`;
      ctx.beginPath(); ctx.moveTo(-l, 0); ctx.quadraticCurveTo(-l * .1, -h * 1.7, l, h * .3); ctx.quadraticCurveTo(l * .1, h * 1.5, -l, 0); ctx.fill(); ctx.restore();
    } else {
      // Gouttes, grains et gravillons sautent puis retombent.
      y -= (matiere === 'eau' ? 70 : 38) * t.taille * k * (1 - k) * (1 + g.clair);
      const clair = { eau: [226, 250, 255], neige: [255, 255, 255], sable: [255, 224, 164], pierre: [186, 180, 170], bois: [206, 162, 104] }[matiere];
      tache(ctx, vers(t.couleur, clair, .35 + g.clair * .5), x, y, g.rayon * (matiere === 'eau' || matiere === 'pierre' ? 2 : 1.6), .95 * lisse(0, .08, k) * (1 - k ** 3), .4);
    }
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
