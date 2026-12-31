/**
 * Le tonnerre, commun à toutes les cartes de foudre. Il a deux formes :
 *  - la déflagration (Ours, Marteau du tonnerre) : la foudre tombe sur un
 *    épicentre, puis court sur la table jusqu'aux créatures atteintes ;
 *  - l'orage (Éclair du marteau, Maître du marteau, Tempêtes) : un éclair
 *    tombe du ciel sur chaque créature atteinte.
 * Géométrie et dessin, sans React ni règle de jeu.
 *
 * Comme les effets de zone, tout est fonction du temps : les tracés sont tirés
 * une fois (graine fixe par effet) et chaque image se calcule depuis `ms`.
 */
import { cardById } from './rpgCards.js';
import { enBasseDefinition, hasard, lisse, clamp01, nouvelleToile, tache } from './rpgSortZoneCanvas.js';

export const DUREE_TONNERRE = 1300;
/** L'instant où les victimes tressaillent (28 % de `rpg-foudre-secousse`). */
export const IMPACT_TONNERRE = 266;

export const estTonnerre = (animation) => animation?.type === 'foudre-activation' && Boolean(animation.epicentre);

const boite = (r, id) => ({ entityId: id, left: r.left, top: r.top, width: r.width, height: r.height });

/** Un effet par déflagration ; `rectDe` rend la case relevée avant l'action,
 * qui reste valable pour une créature morte ou un porteur disparu. */
export function tonnerresVisuels(animations, rectDe, cartes = []) {
  return (animations ?? []).filter(estTonnerre).flatMap((animation) => {
    const epicentre = rectDe(animation.epicentre);
    if (!epicentre) return [];
    const cibles = (animation.cibles ?? []).filter((id) => id !== animation.epicentre)
      .flatMap((id) => { const r = rectDe(id); return r ? [boite(r, id)] : []; });
    const surCible = (animation.cibles ?? []).includes(animation.epicentre);
    const element = cardById(animation.sourceCarteId)?.element;
    const teinte = element === 'braise' ? { braise: true } : element === 'tenebres' ? { tenebres: true } : element === 'sable' ? { sable: true } : {};
    return [{ id: animation.id, frappes: [{ ...boite(epicentre, animation.epicentre), brandi: !surCible, ...teinte }], cibles, cartes: cartes.map((r) => boite(r)) }];
  });
}

/** La Tempête mêle le feu et la glace, lancée en sort ou par son porteur :
 * elle brûle notre moitié de table et foudroie à froid celle d'en face. */
const TEMPETE = 'tempete-de-foudre-et-de-givre';
export const victimesTempete = (animations) => new Set((animations ?? []).filter((animation) => animation.type === 'tempete-foudre'
  || (animation.type === 'foudre-activation' && cardById(animation.sourceCarteId)?.activation?.sortAssocie === TEMPETE))
  .flatMap((animation) => animation.cibles ?? []));

/** L'orage : un éclair du ciel par victime, `braise` pour la moitié de feu
 * de la Tempête de foudre et de givre. */
export const orageVisuel = (id, victimes, cartes = []) => ({ id, cibles: [], cartes: cartes.map((r) => boite(r)),
  frappes: victimes.map((v) => ({ ...boite(v, v.entityId), braise: Boolean(v.braise) })) });

const FROIDE = Object.freeze({ halo: [58, 118, 255], lueur: [142, 196, 255], coeur: [246, 251, 255] });
const ARDENTE = Object.freeze({ halo: [255, 74, 16], lueur: [255, 168, 84], coeur: [255, 247, 228] });
const TENEBRES = Object.freeze({ halo: [124, 42, 224], lueur: [182, 122, 255], coeur: [242, 232, 255] });
const SABLE = Object.freeze({ halo: [214, 158, 58], lueur: [242, 202, 112], coeur: [255, 246, 216] });
export const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/** Une ligne brisée par déplacement du milieu, comme un vrai canal ionisé. */
export function tracerCanal(r, de, vers, amplitude, niveaux = 6) {
  let points = [de, vers];
  let ecart = amplitude;
  for (let n = 0; n < niveaux; n += 1) {
    const suite = [points[0]];
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1], b = points[i];
      const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
      const d = (r() - .5) * 2 * ecart, k = .42 + r() * .16;
      suite.push({ x: a.x + dx * k - (dy / l) * d, y: a.y + dy * k + (dx / l) * d }, b);
    }
    points = suite;
    ecart *= .54;
  }
  return points;
}

