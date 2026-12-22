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
const melange = (c1, c2, k) => c1.map((v, i) => Math.round(v + (c2[i] - v) * k));

// ── Sprites : un disque flou par couleur, gardé en cache ─────────────────────
const SPRITES = new Map();
function sprite(rgb, durete = .0) {
  const cle = `${rgb.join(',')}|${durete}`;
  if (SPRITES.has(cle)) return SPRITES.get(cle);
  const taille = 64;
  const toile = typeof OffscreenCanvas !== 'undefined'
    ? new OffscreenCanvas(taille, taille)
    : Object.assign(document.createElement('canvas'), { width: taille, height: taille });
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
  const etat = { element, zone, unite, bases, p: {} };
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
    // Lueur du brasier au sol : elle éclaire la zone sans jamais la border.
    ctx.globalCompositeOperation = 'lighter';
    for (const base of bases) {
      const e = enveloppe(u, .02, .18, .62, .98);
      tache(ctx, [255, 110, 30], X(.5), Y(base), Math.max(W, H / bases.length) * .75, .38 * e);
    }
    // Fumée sombre au-dessus des flammes (dessinée dessous).
    ctx.globalCompositeOperation = 'source-over';
    for (const p of etat.p.fumee) {
      const k = age(p); if (k < 0 || k > 1) continue;
      tache(ctx, [38, 26, 22], X(p.x + p.derive * k), Y(p.y - .5 * k), unite * p.taille * (1 + 1.6 * k), .32 * Math.sin(Math.PI * k));
    }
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
    for (const p of etat.p.flammes) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x + p.derive * k + Math.sin(k * 9 + p.phase) * .02);
      const y = Y(p.y - p.vy * k * .8);
      const taille = unite * p.taille * (1 - .7 * k) * (k < .1 ? .5 + 5 * k : 1);
      const couleur = k < .25 ? melange([255, 248, 210], [255, 176, 64], k / .25) : melange([255, 176, 64], [170, 34, 8], (k - .25) / .75);
      tacheEtiree(ctx, couleur, x, y, taille * .75, taille * 1.5, (1 - k) * .7);
    }
    for (const p of etat.p.braises) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x + p.derive * k + Math.sin(k * 7 + p.phase) * .03), y = Y(p.y) - p.vy * k * H * .9;
      tache(ctx, [255, 200, 110], x, y, p.taille * 2.4, (1 - k) * .9, .35);
    }
  } else if (etat.element === 'neige') {
    const fonte = 1 - lisse(.78, .98, u);
    // Souffle froid à l'arrivée.
    ctx.globalCompositeOperation = 'lighter';
    tache(ctx, [170, 220, 255], X(.5), Y(.5), unite * .8, .3 * enveloppe(u, 0, .06, .1, .32));
    // Le voile de givre : chaque tache blanchit la zone en arrivant, du
    // foyer vers les bords, et l'ensemble couvre les cartes d'une pellicule
    // glacée bleutée.
    ctx.globalCompositeOperation = 'source-over';
    for (const p of etat.p.voile) {
      const k = clamp01((u - p.t0) / .12);
      if (k <= 0) continue;
      const couleur = melange([176, 214, 242], [226, 244, 255], p.teinte);
      tache(ctx, couleur, X(p.x), Y(p.y), unite * p.taille * (.5 + .5 * k), .3 * k * fonte, .45);
    }
    // Les cristaux en fougère.
    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(190,235,255,.9)'; ctx.shadowBlur = 4;
    for (const c of etat.p.cristaux) {
      const k = clamp01((u - c.t0) / c.duree);
      if (k <= 0) continue;
      ctx.globalAlpha = (.95 - c.niveau * .16) * fonte;
      ctx.strokeStyle = c.niveau < 2 ? 'rgba(255,255,255,.95)' : 'rgba(225,245,255,.85)';
      ctx.lineWidth = Math.max(.5, 1.7 - c.niveau * .38);
      ctx.beginPath(); ctx.moveTo(X(c.x), Y(c.y)); ctx.lineTo(X(c.x + (c.x1 - c.x) * k), Y(c.y + (c.y1 - c.y) * k)); ctx.stroke();
    }
    ctx.restore();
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
    // Les nuages de poussière roulent dans le sens de la rafale.
    for (const p of etat.p.nuages) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const couleur = melange([214, 170, 104], [168, 118, 62], p.teinte);
      tache(ctx, couleur, X(p.x + p.dx * k), Y(p.y - .05 * k), unite * p.taille * (1 + .9 * k), .46 * Math.sin(Math.PI * k));
    }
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
    // Le puits : une ombre qui s'ouvre au centre de la zone et l'assombrit.
    const ouverture = enveloppe(u, .02, .3, .7, 1);
    tache(ctx, [6, 0, 14], X(.5), Y(.62), Math.max(W, H) * (.45 + .25 * ouverture), .8 * ouverture);
    for (const p of etat.p.fumee) {
      const k = age(p); if (k < 0 || k > 1) continue;
      const x = X(p.x + Math.sin(k * 5 + p.phase) * .07 * p.tourne), y = Y(p.y - p.vy * k);
      tache(ctx, melange([30, 6, 52], [70, 26, 120], k), x, y, unite * p.taille * (1 + 1.5 * k), .5 * Math.sin(Math.PI * k));
    }
    // Les vrilles : des traits d'ombre qui ondulent en montant.
    for (const v of etat.p.vrilles) {
      const k = clamp01((u - v.t0) / .25), fin = 1 - lisse(.7, 1, u);
      if (k <= 0 || fin <= 0) continue;
      const segments = 14, haut = v.h * k;
      ctx.save();
      ctx.shadowColor = 'rgba(160,90,255,.9)'; ctx.shadowBlur = 10;
      for (let i = 0; i < segments; i++) {
        const a0 = i / segments, a1 = (i + 1) / segments;
        if (a1 > haut) break;
        const px = (a) => X(v.x + Math.sin(a * 9 + v.phase + u * 8) * v.onde * a);
        ctx.globalAlpha = fin * (1 - a0 * .5);
        ctx.strokeStyle = `rgb(${melange([24, 4, 44], [190, 130, 255], a0).join(',')})`;
        ctx.lineWidth = v.epaisseur * (1 - a0 * .85);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px(a0), Y(1.02 - a0 * 1.1)); ctx.lineTo(px(a1), Y(1.02 - a1 * 1.1)); ctx.stroke();
      }
      ctx.restore();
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
  ctx.globalCompositeOperation = 'destination-in';
  const fx = largeur * frange, fy = hauteur * frange;
  const gx = ctx.createLinearGradient(0, 0, largeur, 0);
  gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(fx / largeur, 'rgba(0,0,0,1)');
  gx.addColorStop(1 - fx / largeur, 'rgba(0,0,0,1)'); gx.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gx; ctx.fillRect(0, 0, largeur, hauteur);
  const gy = ctx.createLinearGradient(0, 0, 0, hauteur);
  gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(fy / hauteur, 'rgba(0,0,0,1)');
  gy.addColorStop(1 - fy / hauteur, 'rgba(0,0,0,1)'); gy.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gy; ctx.fillRect(0, 0, largeur, hauteur);
  ctx.restore();
}

