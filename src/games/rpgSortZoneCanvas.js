/**
 * Le dessin des effets de zone, image par image, sur un canevas.
 *
 * Tout est **fonction du temps** : chaque particule naît avec ses paramètres
 * tirés une fois pour toutes (graine fixe par effet), et sa position, sa
 * taille et sa couleur se calculent à partir de la progression `u` (0 → 1).
 * Pas d'intégration pas à pas : une image peut être redessinée à n'importe
 * quel instant, ce qui permet de suivre l'horloge d'une animation CSS (vitesse
 * ×0,5/×2, pause) et de rester identique d'un rendu à l'autre.
 *
 * Le canevas déborde largement de la zone (`MARGES`) et rien n'y trace de
 * rectangle : les bords de la zone ne se voient jamais, seules les particules,
 * aux contours fondus, dessinent l'effet.
 */

/** Débord du canevas autour de la zone, en fraction de sa taille. */
export const MARGES = Object.freeze({ gauche: .3, droite: .3, haut: .55, bas: .18 });

function graine(texte) {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function hasard(cle) {
  let a = graine(String(cle));
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const lisse = (a, b, v) => { const x = clamp01((v - a) / (b - a)); return x * x * (3 - 2 * x); };
/** Enveloppe : monte de 0 à 1 entre `a` et `b`, redescend entre `c` et `d`. */
export const enveloppe = (u, a, b, c, d) => lisse(a, b, u) * (1 - lisse(c, d, u));
/** Mélange en 16 paliers : l'œil n'y voit rien, et chaque dégradé ne demande
 * que 17 sprites au lieu d'une nouvelle texture par particule et par image. */
const PALIERS = 16;
const melange = (c1, c2, k) => { const q = Math.round(k * PALIERS) / PALIERS; return c1.map((v, i) => Math.round(v + (c2[i] - v) * q)); };

/** Pixels du canevas d'une zone, au plus : l'effet n'a que des contours flous,
 * le surplus d'un écran dense ne se voit pas et coûte à chaque image. */
export const PIXELS_ZONE = 1.6e6;

export function nouvelleToile(w, h) {
  return Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });
}

// ── Sprites : un disque flou par couleur, gardé en cache ─────────────────────
const SPRITES = new Map();
function sprite(rgb, durete = .0) {
  const cle = `${rgb.join(',')}|${durete}`;
  if (SPRITES.has(cle)) return SPRITES.get(cle);
  const taille = 64;
  const toile = nouvelleToile(taille, taille);
  const c = toile.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${rgb},1)`);
  g.addColorStop(Math.max(.05, durete), `rgba(${rgb},.85)`);
  g.addColorStop(.55, `rgba(${rgb},.32)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, taille, taille);
  SPRITES.set(cle, toile);
  return toile;
}
export function tache(ctx, rgb, x, y, rayon, alpha, durete = 0) {
  if (alpha <= .003 || rayon <= .2) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(sprite(rgb, durete), x - rayon, y - rayon, rayon * 2, rayon * 2);
}

// ── Calques et formes peints d'avance ───────────────────────────────────────
// Le flou d'une ombre de canevas est ce qui coûte le plus cher : aucun n'est
// recalculé à chaque image. Les formes lumineuses sont peintes une fois, puis
// posées comme des images.

/** Les grandes taches floues se dessinent au tiers de la définition, puis
 * s'étirent : même rendu, neuf fois moins de pixels. */
const REDUCTION = 3;
export function enBasseDefinition(ctx, etat, nom, dessin) {
  const { width, height } = ctx.canvas;
  const l = Math.ceil(width / REDUCTION), h = Math.ceil(height / REDUCTION);
  const calque = (etat.calques[nom] ??= nouvelleToile(l, h));
  const c = calque.getContext('2d');
  const m = ctx.getTransform();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, l, h);
  c.setTransform(m.a / REDUCTION, 0, 0, m.d / REDUCTION, m.e / REDUCTION, m.f / REDUCTION);
  dessin(c);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.drawImage(calque, 0, 0, l * REDUCTION, h * REDUCTION);
  ctx.restore();
}

const FORMES = new Map();
function forme(cle, w, h, dessin) {
  if (!FORMES.has(cle)) {
    const toile = nouvelleToile(w, h);
    dessin(toile.getContext('2d'));
    FORMES.set(cle, toile);
  }
  return FORMES.get(cle);
}

// ── Préparation : les particules d'un effet, tirées une seule fois ──────────
/**
 * `zone` : { w, h } en px (taille de la zone) ; renvoie un état opaque que
 * `dessinerZone` consomme. Les coordonnées des particules sont en fraction de
 * la zone (0 → 1), le canevas ajoutant ses marges.
 */