function ramifier(r, tronc, longueur, niveau = 1) {
  const branches = [];
  const nombre = niveau === 1 ? 7 : 2;
  for (let n = 0; n < nombre; n += 1) {
    const i = Math.floor(tronc.length * (.12 + .74 * ((n + r()) / nombre)));
    const p = tronc[i], q = tronc[Math.min(tronc.length - 1, i + 4)];
    if (!p || p === q) continue;
    const angle = Math.atan2(q.y - p.y, q.x - p.x) + (r() < .5 ? -1 : 1) * (.35 + r() * .55);
    const l = longueur * (.12 + r() * .2) / niveau;
    const canal = tracerCanal(r, p, { x: p.x + Math.cos(angle) * l, y: p.y + Math.sin(angle) * l }, l * .16, 4);
    branches.push({ canal, force: niveau === 1 ? .42 : .22 });
    if (niveau === 1) branches.push(...ramifier(r, canal, l * 1.6, 2));
  }
  return branches;
}

export function trait(ctx, canal, epaisseur, effile = 1) {
  // Quelques tronçons de moins en moins épais : la décharge s'affine en route.
  const parts = effile < 1 ? 6 : 1;
  for (let k = 0; k < parts; k += 1) {
    const i0 = Math.floor((canal.length - 1) * k / parts), i1 = Math.floor((canal.length - 1) * (k + 1) / parts);
    ctx.lineWidth = epaisseur * (1 - (1 - effile) * (k / parts));
    ctx.beginPath(); ctx.moveTo(canal[i0].x, canal[i0].y);
    for (let i = i0 + 1; i <= i1; i += 1) ctx.lineTo(canal[i].x, canal[i].y);
    ctx.stroke();
  }
}

/** Une toile au plus près du dessin : un orage en garde une par éclair. */
export function toileAutour(canaux, marge, { w, h, densite }) {
  const xs = canaux.flat().map((p) => p.x), ys = canaux.flat().map((p) => p.y);
  const x = Math.max(0, Math.min(...xs) - marge), y = Math.max(0, Math.min(...ys) - marge);
  const l = Math.max(1, Math.min(w, Math.max(...xs) + marge) - x), t = Math.max(1, Math.min(h, Math.max(...ys) + marge) - y);
  const toile = nouvelleToile(l * densite, t * densite), ctx = toile.getContext('2d');
  ctx.scale(densite, densite); ctx.translate(-x, -y);
  return { ctx, calque: { toile, x, y, l, t } };
}

/** Des traits et leur halo, flouté d'un seul coup et en définition réduite :
 * un flou par trait donnait la même image pour des centaines de flous, et
 * figeait la table au lancement du sort. */
export function passeLumineuse(ctx, { toile, x, y, l, t }, densite, flou, ombre, reduction, tracer, haloSeul = false) {
  const d = densite / reduction;
  const brouillon = nouvelleToile(toile.width / reduction, toile.height / reduction), b = brouillon.getContext('2d');
  b.scale(d, d); b.translate(-x, -y); b.lineCap = 'round'; b.lineJoin = 'round';
  tracer(b);
  const halo = nouvelleToile(brouillon.width, brouillon.height), c = halo.getContext('2d');
  c.shadowColor = ombre; c.shadowBlur = flou * d;
  // Les traits hors du cadre, seule leur ombre y tombe.
  if (haloSeul) c.shadowOffsetX = brouillon.width;
  c.drawImage(brouillon, haloSeul ? -brouillon.width : 0, 0);
  ctx.drawImage(halo, x, y, l, t);
}

