/**
 * Le feu de zone : la table s'assombrit et rougeoie, une déflagration éclate au
 * milieu de la zone, l'incendie court jusqu'à ses bords, puis ne laisse que des
 * braises et de la fumée. Géométrie et dessin, sans React ni règle de jeu.
 *
 * Les flammes ne sont ni des formes ni des particules : un champ de chaleur est
 * calculé sur une petite grille (un bruit qui monte, plus ténu à mesure qu'il
 * s'élève), coloré par un dégradé, puis étiré à la taille de la zone. Leurs
 * langues se tordent, se détachent et se rejoignent d'elles-mêmes.
 *
 * Comme les autres effets de zone, chaque image se calcule depuis l'instant
 * demandé : l'effet suit la vitesse choisie et les pauses.
 */
import { degrade } from './rpgMortChamps.js';
import { clamp01, enBasseDefinition, hasard, lisse, nouvelleToile, tache } from './rpgSortZoneCanvas.js';
import { SORT_ZONE_ANIMATION_DUREE } from './rpgSortZoneAnimation.js';

/** L'instant du coup : les cartes touchées cèdent 200 ms après le départ. */
export const IMPACT_FEU = 190;
/** Cases de la grille, au plus : le coût d'une image ne dépend pas de l'écran. */
export const CASES_FEU = 15000;
/** Pixels du canevas, au plus : flammes et fumée sont floues par nature. */
export const PIXELS_FEU = 5e5;

const HALO = [255, 84, 18], LUEUR = [255, 168, 74], COEUR = [255, 244, 214];
/** Du bout rouge sombre des flammes à leur cœur presque blanc. */
const FLAMMES = degrade([[0, 60, 8, 2, 0], [.1, 116, 20, 4, .3], [.26, 196, 48, 8, .74], [.46, 246, 108, 20, .92],
  [.72, 255, 158, 48, .96], [.9, 255, 208, 104, .98], [1, 255, 242, 200, 1]]);
const SUIE = [26, 19, 17];

// ── Le bruit : une tuile qui se répète sans couture, tirée une seule fois ────
const N = 128;
let tuile = null;
function bruitTuile() {
  if (tuile) return tuile;
  const r = hasard('feu-de-zone'), somme = new Float32Array(N * N);
  for (const [mailles, poids] of [[8, .5], [16, .27], [32, .15], [64, .08]]) {
    const v = Float32Array.from({ length: mailles * mailles }, () => r()), pas = N / mailles;
    for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
      const i = Math.floor(x / pas), j = Math.floor(y / pas), i1 = (i + 1) % mailles, j1 = ((j + 1) % mailles) * mailles;
      const fx = lisse(0, 1, x / pas - i), fy = lisse(0, 1, y / pas - j), j0 = j * mailles;
      somme[y * N + x] += poids * ((v[j0 + i] * (1 - fx) + v[j0 + i1] * fx) * (1 - fy) + (v[j1 + i] * (1 - fx) + v[j1 + i1] * fx) * fy);
    }
  }
  // Les valeurs se serrent autour du milieu : on leur rend tout leur contraste.
  tuile = somme.map((s) => clamp01((s - .5) * 1.9 + .5));
  return tuile;
}
/** Lecture lissée ; `x` et `y` se comptent en points de la tuile. */
function lire(t, x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const i0 = i & 127, i1 = (i + 1) & 127, j0 = (j & 127) << 7, j1 = ((j + 1) & 127) << 7;
  const a = t[j0 + i0], b = t[j1 + i0];
  return (a + (t[j0 + i1] - a) * fx) * (1 - fy) + (b + (t[j1 + i1] - b) * fx) * fy;
}

// ── Préparation ─────────────────────────────────────────────────────────────
const rangsDeCartes = (forme) => (forme === 'rangee' ? 1 : 2);

/** Débord du canevas autour de la zone, en fraction de sa taille : la lumière
 * et la fumée portent à une distance qui se mesure en cartes. */