export function preparerZone(element, cle, zone) {
  const r = hasard(`${cle}|${element}`);
  const a = (min, max) => min + (max - min) * r();
  const unite = Math.sqrt(zone.w * zone.h);
  const lignes = zone.h > zone.w * 1.6 ? 2 : zone.h > zone.w * .75 ? 2 : 1;
  const bases = Array.from({ length: lignes }, (_, i) => (i + 1) / lignes);
  const etat = { element, zone, unite, bases, p: {}, calques: {} };
  const nb = (n) => Math.round(n * Math.min(1.6, Math.max(.6, (zone.w * zone.h) / 50000)));

  if (element === 'braise') {
    etat.p.flammes = Array.from({ length: nb(280) }, () => {
      const base = bases[Math.floor(r() * bases.length)];
      return { t0: a(0, .64), vie: a(.14, .26), x: a(.02, .98), y: base - a(-.02, .05), vy: a(.55, .95) / lignes,
        taille: a(.08, .16), derive: a(-.04, .04), phase: a(0, 6.28) };
    });
    // Les langues : de hautes flammes qui ondulent, ancrées au sol.
    etat.p.langues = bases.flatMap((base) => Array.from({ length: Math.max(5, Math.round(zone.w / 26)) }, () => ({
      x: a(.03, .97), base, h: a(.45, .85) / bases.length, l: a(.07, .13), t0: a(.02, .2), fin: a(.62, .8), phase: a(0, 6.28), vitesse: a(14, 22),
    })));
    etat.p.fumee = Array.from({ length: nb(36) }, () => ({ t0: a(.2, .75), vie: a(.3, .45), x: a(.1, .9), y: a(.15, .6), taille: a(.12, .22), derive: a(-.08, .08) }));
    etat.p.braises = Array.from({ length: nb(55) }, () => ({ t0: a(.1, .75), vie: a(.25, .45), x: a(0, 1), y: bases[Math.floor(r() * bases.length)] - a(0, .1), vy: a(.6, 1.1), derive: a(-.12, .12), phase: a(0, 6.28), taille: a(.8, 2) }));
  } else if (element === 'neige') {
    // Le gel gagne toute la zone depuis quelques foyers : un voile de givre
    // qui couvre les cartes, parcouru de cristaux en fougère ; des flocons à
    // six branches tourbillonnent au-dessus, puis le givre fond.
    const foyers = Array.from({ length: Math.max(5, Math.round(zone.w * zone.h / 9000)) }, () => ({ x: a(.04, .96), y: a(.05, .96) }));
    const distance = (x, y) => Math.min(...foyers.map((f) => Math.hypot((x - f.x) * zone.w, (y - f.y) * zone.h))) / unite;
    const pas = 7;
    etat.p.voile = [];
    for (let i = 0; i <= pas; i++) for (let j = 0; j <= Math.round(pas * zone.h / zone.w); j++) {
      const x = i / pas + a(-.04, .04), y = j / Math.round(pas * zone.h / zone.w) + a(-.04, .04);
      etat.p.voile.push({ x, y, t0: .06 + distance(x, y) * .22 + a(0, .05), taille: a(.2, .3), teinte: a(0, 1) });
    }
    // Les cristaux : des branches qui poussent et se ramifient.
    etat.p.cristaux = [];
    const pousser = (x, y, angle, longueur, t0, niveau) => {
      const x1 = x + Math.cos(angle) * longueur, y1 = y + Math.sin(angle) * longueur * zone.w / zone.h;
      const duree = .04 + longueur * .5;
      etat.p.cristaux.push({ x, y, x1, y1, t0, duree, niveau });
      if (niveau >= 3) return;
      const n = niveau === 0 ? 4 : 2;
      for (let i = 1; i <= n; i++) {
        const k = i / (n + 1);
        const bx = x + (x1 - x) * k, by = y + (y1 - y) * k, bt = t0 + duree * k;
        pousser(bx, by, angle + (i % 2 ? 1 : -1) * a(.6, 1.05), longueur * a(.3, .5), bt, niveau + 1);
      }
      pousser(x1, y1, angle + a(-.35, .35), longueur * a(.45, .65), t0 + duree, niveau + 1);
    };
    for (const f of foyers) {
      const branches = 5 + Math.round(r() * 2);
      for (let i = 0; i < branches; i++) pousser(f.x, f.y, (i / branches) * 6.28 + a(-.3, .3), a(.08, .15), .05 + distance(f.x, f.y) * 0 + a(0, .12), 0);
    }
    etat.p.scintilles = Array.from({ length: nb(40) }, () => ({ t0: a(.25, .78), vie: a(.08, .18), x: a(0, 1), y: a(0, 1), taille: a(3, 6) }));
    etat.p.flocons = Array.from({ length: nb(46) }, () => ({ t0: a(-.2, .55), vie: a(.4, .6), x: a(-.15, 1.1), y: a(-.45, .55), dx: a(.05, .25), dy: a(.55, 1), taille: a(3.5, 9), spin: a(-4, 4), phase: a(0, 6.28) }));
    etat.p.poudre = Array.from({ length: nb(70) }, () => ({ t0: a(-.1, .65), vie: a(.3, .5), x: a(-.2, 1.1), y: a(-.4, .6), dx: a(.1, .35), dy: a(.6, 1.1), taille: a(.8, 1.8), phase: a(0, 6.28) }));
  } else if (element === 'sable') {
    etat.p.nuages = Array.from({ length: nb(48) }, () => ({ t0: a(0, .55), vie: a(.35, .6), y: a(-.15, 1.12), x: a(-.55, .35), dx: a(.9, 1.6), taille: a(.18, .36), teinte: a(0, 1) }));
    etat.p.grains = Array.from({ length: nb(380) }, () => ({ t0: a(0, .72), vie: a(.12, .3), y: a(-.05, 1.05), x: a(-.3, .2), dx: a(1.1, 1.8), onde: a(.02, .07), phase: a(0, 6.28), taille: a(.7, 2.1), teinte: Math.floor(a(0, 3)) }));
    etat.p.traits = Array.from({ length: nb(22) }, () => ({ t0: a(.05, .7), vie: a(.1, .18), y: a(0, 1), longueur: a(.25, .5) }));
  } else if (element === 'tenebres') {
    etat.p.fumee = Array.from({ length: nb(90) }, () => ({ t0: a(0, .6), vie: a(.3, .5), x: a(.02, .98), y: a(.75, 1.05), vy: a(.35, .8), taille: a(.1, .2), tourne: a(-1, 1), phase: a(0, 6.28) }));
    etat.p.vrilles = Array.from({ length: Math.max(4, Math.round(zone.w / 30)) }, () => ({ x: a(.08, .92), t0: a(.05, .3), h: a(.55, .95), onde: a(.04, .1), phase: a(0, 6.28), epaisseur: a(3, 6) }));
    etat.p.ames = Array.from({ length: nb(46) }, () => ({ t0: a(.1, .6), vie: a(.22, .38), angle: a(0, 6.28), rayon: a(.55, .95), spin: a(1.5, 3.5) * (r() < .5 ? -1 : 1), taille: a(1.5, 3.5) }));
  } else if (element === 'eau') {
    // Une déferlante traverse la zone de gauche à droite ; son front porte
    // l'écume et les embruns, elle laisse des gouttes, des ondes et un voile
    // d'eau qui s'écoule.
    etat.p.crete = { phase: a(0, 6.28), houle: a(.05, .08) };
    etat.p.ecume = Array.from({ length: nb(190) }, () => ({ y: a(-.12, 1.1), retard: a(0, .1), recul: a(0, .4), taille: a(.025, .07), phase: a(0, 6.28), vie: a(.12, .28) }));
    etat.p.embruns = Array.from({ length: nb(110) }, () => ({ y: a(0, 1), t0: a(.1, .55), vie: a(.14, .26), vx: a(.15, .55), vy: a(-.75, -.3), taille: a(.8, 2.4) }));
    etat.p.gouttes = Array.from({ length: nb(60) }, () => ({ t0: a(.4, .78), vie: a(.16, .26), x: a(.03, .97), y: a(.05, .9), longueur: a(.03, .07), taille: a(1, 2) }));
    etat.p.ondes = Array.from({ length: nb(8) }, () => ({ t0: a(.42, .78), vie: a(.18, .3), x: a(.08, .92), y: a(.12, .95), rayon: a(.12, .24) }));
  }
  return etat;
}