/** La foudre avec son halo, peinte une seule fois. */
function peindreFoudre(vue, tronc, branches, epaisseur, teinte) {
  const { ctx, calque } = toileAutour([tronc, ...branches.map((b) => b.canal)], 52, vue);
  const tracer = (couleur, facteur) => (c) => {
    c.strokeStyle = couleur;
    for (const b of branches) { c.globalAlpha = Math.min(1, b.force * 1.7); trait(c, b.canal, epaisseur * facteur * b.force, .3); }
    c.globalAlpha = 1; trait(c, tronc, epaisseur * facteur, .72);
  };
  const halo = (couleur, flou, ombre, facteur, reduction, seul) => passeLumineuse(ctx, calque, vue.densite, flou, ombre, reduction, tracer(couleur, facteur), seul);
  halo(rgba(teinte.halo, .4), 34, rgba(teinte.halo, 1), 2.4, 6);
  halo(rgba(teinte.lueur, .85), 11, rgba(teinte.lueur, 1), 1.25, 3);
  halo(rgba(teinte.coeur, 1), 3, 'rgba(255,255,255,.9)', .62, 2, true);
  // Le cœur, seul trait fin, garde toute la définition de l'écran.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  tracer(rgba(teinte.coeur, 1), .62)(ctx);
  return calque;
}

/** Les fissures brûlantes de la table : le tracé, tiré avec le reste. */
export function tracerFissures(r, centre, carte) {
  const fentes = [];
  const n = 11;
  for (let i = 0; i < n; i += 1) {
    const angle = (i + r() * .7) / n * Math.PI * 2;
    const l = Math.max(carte.width, carte.height) * (.75 + r() * .55);
    const tronc = tracerCanal(r, centre, { x: centre.x + Math.cos(angle) * l, y: centre.y + Math.sin(angle) * l * .85 }, l * .13, 5);
    fentes.push({ canal: tronc, force: 1 });
    const p = tronc[Math.floor(tronc.length * (.55 + r() * .2))], biais = angle + (r() < .5 ? -.7 : .7);
    fentes.push({ canal: tracerCanal(r, p, { x: p.x + Math.cos(biais) * l * .3, y: p.y + Math.sin(biais) * l * .3 }, l * .05, 4), force: .6 });
  }
  return fentes;
}

/** Leur peinture, effacée sous les cartes posées. */
export function peindreFissures(vue, fentes, cartes, teinte) {
  const { ctx, calque } = toileAutour(fentes.map((f) => f.canal), 16, vue);
  const tracer = (couleur, e) => (c) => { c.strokeStyle = couleur; for (const f of fentes) trait(c, f.canal, e * f.force, .2); };
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  tracer('rgba(3,6,14,.95)', 5)(ctx);
  passeLumineuse(ctx, calque, vue.densite, 12, rgba(teinte.halo, 1), 3, tracer(rgba(teinte.halo, .85), 2.6));
  passeLumineuse(ctx, calque, vue.densite, 4, rgba(teinte.lueur, 1), 2, tracer(rgba(teinte.coeur, .95), 1), true);
  tracer(rgba(teinte.coeur, .95), 1)(ctx);
  ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
  for (const c of cartes) ctx.fillRect(c.left, c.top, c.width, c.height);
  return calque;
}

/** Une peinture faite à la première demande, ou un peu avant si on a le temps. */
export function aPeindre(peindre) {
  let calque = null;
  return () => (calque ??= peindre());
}