export function margesFeu({ w, h, forme }) {
  const c = h / rangsDeCartes(forme), x = 1.2 * c / w;
  return { gauche: x, droite: x, haut: 1.35 * c / h, bas: .75 * c / h };
}

/** `zone` : { w, h, forme } en px. */
export function preparerFeu(cle, zone) {
  const { w, h } = zone, rangs = rangsDeCartes(zone.forme), c = h / rangs, m = margesFeu(zone);
  const r = hasard(`${cle}|feu`), a = (min, max) => min + (max - min) * r();
  const cadre = { x: -m.gauche * w, y: -m.haut * h, w: w * (1 + m.gauche + m.droite), h: h * (1 + m.haut + m.bas) };
  const maille = Math.max(2.5, Math.sqrt(cadre.w * cadre.h / CASES_FEU));
  const gl = Math.ceil(cadre.w / maille), gh = Math.ceil(cadre.h / maille);
  const foyer = { x: w * a(.42, .58), y: h * .56 };
  // L'incendie gagne toute la zone en un temps fixe, quelle que soit sa largeur.
  const portee = Math.hypot(Math.max(foyer.x, w - foyer.x), h * .6);
  const atteint = (x, y) => IMPACT_FEU + 170 * (Math.hypot(x - foyer.x, y - foyer.y) / portee) ** .8;
  // Trois rideaux de flammes par rangée de cartes, du fond vers l'avant.
  const rideaux = Array.from({ length: rangs * 3 }, (_, n) => ({
    base: c * (Math.floor(n / 3) + [.4, .7, .96][n % 3]), haut: c * a(.92, 1.08), dx: a(0, N), dy: a(0, N), vitesse: a(.92, 1.1) }));
  const toile = nouvelleToile(gl, gh), lueur = nouvelleToile(gl / 6, gh / 6), pinceau = toile.getContext('2d');
  const surface = Math.min(1.7, Math.max(.7, w * h / (c * c) / 4));
  const semer = (n, plus) => Array.from({ length: Math.round(n * surface) }, () => {
    const x = a(.02, .98) * w, y = a(.1, 1) * h;
    return { x, y, t0: atteint(x, y), phase: a(0, 6.28), ...plus(x, y) };
  });
  bruitTuile();
  // Les fissures du coup : des gerces lumineuses qui courent depuis le foyer
  // une fois l'incendie passé, puis refroidissent comme une veine de braise.
  const fissures = Array.from({ length: 8 }, () => {
    let angle = a(-.5, Math.PI + .5), x = foyer.x, y = foyer.y;
    const points = [{ x, y }];
    const segments = 5 + Math.floor(r() * 3);
    for (let i = 0; i < segments; i++) {
      angle += a(-.55, .55);
      const pas = c * a(.3, .62);
      x += Math.cos(angle) * pas; y += Math.abs(Math.sin(angle)) * pas * .55 + pas * .18;
      points.push({ x: Math.min(Math.max(x, -c * .4), w + c * .4), y: Math.min(y, h + c * .25) });
    }
    return { points, delai: a(0, 160) };
  });
  return { zone, c, rangs, cadre, gl, gh, foyer, atteint, rideaux, fissures, toile, lueur, pinceau, image: pinceau.createImageData(gl, gh),
    chaleur: new Float32Array(gl * gh), decalage: a(0, N), calques: {},
    // Les éclats du coup : ils jaillissent du foyer et retombent.
    eclats: Array.from({ length: Math.round(46 * surface) }, () => {
      const angle = a(0, 6.28), v = c * a(1.2, 5.4);
      return { vx: Math.cos(angle) * v * 1.25, vy: Math.sin(angle) * v * .7 - c * 1.5, t0: IMPACT_FEU + a(0, 40), vie: a(280, 680), taille: a(.8, 2) };
    }),
    // Les braises montent des flammes en tournoyant et leur survivent.
    braises: semer(64, () => ({ retard: a(40, 640), vie: a(380, 760), monte: c * a(.7, 1.7), derive: c * a(-.3, .3), taille: a(.7, 1.9) })),
  };
}