// ── Dessin ──────────────────────────────────────────────────────────────────
/** Dessine l'effet à la progression `u` (0 → 1). `ctx` est déjà mis à
 *  l'échelle du pixel ; l'origine est le coin haut-gauche de la ZONE. */
export function dessinerZone(ctx, etat, u) {
  const { zone, unite, bases } = etat;
  const W = zone.w, H = zone.h;
  const X = (v) => v * W, Y = (v) => v * H;
  const age = (p) => (u - p.t0) / p.vie;

  if (etat.element === 'braise') {
    enBasseDefinition(ctx, etat, 'fond', (c) => {
      // Lueur du brasier au sol : elle éclaire la zone sans jamais la border.
      c.globalCompositeOperation = 'lighter';
      for (const base of bases) {
        const e = enveloppe(u, .02, .18, .62, .98);
        tache(c, [255, 110, 30], X(.5), Y(base), Math.max(W, H / bases.length) * .75, .38 * e);
      }
      // Fumée sombre au-dessus des flammes (dessinée dessous).
      c.globalCompositeOperation = 'source-over';
      for (const p of etat.p.fumee) {
        const k = age(p); if (k < 0 || k > 1) continue;
        tache(c, [38, 26, 22], X(p.x + p.derive * k), Y(p.y - .5 * k), unite * p.taille * (1 + 1.6 * k), .32 * Math.sin(Math.PI * k));
      }
    });
    // Les langues de feu, puis les flammèches : du blanc-jaune au cœur,
    // orange puis rouge sombre en s'élevant (mélange additif).
    ctx.globalCompositeOperation = 'lighter';
    for (const l of etat.p.langues) {
      const montee = clamp01((u - l.t0) / .14), fin = 1 - lisse(l.fin - .12, l.fin + .1, u);
      if (montee <= 0 || fin <= 0) continue;
      const vacille = .82 + .18 * Math.sin(u * l.vitesse + l.phase) + .08 * Math.sin(u * l.vitesse * 2.3 + l.phase * 2);
      const hauteur = Y(l.h) * (1 - Math.pow(1 - montee, 3)) * vacille * (.6 + .4 * fin);
      dessinerLangue(ctx, X(l.x), Y(l.base) + 3, X(l.l), hauteur, Math.sin(u * l.vitesse * .7 + l.phase) * X(l.l) * .6, fin);
    }
    enBasseDefinition(ctx, etat, 'flammes', (c) => {
      c.globalCompositeOperation = 'lighter';
      for (const p of etat.p.flammes) {
        const k = age(p); if (k < 0 || k > 1) continue;
        const x = X(p.x + p.derive * k + Math.sin(k * 9 + p.phase) * .02);
        const y = Y(p.y - p.vy * k * .8);
        const taille = unite * p.taille * (1 - .7 * k) * (k < .1 ? .5 + 5 * k : 1);
        const couleur = k < .25 ? melange([255, 248, 210], [255, 176, 64], k / .25) : melange([255, 176, 64], [170, 34, 8], (k - .25) / .75);
        tacheEtiree(c, couleur, x, y, taille * .75, taille * 1.5, (1 - k) * .7);
      }
    });
    for (const p of etat.p.braises) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x + p.derive * k + Math.sin(k * 7 + p.phase) * .03), y = Y(p.y) - p.vy * k * H * .9;
      tache(ctx, [255, 200, 110], x, y, p.taille * 2.4, (1 - k) * .9, .35);
    }
  } else if (etat.element === 'neige') {
    const fonte = 1 - lisse(.78, .98, u);
    enBasseDefinition(ctx, etat, 'fond', (c) => {
      // Souffle froid à l'arrivée.
      c.globalCompositeOperation = 'lighter';
      tache(c, [170, 220, 255], X(.5), Y(.5), unite * .8, .3 * enveloppe(u, 0, .06, .1, .32));
      // Le voile de givre : chaque tache blanchit la zone en arrivant, du
      // foyer vers les bords, et l'ensemble couvre les cartes d'une pellicule
      // glacée bleutée.
      c.globalCompositeOperation = 'source-over';
      for (const p of etat.p.voile) {
        const k = clamp01((u - p.t0) / .12);
        if (k <= 0) continue;
        const couleur = melange([176, 214, 242], [226, 244, 255], p.teinte);
        tache(c, couleur, X(p.x), Y(p.y), unite * p.taille * (.5 + .5 * k), .3 * k * fonte, .45);
      }
    });
    ctx.globalCompositeOperation = 'source-over';
    // Les cristaux en fougère.
    dessinerCristaux(ctx, etat, u, fonte);
    // Les scintillements sur la glace.
    ctx.globalCompositeOperation = 'lighter';
    for (const p of etat.p.scintilles) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const e = Math.sin(Math.PI * k), x = X(p.x), y = Y(p.y), t = p.taille * e;
      ctx.globalAlpha = e * fonte;
      ctx.strokeStyle = 'rgba(240,252,255,.95)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x - t, y); ctx.lineTo(x + t, y); ctx.moveTo(x, y - t); ctx.lineTo(x, y + t); ctx.stroke();
      tache(ctx, [210, 242, 255], x, y, t * 1.3, .6 * e * fonte);
    }
    // La neige : poudre fine et flocons à six branches qui tournent.
    ctx.globalCompositeOperation = 'source-over';
    for (const p of etat.p.poudre) {
      const k = age(p); if (k < 0 || k > 1) continue;
      tache(ctx, [255, 255, 255], X(p.x + p.dx * k + Math.sin(k * 7 + p.phase) * .03), Y(p.y + p.dy * k), p.taille * 2, .85 * Math.sin(Math.PI * k), .5);
    }
    for (const p of etat.p.flocons) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x + p.dx * k + Math.sin(k * 6 + p.phase) * .04), y = Y(p.y + p.dy * k);
      dessinerFlocon(ctx, x, y, p.taille, p.phase + p.spin * k, Math.min(1, Math.sin(Math.PI * k) * 1.6));
    }
  } else if (etat.element === 'sable') {
    ctx.globalCompositeOperation = 'source-over';
    enBasseDefinition(ctx, etat, 'fond', (c) => {
      // Les nuages de poussière roulent dans le sens de la rafale.
      for (const p of etat.p.nuages) {
        const k = age(p); if (k < 0 || k > 1) continue;
        const couleur = melange([214, 170, 104], [168, 118, 62], p.teinte);
        tache(c, couleur, X(p.x + p.dx * k), Y(p.y - .05 * k), unite * p.taille * (1 + .9 * k), .46 * Math.sin(Math.PI * k));
      }
    });
    const teintes = ['rgb(246,214,150)', 'rgb(206,150,84)', 'rgb(255,236,190)'];
    for (const p of etat.p.grains) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x + p.dx * k), y = Y(p.y + Math.sin(k * 10 + p.phase) * p.onde + .04 * k);
      ctx.globalAlpha = Math.sin(Math.PI * k) * .95;
      ctx.fillStyle = teintes[p.teinte];
      // Un grain rapide s'étire : petite traînée dans le sens du vent.
      ctx.fillRect(x - p.taille * 3, y, p.taille * 3.5, p.taille * .8);
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const p of etat.p.traits) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(-.3 + 1.6 * k), y = Y(p.y), l = X(p.longueur);
      const g = ctx.createLinearGradient(x - l, y, x, y);
      g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(1, 'rgba(255,240,205,.55)');
      ctx.globalAlpha = Math.sin(Math.PI * k);
      ctx.strokeStyle = g; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x - l, y); ctx.lineTo(x, y); ctx.stroke();
    }
  } else if (etat.element === 'tenebres') {
    ctx.globalCompositeOperation = 'source-over';
    enBasseDefinition(ctx, etat, 'fond', (c) => {
      // Le puits : une ombre qui s'ouvre au centre de la zone et l'assombrit.
      const ouverture = enveloppe(u, .02, .3, .7, 1);
      tache(c, [6, 0, 14], X(.5), Y(.62), Math.max(W, H) * (.45 + .25 * ouverture), .8 * ouverture);
      for (const p of etat.p.fumee) {
        const k = age(p); if (k < 0 || k > 1) continue;
        const x = X(p.x + Math.sin(k * 5 + p.phase) * .07 * p.tourne), y = Y(p.y - p.vy * k);
        tache(c, melange([30, 6, 52], [70, 26, 120], k), x, y, unite * p.taille * (1 + 1.5 * k), .5 * Math.sin(Math.PI * k));
      }
    });
    // Les vrilles : des traits d'ombre qui ondulent en montant.
    for (const v of etat.p.vrilles) {
      const k = clamp01((u - v.t0) / .25), fin = 1 - lisse(.7, 1, u);
      if (k <= 0 || fin <= 0) continue;
      const segments = 14, haut = v.h * k;
      const px = (a) => X(v.x + Math.sin(a * 9 + v.phase + u * 8) * v.onde * a);
      for (let i = 0; i < segments; i++) {
        const a0 = i / segments, a1 = (i + 1) / segments;
        if (a1 > haut) break;
        ctx.globalAlpha = fin * (1 - a0 * .5);
        dessinerTroncon(ctx, i, segments, v.epaisseur, px(a0), Y(1.02 - a0 * 1.1), px(a1), Y(1.02 - a1 * 1.1));
      }
    }
    // Les âmes aspirées : des lueurs violettes qui spiralent vers le puits.
    ctx.globalCompositeOperation = 'lighter';
    for (const p of etat.p.ames) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const rayon = p.rayon * (1 - k), angle = p.angle + p.spin * k;
      const x = X(.5) + Math.cos(angle) * rayon * W * .7, y = Y(.62) + Math.sin(angle) * rayon * H * .55;
      tache(ctx, [196, 140, 255], x, y, p.taille * 3, Math.sin(Math.PI * k), .3);
    }
    tache(ctx, [150, 80, 255], X(.5), Y(.62), Math.max(W, H) * .25, .35 * enveloppe(u, .45, .6, .62, .8));
  } else if (etat.element === 'eau') {
    const { crete } = etat.p;
    // Position du front : il entre par la gauche, traverse, sort à droite.
    const avance = lisse(.04, .6, u);
    const front = -.35 + 1.75 * avance;
    const corps = enveloppe(u, .04, .14, .55, .86);
    const profil = (y) => front + Math.sin(y * 7 + crete.phase + u * 9) * crete.houle * .6 + Math.sin(y * 17 + crete.phase * 2) * crete.houle * .25;
    if (corps > 0) {
      // Le corps de la vague : un voile bleu-vert qui s'épaissit vers le
      // front, dessiné en bandes pour suivre la crête ondulante.
      ctx.globalCompositeOperation = 'source-over';
      const bandes = 26;
      for (let i = 0; i < bandes; i++) {
        // Les bandes débordent de la zone et s'y fondent en haut et en bas.
        const y0 = -.22 + i * 1.36 / bandes, y1 = y0 + 1.36 / bandes + .004, ym = (y0 + y1) / 2;
        const fondu = lisse(-.22, .06, ym) * (1 - lisse(.94, 1.14, ym));
        const xf = X(profil(ym)), xq = xf - X(.7);
        const g = ctx.createLinearGradient(xq, 0, xf, 0);
        g.addColorStop(0, 'rgba(20,70,120,0)');
        const k = corps * fondu;
        g.addColorStop(.45, `rgba(22,92,150,${.3 * k})`);
        g.addColorStop(.82, `rgba(40,150,200,${.5 * k})`);
        g.addColorStop(.96, `rgba(150,225,245,${.5 * k})`);
        g.addColorStop(1, 'rgba(190,240,255,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(xq, Y(y0), xf - xq + 1, Y(y1) - Y(y0));
      }
      // Reflets : traînées claires qui suivent la vague.
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) {
        const y = (i + .5) / 7, xf = X(profil(y));
        const l = X(.25 + .1 * Math.sin(i * 3.1));
        const g = ctx.createLinearGradient(xf - l, 0, xf, 0);
        g.addColorStop(0, 'rgba(160,230,255,0)'); g.addColorStop(1, 'rgba(200,245,255,.5)');
        ctx.globalAlpha = corps * .5; ctx.strokeStyle = g; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(xf - l, Y(y + .012 * Math.sin(u * 20 + i))); ctx.lineTo(xf - X(.03), Y(y)); ctx.stroke();
      }
    }
    // L'écume roule sur le front.
    ctx.globalCompositeOperation = 'lighter';
    for (const p of etat.p.ecume) {
      const k = (u - .06 - p.retard) / (.6 + p.vie);
      if (k < 0 || k > 1) continue;
      const x = X(profil(p.y) - p.recul * .25), y = Y(p.y + Math.sin(u * 14 + p.phase) * .012);
      const fondu = lisse(-.14, .08, p.y) * (1 - lisse(.92, 1.12, p.y));
      tache(ctx, p.recul < .1 ? [225, 248, 255] : [120, 200, 240], x, y, unite * p.taille, .32 * corps * fondu * Math.sin(Math.PI * k), .3);
    }
    // Les embruns jaillissent du front et retombent.
    ctx.globalCompositeOperation = 'source-over';
    for (const p of etat.p.embruns) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x0 = -.35 + 1.75 * lisse(.04, .6, p.t0);
      const x = X(x0 + p.vx * k * .5), y = Y(p.y + p.vy * k * .6 + .9 * k * k);
      tache(ctx, [228, 248, 255], x, y, p.taille * 2.2, .9 * (1 - k), .5);
    }
    // Après le passage : l'eau ruisselle sur les cartes et forme des ondes.
    for (const p of etat.p.gouttes) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x), y = Y(p.y + .25 * k * k);
      const g = ctx.createLinearGradient(x, y - Y(p.longueur), x, y);
      g.addColorStop(0, 'rgba(200,240,255,0)'); g.addColorStop(1, 'rgba(225,250,255,.9)');
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = g; ctx.lineWidth = p.taille; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - Y(p.longueur)); ctx.lineTo(x, y); ctx.stroke();
    }
    for (const p of etat.p.ondes) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const r = unite * p.rayon * (.2 + .8 * Math.sqrt(k));
      ctx.globalAlpha = .7 * (1 - k);
      ctx.strokeStyle = 'rgba(210,245,255,.9)'; ctx.lineWidth = 1.4 * (1 - k) + .4;
      ctx.beginPath(); ctx.ellipse(X(p.x), Y(p.y), r, r * .42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = .4 * (1 - k);
      ctx.beginPath(); ctx.ellipse(X(p.x), Y(p.y), r * .6, r * .25, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Fond les bords du canevas : tout ce qui approche de son cadre s'efface en
 * douceur, de sorte qu'une lueur ou une fumée plus large que le canevas ne
 * laisse jamais voir d'arête droite. À appeler après le dessin, repère en
 * pixels du canevas (sans transformation).
 */
export function adoucirBords(ctx, largeur, hauteur, frange = .16) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  // Seules les quatre franges sont gommées : le centre n'a rien à fondre.
  ctx.globalCompositeOperation = 'destination-out';
  const fx = largeur * frange, fy = hauteur * frange;
  const gommer = (x0, y0, x1, y1, x, y, w, h) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  };
  gommer(0, 0, fx, 0, 0, 0, fx, hauteur);
  gommer(largeur, 0, largeur - fx, 0, largeur - fx, 0, fx, hauteur);
  gommer(0, 0, 0, fy, 0, 0, largeur, fy);
  gommer(0, hauteur, 0, hauteur - fy, 0, hauteur - fy, largeur, fy);
  ctx.restore();
}

