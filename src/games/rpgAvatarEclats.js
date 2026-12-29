/** Destruction de l'avatar du perdant — géométrie et dessin, sans DOM.
 *
 * Le portrait ne se découpe plus en grille : il se fend comme une plaque
 * frappée. Un point d'impact, légèrement décentré, lance des fissures
 * rayonnantes recoupées par trois anneaux ; chaque cellule devient un éclat
 * irrégulier qui porte sa part du portrait et de son filet doré. Le cadre est
 * le rectangle aux coins arrondis de la table, quel que soit son format.
 *
 * Déroulé, en fraction de `DUREE_ECLATEMENT_MAX` :
 *  - 0 → FISSURE      les fissures courent depuis l'impact, la lumière fuit
 *                     par les fentes, le portrait s'assombrit et tremble ;
 *  - FISSURE          rupture : éclair, onde de choc, les éclats partent ;
 *  - FISSURE → .85    chaque éclat vole, tourne, se consume par les bords et
 *                     s'effrite en braises ; une fumée sombre monte ;
 *  - .85 → 1          les dernières braises s'éteignent.
 *
 * Tout est DÉTERMINISTE (hachage entier) : même dessin au serveur, au client
 * et dans les tests, et l'avatar ne « danse » pas d'un rendu à l'autre. Aucun
 * fichier image nouveau : chaque éclat dessine une part du portrait déjà livré.
 *
 * Les polygones sont exprimés en demi-côtés du cadre (±1 sur chaque axe),
 * centre à l'origine, y vers le bas.
 */

/** La durée de la destruction, réplique non comprise. La page la publie en
 *  `--rpg-eclat-maxi` : l'écran de fin et l'extension du plateau l'attendent. */
export const DUREE_ECLATEMENT_MAX = 2200;

/** Le temps de la réplique, AVANT la destruction : l'avatar parle encore debout.
 * Court par construction — une phrase de quelques mots se lit en une seconde et
 * demie, et la fin de duel ne doit pas s'éterniser. La page publie cette durée
 * en `--rpg-replique-delai` pour que la feuille retarde le masque du médaillon,
 * l'atténuation du camp perdant et l'ouverture du bilan d'autant. */
export const DUREE_REPLIQUE = 1600;

/** Fin des fissures, instant de la rupture (fraction de la durée). */
export const FISSURE = 0.2;

/** Débord du canevas autour du portrait, en fois son plus grand côté, de chaque côté. */
export const MARGE_TOILE = 1.25;

const RAYONS = 11;
const ANNEAUX = [0.32, 0.72, 1.8];
const IMPACT = Object.freeze({ x: 0.16, y: -0.1 });