// ── Dessin ──────────────────────────────────────────────────────────────────
/** Vigueur du feu en un point, `age` ms après l'y être arrivé : une flambée,
 * un plein feu, puis l'extinction par endroits. */
const vigueur = (age, duree) => (age <= -10 ? 0 : lisse(-10, 50, age) * (1 + .3 * Math.exp(-((age - 90) ** 2) / 7000)) * (1 - lisse(duree - 190, duree + 130, age)));

/** Le champ de chaleur et sa fumée, écrits dans la petite toile. */
function peindreChamp(etat, ms) {
  const { cadre, gl, gh, c, zone: { w }, chaleur, rideaux, image, atteint } = etat, t = bruitTuile();
  const mx = cadre.w / gl, my = cadre.h / gh, ech = 45 / c, monte = ms * .105, d = image.data;
  chaleur.fill(0);
  for (const f of rideaux) {
    const j1 = Math.min(gh - 1, Math.ceil((f.base + c * .4 - cadre.y) / my));
    for (let i = 0; i < gl; i += 1) {
      const x = cadre.x + (i + .5) * mx;
      if (x < -c * .3 || x > w + c * .3) continue;
      const n = lire(t, x * ech * .55 + f.dx, f.dy + ms * .012), n2 = lire(t, x * ech * 1.5 + f.dy, f.dx - ms * .03);
      // Les bords de la zone sont mordus par le bruit, jamais droits.
      const cote = lisse(-.22, .3, Math.min(x, w - x) / c + (n2 - .5) * .5);
      const force = cote * vigueur(ms - atteint(x, f.base) - n * 22, 520 + n2 * 230);
      if (force <= .12) continue;
      // Un feu qui faiblit se déchire en lambeaux au lieu de pâlir d'un bloc.
      const tiedeur = .55 * (1 - lisse(.1, .7, force)), rive = Math.min(x, w - x) / c + .2;
      const pied = f.base + (n - .5) * c * .2 + (n2 - .5) * c * .12, haut = f.haut * force * (.5 + .8 * n);
      const j0 = Math.max(0, Math.floor((pied - haut * 1.35 - cadre.y) / my));
      for (let j = j0; j <= j1; j += 1) {
        const y = cadre.y + (j + .5) * my, v = (pied - y) / haut;
        // Plus haut dans la flamme, l'air la tord davantage.
        const tord = (lire(t, x * ech * .8 + f.dy, y * ech * .6 + monte * .6 + f.dx) - .5) * (7 + 16 * clamp01(v));
        const g = lire(t, x * ech * 1.75 + tord + f.dx, y * ech * .72 + monte * f.vitesse + f.dy);
        const k = v < 0 ? 1 + v * haut / (c * (.1 + .2 * g)) : 1;
        if (k <= 0) continue;
        const chaud = (.8 - Math.max(0, v) * .72 + (g - .53) * (1.05 + .95 * clamp01(v))) * Math.min(1, k * 1.4)
          - tiedeur - .6 * lisse(.95, 1.35, v) - (rive < .5 ? .8 * (1 - lisse(-.1, .4, rive + (g - .5) * (.3 + v))) : 0);
        const o = j * gl + i;
        if (chaud > chaleur[o]) chaleur[o] = chaud;
      }
    }
  }
  // La fumée roule au-dessus et prend la place des flammes qui meurent.
  const voile = lisse(IMPACT_FEU + 60, IMPACT_FEU + 380, ms) * (1 - lisse(960, 1290, ms));
  const sommet = -c * (.45 + .75 * lisse(IMPACT_FEU, 1200, ms)), bas = etat.zone.h;
  // Où le feu est passé, la matière reste veinée de braise avant de noircir.
  const veines = lisse(620, 900, ms) * (1 - lisse(940, 1270, ms)), noirci = lisse(420, 760, ms) * (1 - lisse(1000, 1290, ms));
  for (let j = 0, o = 0; j < gh; j += 1) {
    const y = cadre.y + (j + .5) * my, etage = lisse(sommet - c * .35, sommet + c * .7, y) * (1 - lisse(bas - c * .5, bas + c * .1, y));
    for (let i = 0; i < gl; i += 1, o += 1) {
      const p = o * 4, chaud = chaleur[o];
      let s = 0, vif = chaud;
      const x = cadre.x + (i + .5) * mx;
      if (noirci > .01 && y > 0 && y < bas) {
        const sol = lisse(0, .3, Math.min(x, w - x, y, bas - y) / c + (lire(t, x * ech * .9 + 60, y * ech * .9 + 11) - .5) * .5);
        if (sol > 0) {
          const crete = 1 - Math.abs(lire(t, x * ech * 1.15 + 17, y * ech * 1.15 + 71) - .5) * 5.5;
          s = .5 * noirci * sol;
          if (crete > 0) vif = Math.max(chaud, crete ** 1.6 * veines * sol * .66 * lisse(.3, .72, lire(t, x * ech * .8 + ms * .02, y * ech * .8)));
        }
      }
      if (voile * etage > .02) {
        const cote = lisse(-.35, .45, Math.min(x, w - x) / c);
        if (cote > 0) s += (1 - s) * .7 * voile * etage * cote * lisse(.4, .82, lire(t, x * ech * .62 + etat.decalage + ms * .004, y * ech * .62 + ms * .034));
      }
      const q = Math.min(63, Math.max(0, Math.floor(vif * 63))) * 4, f = FLAMMES[q + 3] / 255, alpha = f + s * (1 - f);
      if (alpha < .004) { d[p + 3] = 0; continue; }
      const kf = f / alpha, ks = 1 - kf;
      d[p] = FLAMMES[q] * kf + SUIE[0] * ks; d[p + 1] = FLAMMES[q + 1] * kf + SUIE[1] * ks; d[p + 2] = FLAMMES[q + 2] * kf + SUIE[2] * ks;
      d[p + 3] = alpha * 255;
    }
  }
  etat.pinceau.putImageData(image, 0, 0);
}