function tacheEtiree(ctx, rgb, x, y, rx, ry, alpha) {
  if (alpha <= .003 || rx <= .2) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(sprite(rgb), x - rx, y - ry, rx * 2, ry * 2);
}

/** Une langue de feu : une goutte renversée qui se tord, cœur clair. Peinte
 * une fois par degré de torsion avec sa lueur, puis étirée à sa taille ; un
 * léger biais rattrape l'écart entre deux degrés. */
const LANGUE = { l: 64, h: 192, marge: 28, degres: 6 };
function dessinerLangue(ctx, bx, by, largeur, hauteur, torsion, alpha) {
  if (hauteur < 2) return;
  const { l, h, marge, degres } = LANGUE;
  const voulue = torsion / largeur;
  const degre = Math.round(voulue / .6 * degres), peinte = degre / degres * .6;
  // Pleine, la langue se pose d'un coup. Quand elle s'éteint, forme et lueur
  // peintes ensemble auraient déjà saturé : on pose alors deux demi-forces.
  const poses = alpha > .97 ? 1 : 2;
  const image = forme(`langue|${degre}|${poses}`, l * 2.2 + marge * 2, h + marge * 2, (c) => {
    const x = l * 1.1 + marge, y = h + marge, t = peinte * l;
    const g = c.createLinearGradient(0, y, 0, y - h);
    g.addColorStop(0, 'rgba(255,246,210,.95)');
    g.addColorStop(.22, 'rgba(255,190,70,.85)');
    g.addColorStop(.55, 'rgba(240,92,20,.55)');
    g.addColorStop(1, 'rgba(150,20,4,0)');
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 / poses;
    c.fillStyle = g;
    c.shadowColor = 'rgba(255,110,20,.8)'; c.shadowBlur = 14;
    c.beginPath();
    c.moveTo(x - l / 2, y);
    c.bezierCurveTo(x - l * .62, y - h * .45, x + t - l * .2, y - h * .7, x + t, y - h);
    c.bezierCurveTo(x + t + l * .1, y - h * .65, x + l * .62, y - h * .4, x + l / 2, y);
    c.closePath();
    c.fill();
  });
  ctx.save();
  ctx.globalAlpha = alpha * .85;
  ctx.translate(bx, by);
  ctx.transform(largeur / l, 0, -(voulue - peinte) * largeur / h, hauteur / h, 0, 0);
  for (let i = 0; i < poses; i++) ctx.drawImage(image, -l * 1.1 - marge, -h - marge);
  ctx.restore();
}