/** Un nombre pseudo-aléatoire stable dans [0, 1[ pour deux entiers et un grain. */
export function hasard(a, b, grain) {
  let h = Math.imul(a + 1, 0x9e3779b1)
    ^ Math.imul(b + 1, 0x85ebca6b)
    ^ Math.imul(grain + 1, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const point = (x, y) => ({ x, y });
const centroide = (poly) => {
  let x = 0; let y = 0;
  for (const p of poly) { x += p.x; y += p.y; }
  return point(x / poly.length, y / poly.length);
};

/** Les éclats : polygones irréguliers entre deux fissures et deux anneaux. */
export function creerFracture() {
  // Les fissures : angles réguliers, perturbés, et des anneaux bosselés.
  const angles = Array.from({ length: RAYONS }, (_, i) => (i / RAYONS) * Math.PI * 2 + (hasard(i, 0, 1) - 0.5) * 0.42);
  const sommet = (i, k) => {
    const n = ((i % RAYONS) + RAYONS) % RAYONS;
    const a = angles[n] + (hasard(n, k, 2) - 0.5) * 0.16;
    const r = ANNEAUX[k] * (0.84 + hasard(n, k, 3) * 0.32);
    return { cle: n * 8 + k + 1, ...point(IMPACT.x + Math.cos(a) * r, IMPACT.y + Math.sin(a) * r) };
  };
  const centre = { cle: 0, ...point(IMPACT.x, IMPACT.y) };
  // Une fissure n'est jamais droite : chaque bord reçoit deux crans, tirés
  // d'après ses deux extrémités, donc identiques pour les deux éclats voisins.
  const bord = (a, b) => {
    const [p, q] = a.cle < b.cle ? [a, b] : [b, a];
    const dx = q.x - p.x; const dy = q.y - p.y;
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l; const ny = dx / l;
    const crans = [1, 2].map((g) => {
      const t = g / 3 + (hasard(p.cle, q.cle, 20 + g) - 0.5) * 0.12;
      const o = (hasard(p.cle, q.cle, 30 + g) - 0.5) * l * 0.22;
      return point(p.x + dx * t + nx * o, p.y + dy * t + ny * o);
    });
    return a === p ? crans : crans.reverse();
  };
  const contour = (sommets) => sommets.flatMap((v, j) => [point(v.x, v.y), ...bord(v, sommets[(j + 1) % sommets.length])]);
  const eclats = [];
  for (let i = 0; i < RAYONS; i += 1) {
    for (let k = 0; k < ANNEAUX.length; k += 1) {
      const sommets = k === 0
        ? [centre, sommet(i, 0), sommet(i + 1, 0)]
        : [sommet(i, k - 1), sommet(i, k), sommet(i + 1, k), sommet(i + 1, k - 1)];
      const poly = contour(sommets);
      const c = centroide(poly);
      // Les cellules entièrement hors du cadre n'ont rien à briser.
      if (poly.every((p) => Math.abs(p.x) > 1 || Math.abs(p.y) > 1)) continue;
      const id = eclats.length;
      const h = (g) => hasard(i, k, 10 + g);
      const dx = c.x - IMPACT.x; const dy = c.y - IMPACT.y;
      const d = Math.hypot(dx, dy) || 1;
      // Plus l'éclat est près de l'impact, plus il part vite.
      const vitesse = 1.5 + (1.4 - Math.min(1.3, d)) * 1.1 + h(1) * 0.9;
      eclats.push({
        id,
        poly,
        centre: c,
        vx: (dx / d) * vitesse + (h(2) - 0.5) * 0.5,
        vy: (dy / d) * vitesse * 0.85 - 0.7 - h(3) * 0.5,
        spin: (h(4) - 0.5) * 9,
        // Instant où l'éclat commence à se consumer, et sa fin.
        brule: FISSURE + 0.08 + h(5) * 0.22,
        fin: FISSURE + 0.42 + h(6) * 0.24,
        // L'ordre d'apparition de sa fissure, du centre vers le bord.
        fente: Math.min(1, d / 1.9),
      });
    }
  }
  return eclats;
}

/** Calculés une seule fois au chargement du module. */
export const ECLATS_AVATAR = Object.freeze(creerFracture());
export const NOMBRE_ECLATS = ECLATS_AVATAR.length;

/** Gravité, en rayons par seconde². Le canevas est vu de face : les éclats
 *  retombent vers le bas de l'écran en s'écartant. */
const GRAVITE = 7.5;

/** Position et rotation d'un éclat `s` secondes après la rupture. */
export function etatEclat(eclat, s) {
  const t = Math.max(0, s);
  return {
    x: eclat.vx * t,
    y: eclat.vy * t + 0.5 * GRAVITE * t * t,
    rotation: eclat.spin * t * (1 - Math.min(0.4, t * 0.2)),
  };
}

/** Braises, fumée : particules fixées une fois pour toutes. */
function creerBraises() {
  return Array.from({ length: 220 }, (_, n) => {
    const eclat = ECLATS_AVATAR[n % NOMBRE_ECLATS];
    const h = (g) => hasard(n, 7, g);
    const naissance = eclat.brule + (eclat.fin - eclat.brule) * h(1);
    return {
      eclat,
      naissance,
      vie: Math.min(0.18 + h(2) * 0.3, 1 - naissance),
      ox: (h(3) - 0.5) * 0.35,
      oy: (h(4) - 0.5) * 0.35,
      vx: (h(5) - 0.5) * 0.9,
      vy: -0.8 - h(6) * 1.4,
      taille: 0.02 + h(7) * 0.035,
      teinte: h(8),
    };
  });
}
function creerFumee() {
  return Array.from({ length: 16 }, (_, n) => {
    const h = (g) => hasard(n, 9, g);
    return {
      naissance: FISSURE + h(1) * 0.32,
      vie: 0.45 + h(2) * 0.35,
      x: (h(3) - 0.5) * 1.3,
      y: (h(4) - 0.4) * 0.9,
      vx: (h(5) - 0.5) * 0.4,
      vy: -0.35 - h(6) * 0.4,
      taille: 0.4 + h(7) * 0.45,
    };
  });
}
export const BRAISES = Object.freeze(creerBraises());
export const FUMEE = Object.freeze(creerFumee());

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lisse = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function tracerPoly(ctx, poly, rx, ry) {
  ctx.beginPath();
  poly.forEach((p, i) => (i ? ctx.lineTo(p.x * rx, p.y * ry) : ctx.moveTo(p.x * rx, p.y * ry)));
  ctx.closePath();
}

/** Le cadre du portrait : un rectangle aux coins arrondis, comme sur la table. */
function tracerCadre(ctx, rx, ry, coin) {
  const c = Math.max(0, Math.min(coin, rx, ry));
  ctx.beginPath();
  ctx.moveTo(-rx + c, -ry);
  ctx.arcTo(rx, -ry, rx, ry, c);
  ctx.arcTo(rx, ry, -rx, ry, c);
  ctx.arcTo(-rx, ry, -rx, -ry, c);
  ctx.arcTo(-rx, -ry, rx, -ry, c);
  ctx.closePath();
}

/** Le portrait, recadré comme `object-fit: cover`, dans le repère courant. */
function dessinerPortrait(ctx, image, rx, ry) {
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(-rx, -ry, 2 * rx, 2 * ry);
  if (!image?.complete || !image.naturalWidth) return;
  const iw = image.naturalWidth; const ih = image.naturalHeight || iw;
  const echelle = Math.max((2 * rx) / iw, (2 * ry) / ih);
  const sw = (2 * rx) / echelle; const sh = (2 * ry) / echelle;
  ctx.drawImage(image, (iw - sw) / 2, (ih - sh) / 2, sw, sh, -rx, -ry, 2 * rx, 2 * ry);
}

/**
 * Dessine l'image `u` (0 → 1) de la destruction. Le repère est déjà centré
 * sur le portrait ; `rx` et `ry` sont ses demi-largeur et demi-hauteur en
 * pixels CSS, `coin` le rayon de ses coins. Les éclats se déplacent en unités
 * de `R`, la plus petite des deux : le vol garde la même allure quel que soit
 * le format du cadre.
 */
export function dessinerDestruction(ctx, image, rx, ry, u, { coin = 6, dureeS = DUREE_ECLATEMENT_MAX / 1000 } = {}) {
  const R = Math.min(rx, ry);
  const sRupture = (u - FISSURE) * dureeS;
  const ix = IMPACT.x * rx; const iy = IMPACT.y * ry;

  if (u < FISSURE) {
    // 1. Les fissures. Le portrait tremble de plus en plus fort et s'assombrit.
    const p = u / FISSURE;
    const tremble = R * 0.035 * p * p;
    ctx.save();
    ctx.translate(Math.sin(u * 310) * tremble, Math.cos(u * 270) * tremble);
    tracerCadre(ctx, rx, ry, coin); ctx.clip();
    dessinerPortrait(ctx, image, rx, ry);
    ctx.fillStyle = `rgba(20, 6, 2, ${0.35 * p})`;
    ctx.fillRect(-rx, -ry, 2 * rx, 2 * ry);
    // La lumière qui fuit par l'impact.
    const lueur = ctx.createRadialGradient(ix, iy, 0, ix, iy, R * (0.3 + p * 1.2));
    lueur.addColorStop(0, `rgba(255, 236, 170, ${0.75 * p})`);
    lueur.addColorStop(0.4, `rgba(255, 140, 40, ${0.35 * p})`);
    lueur.addColorStop(1, 'rgba(255, 110, 30, 0)');
    ctx.fillStyle = lueur;
    ctx.fillRect(-rx, -ry, 2 * rx, 2 * ry);
    // Les fentes : chaque bord d'éclat apparaît selon sa distance à l'impact.
    for (const eclat of ECLATS_AVATAR) {
      const ouverture = lisse(eclat.fente * 0.7, eclat.fente * 0.7 + 0.35, p);
      if (ouverture <= 0) continue;
      tracerPoly(ctx, eclat.poly, rx, ry);
      ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(255, 120, 30, ${0.45 * ouverture})`;
      ctx.lineWidth = R * 0.07;
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 244, 205, ${ouverture})`;
      ctx.lineWidth = R * 0.018;
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 2. La rupture : éclair et onde de choc.
  const flash = 1 - lisse(0, 0.22, u - FISSURE);
  if (flash > 0) {
    const g = ctx.createRadialGradient(ix, iy, 0, 0, 0, R * 2.4);
    g.addColorStop(0, `rgba(255, 250, 225, ${0.95 * flash})`);
    g.addColorStop(0.3, `rgba(255, 190, 90, ${0.55 * flash})`);
    g.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-R * 2.6, -R * 2.6, R * 5.2, R * 5.2);
  }
  const onde = lisse(0, 0.3, u - FISSURE);
  if (onde > 0 && onde < 1) {
    ctx.beginPath();
    ctx.ellipse(ix, iy, R * (0.9 + onde * 1.8), R * (0.8 + onde * 1.4), 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 214, 150, ${0.7 * (1 - onde)})`;
    ctx.lineWidth = R * 0.06 * (1 - onde) + 1;
    ctx.stroke();
  }

  // 3. La fumée, derrière les éclats.
  for (const f of FUMEE) {
    const v = (u - f.naissance) / f.vie;
    if (v <= 0 || v >= 1) continue;
    const s = v * f.vie * dureeS;
    const x = (f.x + f.vx * s) * R; const y = (f.y + f.vy * s) * R;
    const taille = R * f.taille * (0.6 + v * 1.4);
    const a = 0.32 * Math.sin(Math.PI * v);
    const g = ctx.createRadialGradient(x, y, 0, x, y, taille);
    g.addColorStop(0, `rgba(58, 48, 42, ${a})`);
    g.addColorStop(1, 'rgba(58, 48, 42, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - taille, y - taille, taille * 2, taille * 2);
  }

  // 4. Les éclats : ils volent, se consument par les bords, puis s'effritent.
  for (const eclat of ECLATS_AVATAR) {
    if (u >= eclat.fin) continue;
    const e = etatEclat(eclat, sRupture);
    const combustion = lisse(eclat.brule, eclat.fin, u);
    const reste = 1 - lisse(eclat.fin - 0.1, eclat.fin, u);
    const echelle = 1 - combustion * 0.35;
    const cx = eclat.centre.x * rx; const cy = eclat.centre.y * ry;
    ctx.save();
    ctx.globalAlpha = reste;
    ctx.translate(cx + e.x * R, cy + e.y * R);
    ctx.rotate(e.rotation);
    ctx.scale(echelle, echelle);
    ctx.translate(-cx, -cy);
    tracerPoly(ctx, eclat.poly, rx, ry);
    ctx.save();
    ctx.clip();
    tracerCadre(ctx, rx, ry, coin); ctx.clip();
    dessinerPortrait(ctx, image, rx, ry);
    // Sa part du filet doré du cadre, pour les éclats du bord.
    tracerCadre(ctx, rx, ry, coin);
    ctx.strokeStyle = '#b9924f'; ctx.lineWidth = 2.5; ctx.stroke();
    // L'éclat noircit en brûlant.
    ctx.fillStyle = `rgba(22, 9, 4, ${0.12 + combustion * 0.8})`;
    ctx.fillRect(-rx * 1.5, -ry * 1.5, rx * 3, ry * 3);
    // Le bord incandescent, tracé dans la découpe : il ronge l'éclat de
    // l'extérieur vers l'intérieur à mesure qu'il se consume.
    tracerPoly(ctx, eclat.poly, rx, ry);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = `rgba(255, ${Math.round(150 - combustion * 70)}, 40, ${0.6 + combustion * 0.4})`;
    ctx.lineWidth = R * (0.05 + combustion * 0.16) / echelle;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 236, 190, ${0.5 * (1 - combustion)})`;
    ctx.lineWidth = R * 0.016 / echelle;
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // 5. Les braises, au-dessus de tout : elles naissent des éclats qui brûlent
  //    et montent en vacillant.
  ctx.globalCompositeOperation = 'lighter';
  for (const b of BRAISES) {
    const v = (u - b.naissance) / b.vie;
    if (v <= 0 || v >= 1) continue;
    const e = etatEclat(b.eclat, (b.naissance - FISSURE) * dureeS);
    const s = v * b.vie * dureeS;
    const x = b.eclat.centre.x * rx + (e.x + b.ox + b.vx * s + Math.sin(s * 9 + b.teinte * 6) * 0.04) * R;
    const y = b.eclat.centre.y * ry + (e.y + b.oy + b.vy * s) * R;
    const vacille = 0.65 + 0.35 * Math.sin(s * 40 + b.teinte * 20);
    const a = (1 - v) * vacille;
    const taille = R * b.taille * (1 - v * 0.5);
    ctx.fillStyle = b.teinte > 0.7
      ? `rgba(255, 238, 190, ${a})`
      : `rgba(255, ${Math.round(120 + b.teinte * 90)}, 40, ${a})`;
    ctx.beginPath(); ctx.arc(x, y, taille, 0, Math.PI * 2); ctx.fill();
    // Un halo léger autour de chaque braise.
    ctx.fillStyle = `rgba(255, 120, 30, ${a * 0.18})`;
    ctx.beginPath(); ctx.arc(x, y, taille * 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}