/** Le tour d'une carte, d'un point à l'autre de son bord. */
export function bord({ left, top, width, height }, k) {
  let d = (((k % 1) + 1) % 1) * 2 * (width + height);
  if (d < width) return { x: left + d, y: top };
  d -= width; if (d < height) return { x: left + width, y: top + d };
  d -= height; if (d < width) return { x: left + width - d, y: top + height };
  return { x: left, y: top + height - (d - width) };
}
export const milieu = (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

export function preparerTonnerre(effet, vue) {
  const r = hasard(`tonnerre|${effet.id}`);
  const { w } = vue;
  const { cibles } = effet, nombre = effet.frappes.length;
  const cartes = effet.cartes?.length ? effet.cartes : [...effet.frappes, ...cibles];
  // Un orage tombe en une rafale serrée, jamais partout au même instant.
  const frappes = effet.frappes.map((carte, n) => {
    const teinte = carte.tenebres ? TENEBRES : carte.braise ? ARDENTE : carte.sable ? SABLE : FROIDE;
    // Le marteau brandi de l'Ours attire l'éclair ; une victime le prend au cœur.
    const point = carte.brandi ? { x: carte.left + carte.width * .7, y: carte.top + carte.height * .2 }
      : { x: carte.left + carte.width / 2, y: carte.top + carte.height * .36 };
    const debut = carte.brandi ? 90 : 215 + (nombre > 1 ? (n * 5 % nombre) / nombre * 100 : 0);
    const ciel = { x: point.x + (point.x > w / 2 ? -1 : 1) * Math.min(w * .14, 40 + r() * 110), y: -30 };
    const hauteur = Math.hypot(point.x - ciel.x, point.y - ciel.y);
    const epaisseur = Math.max(3.2, Math.min(7, carte.width * .05));
    const foudres = (nombre > 2 ? [0] : [0, 1]).map((k) => {
      const tronc = tracerCanal(r, ciel, point, hauteur * .1, 7);
      const branches = ramifier(r, tronc, hauteur);
      return aPeindre(() => peindreFoudre(vue, tronc, branches, k ? epaisseur * .75 : epaisseur, teinte));
    });
    const centre = milieu(carte), fentes = tracerFissures(r, centre, carte);
    return { carte, teinte, point, centre, debut, epaisseur, foudres, grand: Math.max(carte.width, carte.height),
      fissures: aPeindre(() => peindreFissures(vue, fentes, cartes, teinte)) };
  });
  // Pendant que la table s'assombrit, une peinture par image, dans l'ordre des
  // coups : le travail ne tombe jamais d'un bloc sur la première image.
  const file = [...frappes].sort((a, b) => a.debut - b.debut).flatMap((f) => [f.foudres[0], f.fissures, ...f.foudres.slice(1)]);
  const [source] = frappes;
  const arrivee = source.carte.brandi ? IMPACT_TONNERRE : 330;
  const courants = cibles.map((cible) => {
    const but = milieu(cible), l = Math.hypot(but.x - source.centre.x, but.y - source.centre.y);
    return { cible, variantes: Array.from({ length: 6 }, () => tracerCanal(r, source.centre, { x: but.x + (r() - .5) * cible.width * .4, y: but.y + (r() - .5) * cible.height * .4 }, l * .13, 6)) };
  });
  // Tout ce qui est foudroyé, dans l'ordre des décalages mesurés à l'écran.
  const touches = [...frappes.map((f) => ({ ...f, etincelles: nombre > 2 ? 24 : 46, fumees: nombre > 2 ? 5 : 11 })),
    ...cibles.map((carte) => ({ carte, teinte: source.teinte, point: milieu(carte), debut: arrivee, etincelles: 16, fumees: 5 }))];
  const rampants = touches.map(({ carte, teinte, debut }) => ({ carte, teinte, debut,
    arcs: Array.from({ length: 12 }, () => {
      const k = r(), portee = .07 + r() * .13;
      return tracerCanal(r, bord(carte, k), bord(carte, k + portee), carte.width * .1, 4);
    }) }));
  const etincelles = touches.flatMap(({ carte, teinte, point, debut, etincelles: n }, rang) => Array.from({ length: n }, () => {
    const angle = r() * Math.PI * 2, v = carte.width * (.9 + r() * 2.4);
    return { rang, x: point.x, y: point.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - carte.width * .8, t0: debut + r() * 40, vie: 260 + r() * 420, taille: .7 + r() * 1.3, teinte, grand: carte.height };
  }));
  const fumees = touches.flatMap(({ carte: c, debut, fumees: n }, rang) => Array.from({ length: n }, () => ({
    rang,    x: c.left + c.width * r(), y: c.top + c.height * (.3 + .7 * r()), t0: debut + 60 + r() * 160, vie: 600 + r() * 280, rayon: c.width * (.2 + r() * .25), derive: (r() - .5) * c.width * .3, monte: c.height * .35 })));
  return { vue, frappes, arrivee, courants, rampants, etincelles, fumees, file, calques: {}, ancres: [], eclat: 1 / Math.sqrt(nombre) };
}

/** Coup, puis deux arcs en retour de plus en plus faibles. */
export function intensiteFoudre(dt) {
  if (dt < 0) return 0;
  const coup = (retard, force, chute) => (dt < retard ? 0 : force * Math.exp(-(dt - retard) / chute));
  return Math.max(coup(0, 1, 55), coup(95, .72, 45), coup(190, .42, 95));
}

/** Au-delà, la lumière d'un coup est éteinte (voir `intensiteFoudre`). */
const DUREE_LUMIERE = 560;
const IMMOBILE = Object.freeze({ x: 0, y: 0 });
/** Étire un courant vers sa cible : une rangée se resserre quand une carte meurt. */
const suivre = (canal, de, a) => (de === a || (!a.x && !a.y && !de.x && !de.y) ? canal
  : canal.map((p, i) => { const k = i / (canal.length - 1); return { x: p.x + de.x + (a.x - de.x) * k, y: p.y + de.y + (a.y - de.y) * k }; }));

/** `decalages` : le déplacement actuel de chaque frappe, puis de chaque cible. */
export function dessinerTonnerre(ctx, etat, ms, decalages = []) {
  const { vue: { w, h, densite }, frappes, arrivee } = etat;
  const [source] = frappes;
  const decalage = (n) => decalages[n] ?? IMMOBILE;
  // Une rangée se resserre dès qu'une carte tombe : le coup vise sa victime là
  // où elle est à l'instant de l'impact, puis ses traces restent sur la table.
  const ancre = (n) => (ms < etat.rampants[n].debut ? decalage(n) : (etat.ancres[n] ??= decalage(n)));
  const ancrer = (n, dessin) => { const { x, y } = ancre(n); ctx.save(); ctx.translate(x, y); dessin(); ctx.restore(); };
  const poser = ({ toile, x, y, l, t }, alpha) => { if (alpha > .004) { ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(toile, x, y, l, t); } };
  etat.file.shift()?.();
  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);

  // L'orage couvre la table juste avant le coup, puis se dissipe.
  const nuit = lisse(0, source.debut, ms) * (1 - lisse(520, 1150, ms));
  ctx.fillStyle = `rgba(3,7,20,${.46 * nuit})`; ctx.fillRect(0, 0, w, h);

  // La table fendue, puis les fissures qui refroidissent.
  for (const [n, f] of frappes.entries()) if (ms > f.debut) ancrer(n, () => poser(f.fissures(), lisse(0, 45, ms - f.debut) * (1 - lisse(620, 1180, ms))));

  for (const f of etat.fumees) {
    const k = (ms - f.t0) / f.vie;
    const d = ancre(f.rang);
    if (k > 0 && k < 1) tache(ctx, [120, 138, 168], d.x + f.x + f.derive * k, d.y + f.y - f.monte * k, f.rayon * (.6 + k), .17 * Math.sin(Math.PI * k));
  }

  ctx.globalCompositeOperation = 'lighter';
  const eclairer = (c) => {
    c.globalCompositeOperation = 'lighter';
    for (const [n, f] of frappes.entries()) {
      const dt = ms - f.debut, { teinte, point, centre, grand } = f;
      if (dt < 0 || dt >= DUREE_LUMIERE) continue;
      const eclair = intensiteFoudre(dt), d = ancre(n);
      c.save(); c.translate(d.x, d.y);
      // La lumière du coup baigne toute la table, plus vive près de l'impact.
      tache(c, teinte.halo, point.x, point.y, grand * 3.6, .42 * eclair * etat.eclat);
      tache(c, teinte.lueur, point.x, point.y, grand * 1.15, .75 * eclair * etat.eclat);
      tache(c, [255, 255, 255], point.x, point.y, grand * .42 * (.5 + .5 * etat.eclat), eclair, .2);
      // L'onde de choc : elle court au ras de la table.
      const onde = clamp01(dt / 430);
      if (onde > 0 && onde < 1) {
        const rayon = grand * (.5 + 2.1 * etat.eclat * (1 - (1 - onde) ** 2.4)), large = grand * .5;
        const g = c.createRadialGradient(centre.x, centre.y, Math.max(0, rayon - large), centre.x, centre.y, rayon);
        g.addColorStop(0, rgba(teinte.halo, 0)); g.addColorStop(.62, rgba(teinte.lueur, .3)); g.addColorStop(1, rgba(teinte.lueur, 0));
        c.globalAlpha = (1 - onde) ** 1.6 * etat.eclat; c.fillStyle = g;
        c.beginPath(); c.arc(centre.x, centre.y, rayon, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  };
  if (frappes.some((f) => ms >= f.debut && ms < f.debut + DUREE_LUMIERE)) {
    // Ces lueurs couvrent la table : à plusieurs éclairs, elles s'additionnent
    // en définition réduite avant d'être posées d'un coup.
    if (frappes.length > 2) enBasseDefinition(ctx, etat, 'lumiere', eclairer); else eclairer(ctx);
  }
  for (const [n, f] of frappes.entries()) {
    const dt = ms - f.debut, alpha = intensiteFoudre(dt) ** 1.5 * 1.3;
    if (alpha > .004) ancrer(n, () => poser(f.foudres[dt >= 95 && dt < 190 ? f.foudres.length - 1 : 0](), alpha));
  }

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const decharge = (canal, alpha, e, teinte) => {
    ctx.globalAlpha = Math.min(1, alpha);
    for (const [couleur, facteur] of [[rgba(teinte.halo, .13), 7], [rgba(teinte.halo, .3), 3.6], [rgba(teinte.lueur, .8), 1.5], [rgba(teinte.coeur, 1), .7]]) { ctx.strokeStyle = couleur; trait(ctx, canal, e * facteur); }
  };
  const image = Math.floor(ms / 42);
  // La décharge court de l'épicentre aux cibles, se retisse sans cesse et meurt.
  for (const [n, c] of etat.courants.entries()) {
    const { teinte, epaisseur, grand } = source;
    const k = clamp01((ms - source.debut - 25) / (arrivee - source.debut - 25));
    const force = k > 0 ? (k < 1 ? 1 : Math.max(0, 1 - (ms - arrivee) / 330)) : 0;
    const d = decalage(n + 1);
    if (force > 0) {
      const tisser = (i) => suivre(c.variantes[i % c.variantes.length], decalage(0), d);
      const canal = tisser(image + n * 2);
      const visible = canal.slice(0, Math.max(2, Math.ceil(canal.length * k)));
      decharge(visible, force, epaisseur * .62, teinte);
      if (k < 1) { const tete = visible.at(-1); tache(ctx, teinte.lueur, tete.x, tete.y, grand * .2, .9, .2); }
      if (force > .3) decharge(tisser(image + n * 2 + 3).slice(0, visible.length), force * .5, epaisseur * .3, teinte);
    }
    const choc = intensiteFoudre(ms - arrivee), m = milieu(c.cible), but = { x: m.x + d.x, y: m.y + d.y };
    tache(ctx, teinte.halo, but.x, but.y, c.cible.height * 1.05, .6 * choc);
    tache(ctx, [255, 255, 255], but.x, but.y, c.cible.width * .42, .75 * choc, .15);
  }

  // L'électricité rampe encore sur le bord des cartes touchées.
  for (const [n, { carte, teinte, debut, arcs }] of etat.rampants.entries()) {
    const age = ms - debut, force = age < 0 ? 0 : 1 - lisse(150, 800, age);
    if (force <= 0) continue;
    ctx.save(); ctx.translate(decalage(n).x, decalage(n).y);
    for (let i = 0; i < 4; i += 1) if ((image + i * 5) % 7 < 2 + force * 4) decharge(arcs[(image * 5 + i * 3) % arcs.length], force, Math.max(1.3, carte.width * .013), teinte);
    ctx.restore();
  }

  for (const e of etat.etincelles) {
    const age = ms - e.t0, k = age / e.vie;
    if (k <= 0 || k >= 1) continue;
    const s = age / 1000, frein = 1 - Math.exp(-3.2 * s), v = Math.exp(-3.2 * s), d = ancre(e.rang);
    const x = d.x + e.x + e.vx * frein / 3.2, y = d.y + e.y + e.vy * frein / 3.2 + e.grand * 2.2 * s * s;
    const vy = e.vy * v + e.grand * 4.4 * s;
    ctx.globalAlpha = (1 - k) ** .8; ctx.lineWidth = e.taille; ctx.strokeStyle = k < .35 ? '#fff' : rgba(e.teinte.lueur, 1);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - e.vx * v * .028, y - vy * .028); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