/** Un tronçon de vrille et son halo violet, tourné dans le sens du trait. */
const TRONCON = { long: 40, marge: 22, epaisseur: 9 };
function dessinerTroncon(ctx, i, segments, epaisseur, x0, y0, x1, y1) {
  const { long, marge, epaisseur: e } = TRONCON;
  const a0 = i / segments;
  const image = forme(`troncon|${i}/${segments}`, long + marge * 2, marge * 2, (c) => {
    c.shadowColor = 'rgba(160,90,255,.9)'; c.shadowBlur = 14;
    c.strokeStyle = `rgb(${melange([24, 4, 44], [190, 130, 255], a0).join(',')})`;
    c.lineWidth = e * (1 - a0 * .85); c.lineCap = 'round';
    c.beginPath(); c.moveTo(marge, marge); c.lineTo(marge + long, marge); c.stroke();
  });
  const k = epaisseur / e, l = Math.hypot(x1 - x0, y1 - y0);
  ctx.save();
  ctx.translate(x0, y0); ctx.rotate(Math.atan2(y1 - y0, x1 - x0));
  // Les bouts ronds gardent leur taille : seul le corps du tronçon s'allonge.
  ctx.drawImage(image, 0, 0, marge, marge * 2, -marge * k, -marge * k, marge * k, marge * 2 * k);
  ctx.drawImage(image, marge, 0, long, marge * 2, 0, -marge * k, l, marge * 2 * k);
  ctx.drawImage(image, marge + long, 0, marge, marge * 2, l, -marge * k, marge * k, marge * 2 * k);
  ctx.restore();
}