function tacheEtiree(ctx, rgb, x, y, rx, ry, alpha) {
  if (alpha <= .003 || rx <= .2) return;
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.drawImage(sprite(rgb), x - rx, y - ry, rx * 2, ry * 2);
}

/** Une langue de feu : une goutte renversée qui se tord, cœur clair. */
function dessinerLangue(ctx, bx, by, largeur, hauteur, torsion, alpha) {
  if (hauteur < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha * .85;
  const g = ctx.createLinearGradient(0, by, 0, by - hauteur);
  g.addColorStop(0, 'rgba(255,246,210,.95)');
  g.addColorStop(.22, 'rgba(255,190,70,.85)');
  g.addColorStop(.55, 'rgba(240,92,20,.55)');
  g.addColorStop(1, 'rgba(150,20,4,0)');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(255,110,20,.8)'; ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(bx - largeur / 2, by);
  ctx.bezierCurveTo(bx - largeur * .62, by - hauteur * .45, bx + torsion - largeur * .2, by - hauteur * .7, bx + torsion, by - hauteur);
  ctx.bezierCurveTo(bx + torsion + largeur * .1, by - hauteur * .65, bx + largeur * .62, by - hauteur * .4, bx + largeur / 2, by);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Un flocon à six branches, chacune garnie de deux paires de barbes. */
function dessinerFlocon(ctx, x, y, rayon, angle, alpha) {
  if (alpha <= .01) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(255,255,255,.98)';
  ctx.lineWidth = Math.max(.7, rayon * .14);
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(160,220,255,.95)'; ctx.shadowBlur = 3;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const c = Math.cos(i * Math.PI / 3), s = Math.sin(i * Math.PI / 3);
    const P = (px, py) => [px * c - py * s, px * s + py * c];
    const bout = P(rayon, 0); ctx.moveTo(0, 0); ctx.lineTo(...bout);
    for (const [d, l] of [[.42, .34], [.7, .22]]) {
      const base = P(rayon * d, 0);
      ctx.moveTo(...base); ctx.lineTo(...P(rayon * (d + l * .7), rayon * l));
      ctx.moveTo(...base); ctx.lineTo(...P(rayon * (d + l * .7), -rayon * l));
    }
  }
  ctx.stroke();
  ctx.restore();
}