/** Une tache étirée : la lumière épouse la zone, plus large que haute. */
function ovale(ctx, rgb, x, y, rx, ry, alpha, durete) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  tache(ctx, rgb, 0, 0, rx, alpha, durete);
  ctx.restore();
}

/** Un éclat filant, étiré dans le sens de sa course. */
function trainee(ctx, x, y, vx, vy, taille, k) {
  ctx.globalAlpha = (1 - k) ** .7; ctx.lineWidth = taille;
  ctx.strokeStyle = k < .3 ? 'rgb(255,246,220)' : k < .65 ? 'rgb(255,186,92)' : 'rgb(238,96,28)';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx, y - vy); ctx.stroke();
}

/** Dessine l'effet à la progression `u` (0 → 1) ; l'origine de `ctx` est le
 * coin haut-gauche de la zone, comme pour `dessinerZone`. */
export function dessinerFeu(ctx, etat, u) {
  const { zone: { w, h }, c, cadre, foyer } = etat, ms = u * SORT_ZONE_ANIMATION_DUREE, dt = ms - IMPACT_FEU;
  const coup = dt < 0 ? 0 : Math.exp(-dt / 95);
  const ardeur = lisse(0, 130, dt) * (1 - lisse(520, 940, dt)) * (.94 + .06 * Math.sin(ms * .045));

  enBasseDefinition(ctx, etat, 'fond', (b) => {
    // La pénombre d'abord : le feu n'en paraît que plus vif.
    const nuit = lisse(0, IMPACT_FEU, ms) * (1 - lisse(780, 1280, ms));
    ovale(b, [8, 3, 4], w / 2, h * .45, w / 2 + c * 1.15, h / 2 + c * 1.05, .62 * nuit)
    ovale(b, [8, 3, 4], w / 2, h * .5, w / 2 + c * .7, h / 2 + c * .7, .4 * nuit);
    b.globalCompositeOperation = 'lighter';
    // Avant le coup, la chaleur se rassemble au foyer.
    const appel = lisse(20, IMPACT_FEU, ms) * (1 - lisse(0, 60, dt));
    ovale(b, HALO, foyer.x, foyer.y, c * (1.5 - .7 * appel), c * (.95 - .4 * appel), .75 * appel);
    // Puis l'incendie éclaire le sol et les cartes voisines.
    ovale(b, HALO, w / 2, h * .6, w / 2 + c * 1.1, h / 2 + c, .42 * ardeur + .4 * coup);
  });

  if (dt > 0) {
    peindreChamp(etat, ms);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(etat.toile, cadre.x, cadre.y, cadre.w, cadre.h);
    // Le même champ, réduit puis étiré : le halo des flammes, sans aucun flou.
    const { lueur } = etat, l = lueur.getContext('2d');
    l.clearRect(0, 0, lueur.width, lueur.height); l.drawImage(etat.toile, 0, 0, lueur.width, lueur.height);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .2;
    ctx.drawImage(lueur, cadre.x, cadre.y, cadre.w, cadre.h);
    // Les fissures de braise : elles se propagent avec le coup, luisent au
    // plus fort de l'incendie, puis refroidissent jusqu'à la fin de l'effet.
    const traces = lisse(0, 90, dt) * (1 - lisse(920, 1280, ms));
    if (traces > .01) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const f of etat.fissures) {
        const avance = clamp01((dt - f.delai) / 320) * (f.points.length - 1);
        if (avance <= 0) continue;
        const entiers = Math.floor(avance), reste = avance - entiers, pulses = .8 + .2 * Math.sin(ms * .02 + f.delai);
        ctx.strokeStyle = 'rgb(255,116,26)'; ctx.lineWidth = 2.4; ctx.globalAlpha = .55 * traces * pulses;
        ctx.beginPath(); ctx.moveTo(f.points[0].x, f.points[0].y);
        for (let i = 1; i <= entiers && i < f.points.length; i++) ctx.lineTo(f.points[i].x, f.points[i].y);
        if (entiers < f.points.length - 1) {
          const p0 = f.points[entiers], p1 = f.points[entiers + 1];
          ctx.lineTo(p0.x + (p1.x - p0.x) * reste, p0.y + (p1.y - p0.y) * reste);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgb(255,214,150)'; ctx.lineWidth = 1; ctx.globalAlpha = .5 * traces * pulses;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  ctx.globalCompositeOperation = 'lighter';
  if (coup > .01) {
    // La déflagration : un cœur blanc, puis une onde brûlante au ras du sol.
    const e = lisse(0, 160, dt);
    ovale(ctx, LUEUR, foyer.x, foyer.y, c * (1 + 1.3 * e), c * (.7 + .6 * e), .85 * coup);
    ovale(ctx, COEUR, foyer.x, foyer.y, c * (.55 + .5 * e), c * (.42 + .3 * e), Math.min(1, 1.2 * coup), .3);
  }
  ctx.lineCap = 'round';
  for (const p of etat.eclats) {
    const age = ms - p.t0, k = age / p.vie; if (k <= 0 || k >= 1) continue;
    const s = age / 1000, v = Math.exp(-3 * s), frein = (1 - v) / 3, vy = p.vy * v + c * 5 * s;
    trainee(ctx, foyer.x + p.vx * frein, foyer.y + p.vy * frein + c * 2.5 * s * s, p.vx * v * .03, vy * .03, p.taille * (1 - .5 * k), k);
  }
  for (const p of etat.braises) {
    const k = (ms - p.t0 - p.retard) / p.vie; if (k <= 0 || k >= 1) continue;
    const onde = Math.sin(k * 8 + p.phase), x = p.x + p.derive * k + onde * c * .06, y = p.y - p.monte * k ** .85;
    const scintille = .7 + .3 * Math.sin(ms * .05 + p.phase * 5);
    tache(ctx, HALO, x, y, p.taille * 4.5, .4 * (1 - k) * scintille);
    trainee(ctx, x, y, (p.derive + Math.cos(k * 8 + p.phase) * c * .4) * .035, -p.monte * .045, p.taille, 1 - (1 - k) * scintille);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