function traitCristal(c, zone, p, k) {
  c.moveTo(p.x * zone.w, p.y * zone.h);
  c.lineTo((p.x + (p.x1 - p.x) * k) * zone.w, (p.y + (p.y1 - p.y) * k) * zone.h);
}
function styleCristal(c, niveau) {
  c.globalAlpha = .95 - niveau * .16;
  c.strokeStyle = niveau < 2 ? 'rgba(255,255,255,.95)' : 'rgba(225,245,255,.85)';
  c.lineWidth = Math.max(.5, 1.7 - niveau * .38);
}
/** Les cristaux se comptent par milliers. Un cristal qui a fini de pousser ne
 * change plus : il est gravé une fois, avec sa lueur, sur un calque gardé d'une
 * image à l'autre ; seuls ceux qui poussent encore sont redessinés. */
function dessinerCristaux(ctx, etat, u, fonte) {
  const { zone } = etat;
  if (fonte <= 0) return;
  const { width, height } = ctx.canvas;
  // Un retour en arrière de l'horloge repart d'un calque vierge.
  if (!etat.givre || etat.givre.u > u) {
    const toile = etat.givre?.toile ?? nouvelleToile(width, height);
    const c = toile.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, width, height);
    c.setTransform(ctx.getTransform());
    c.lineCap = 'round';
    etat.givre = { toile, u: -1, reste: [...etat.p.cristaux].sort((a, b) => a.t0 + a.duree - b.t0 - b.duree), rang: 0 };
  }
  const { givre } = etat, c = givre.toile.getContext('2d');
  givre.u = u;
  const { reste } = givre;
  const finis = [[], [], [], []], poussent = [[], [], [], []];
  while (givre.rang < reste.length && reste[givre.rang].t0 + reste[givre.rang].duree <= u) { const p = reste[givre.rang++]; finis[p.niveau].push(p); }
  for (let i = givre.rang; i < reste.length; i++) if (u > reste[i].t0) poussent[reste[i].niveau].push(reste[i]);
  const tracer = (cible, lots, avancement, alpha = 1) => lots.forEach((lot, niveau) => {
    if (!lot.length) return;
    styleCristal(cible, niveau);
    cible.globalAlpha *= alpha;
    cible.beginPath();
    for (const p of lot) traitCristal(cible, zone, p, avancement(p));
    cible.stroke();
  });
  if (finis.some((lot) => lot.length)) {
    // La lueur de toute la fournée, en un seul flou à demi-définition.
    const l = Math.ceil(width / 2), h = Math.ceil(height / 2);
    const [net, flou] = (etat.calques.lueurs ??= [nouvelleToile(l, h), nouvelleToile(l, h)]).map((toile) => toile.getContext('2d'));
    for (const b of [net, flou]) { b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, l, h); }
    const m = ctx.getTransform();
    net.setTransform(m.a / 2, 0, 0, m.d / 2, m.e / 2, m.f / 2);
    net.lineCap = 'round';
    tracer(net, finis, () => 1);
    flou.shadowColor = 'rgba(190,235,255,.9)'; flou.shadowBlur = 2;
    flou.drawImage(net.canvas, 0, 0);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    c.drawImage(flou.canvas, 0, 0, l * 2, h * 2);
    c.restore();
    tracer(c, finis, () => 1);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = fonte;
  ctx.drawImage(givre.toile, 0, 0);
  ctx.restore();
  ctx.save();
  ctx.lineCap = 'round';
  tracer(ctx, poussent, (p) => (u - p.t0) / p.duree, fonte);
  ctx.restore();
}

