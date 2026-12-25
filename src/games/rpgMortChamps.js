/**
 * La matière d'une carte qui se défait : pour chaque point de sa surface, un
 * champ dit l'instant (0 → 1) où l'élément l'emporte. Le champ est tiré une
 * fois ; chaque image n'en relit que le seuil, sur une petite grille étirée
 * ensuite à la taille de la carte. Ni flou ni découpe à recalculer.
 */
import { clamp01, lisse, nouvelleToile } from './rpgSortZoneCanvas.js';

/** Un bruit lissé en trois octaves, de 0 à 1. `ex`/`ey` : taille des motifs. */
function bruit(r, ex, ey) {
  const N = 32, valeurs = Float32Array.from({ length: N * N }, () => r());
  const lire = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), fx = lisse(0, 1, x - i), fy = lisse(0, 1, y - j);
    const v = (a, b) => valeurs[((b % N + N) % N) * N + (a % N + N) % N];
    return (v(i, j) * (1 - fx) + v(i + 1, j) * fx) * (1 - fy) + (v(i, j + 1) * (1 - fx) + v(i + 1, j + 1) * fx) * fy;
  };
  return (u, v) => lire(u * ex, v * ey) * .55 + lire(u * ex * 2.1 + 7, v * ey * 2.1 + 3) * .29 + lire(u * ex * 4.7 + 13, v * ey * 4.7 + 19) * .16;
}

/** D'où l'élément gagne la carte, avant que le bruit n'irrégularise le front. */
const FRONTS = {
  // Le feu prend au pied de la carte et par quelques foyers.
  braise: (r) => {
    const foyers = Array.from({ length: 3 }, () => ({ x: .1 + r() * .8, y: .35 + r() * .6, t: .1 + r() * .22 }));
    return { ex: 5, ey: 6, poids: .62, base: (u, v) => Math.min(1.02 - v, ...foyers.map((f) => f.t + Math.hypot(u - f.x, (v - f.y) * 1.2) * 1.15)) };
  },
  // Le vent érode depuis la gauche, le haut avant le pied.
  sable: () => ({ ex: 7, ey: 12, poids: .55, base: (u, v) => u * .72 + v * .28 }),
  // L'eau emporte le haut d'abord, en coulures verticales.
  eau: () => ({ ex: 11, ey: 1.6, poids: .5, base: (u, v) => v }),
  // Les ténèbres referment la carte de ses bords vers son cœur.
  tenebres: () => ({ ex: 5, ey: 6, poids: .6, base: (u, v) => 1 - Math.max(Math.abs(u - .5), Math.abs(v - .5)) * 2 }),
  // Le poison ronge par plaques.
  poison: () => ({ ex: 4, ey: 5, poids: .95, base: (u, v) => 1 - v }),
  // La foudre carbonise autour du point frappé.
  foudre: () => ({ ex: 7, ey: 9, poids: .55, base: (u, v) => Math.hypot(u - .5, (v - .36) * 1.25) * 1.25 }),
};

export function preparerChamp(r, element, largeur, hauteur, finesse) {
  const l = finesse, h = Math.max(8, Math.min(finesse * 2, Math.round(finesse * hauteur / largeur)));
  const { ex, ey, poids, base } = FRONTS[element](r), grain = bruit(r, ex, ey), seuils = new Float32Array(l * h);
  for (let j = 0, i = 0; j < h; j += 1) for (let k = 0; k < l; k += 1, i += 1) {
    const u = (k + .5) / l, v = (j + .5) / h, t = base(u, v) * (1 - poids) + grain(u, v) * poids;
    seuils[i] = t;
  }
  // Chaque point prend son rang : la carte se défait à vitesse égale, sans
  // traîner au début ni disparaître d'un bloc.
  const rangs = Float32Array.from(seuils).sort();
  for (let i = 0; i < seuils.length; i += 1) {
    let a = 0, b = rangs.length - 1;
    while (a < b) { const m = (a + b) >> 1; if (rangs[m] < seuils[i]) a = m + 1; else b = m; }
    seuils[i] = a / (rangs.length - 1);
  }
  const masque = nouvelleToile(l, h), lisiere = nouvelleToile(l, h);
  const cm = masque.getContext('2d'), cl = lisiere.getContext('2d');
  return { l, h, seuils, masque, lisiere, cm, cl, im: cm.createImageData(l, h), il: cl.createImageData(l, h) };
}

/** Un point de la carte tiré au sort, et l'instant où il part. */
export function pointDuFront(r, { l, h, seuils }) {
  const k = Math.floor(r() * l), j = Math.floor(r() * h);
  return { u: (k + r()) / l, v: (j + r()) / h, seuil: seuils[j * l + k] };
}

/** Dégradé d'une lisière : `[place, r, v, b, a]`, du bord mangé vers la carte. */
export function degrade(etapes) {
  const table = new Uint8ClampedArray(64 * 4);
  for (let i = 0; i < 64; i += 1) {
    const x = i / 63;
    let n = 1; while (n < etapes.length - 1 && etapes[n][0] < x) n += 1;
    const a = etapes[n - 1], b = etapes[n], k = clamp01((x - a[0]) / (b[0] - a[0] || 1));
    for (let c = 0; c < 4; c += 1) table[i * 4 + c] = (a[c + 1] + (b[c + 1] - a[c + 1]) * k) * (c === 3 ? 255 : 1);
  }
  return table;
}

/** Ce qu'il reste de la carte à `p` (0 → 1), et la lisière de matière à vif. */
export function graverChamp({ seuils, im, il, cm, cl }, p, bande, table) {
  const m = im.data, d = il.data, front = p * (1 + bande) - bande;
  for (let i = 0, o = 0; i < seuils.length; i += 1, o += 4) {
    const reste = seuils[i] - front;
    m[o + 3] = reste <= 0 ? 0 : reste >= .025 ? 255 : reste * 10200;
    if (reste <= 0 || reste >= bande) { d[o + 3] = 0; continue; }
    const c = Math.floor(reste / bande * 63) * 4;
    d[o] = table[c]; d[o + 1] = table[c + 1]; d[o + 2] = table[c + 2]; d[o + 3] = table[c + 3];
  }
  cm.putImageData(im, 0, 0); cl.putImageData(il, 0, 0);
}