/** Un flocon à six branches, chacune garnie de deux paires de barbes. */
const FLOCON = 27;
function dessinerFlocon(ctx, x, y, rayon, angle, alpha) {
  if (alpha <= .01) return;
  const marge = 12, cote = (FLOCON + marge) * 2;
  const image = forme('flocon', cote, cote, (c) => {
    c.translate(cote / 2, cote / 2);
    c.strokeStyle = 'rgba(255,255,255,.98)';
    c.lineWidth = FLOCON * .15;
    c.lineCap = 'round';
    c.shadowColor = 'rgba(160,220,255,.95)'; c.shadowBlur = 9;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const co = Math.cos(i * Math.PI / 3), s = Math.sin(i * Math.PI / 3);
      const P = (px, py) => [px * co - py * s, px * s + py * co];
      c.moveTo(0, 0); c.lineTo(...P(FLOCON, 0));
      for (const [d, l] of [[.42, .34], [.7, .22]]) {
        const base = P(FLOCON * d, 0);
        c.moveTo(...base); c.lineTo(...P(FLOCON * (d + l * .7), FLOCON * l));
        c.moveTo(...base); c.lineTo(...P(FLOCON * (d + l * .7), -FLOCON * l));
      }
    }
    c.stroke();
  });
  const k = rayon / FLOCON;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(k, k);
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, -cote / 2, -cote / 2);
  ctx.restore();
}
