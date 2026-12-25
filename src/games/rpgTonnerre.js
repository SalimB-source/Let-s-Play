/**
 * Le tonnerre : la foudre tombe sur un épicentre, puis court sur la table
 * jusqu'à chaque créature atteinte. Géométrie et dessin, sans React ni règle
 * de jeu : le moteur nomme l'épicentre et les cibles (`foudre-activation`).
 *
 * Comme les effets de zone, tout est fonction du temps : les tracés sont tirés
 * une fois (graine fixe par effet) et chaque image se calcule depuis `ms`.
 */
import { hasard, lisse, clamp01, tache } from './rpgSortZoneCanvas.js';

export const DUREE_TONNERRE = 1300;
/** L'instant où les victimes tressaillent (28 % de `rpg-foudre-secousse`). */
export const IMPACT_TONNERRE = 266;

export const estTonnerre = (animation) => animation?.type === 'foudre-activation' && Boolean(animation.epicentre);

/** Un effet par déflagration ; `rectDe` rend la case relevée avant l'action,
 * qui reste valable pour une créature morte ou un porteur disparu. */
export function tonnerresVisuels(animations, rectDe, cartes = []) {
  return (animations ?? []).filter(estTonnerre).flatMap((animation) => {
    const boite = (r, id) => ({ entityId: id, left: r.left, top: r.top, width: r.width, height: r.height });
    const epicentre = rectDe(animation.epicentre);
    if (!epicentre) return [];
    const cibles = (animation.cibles ?? []).filter((id) => id !== animation.epicentre)
      .flatMap((id) => { const r = rectDe(id); return r ? [boite(r, id)] : []; });
    return [{ id: animation.id, epicentre: boite(epicentre, animation.epicentre), cibles, cartes: cartes.map((r) => boite(r)),
      surCible: (animation.cibles ?? []).includes(animation.epicentre) }];
  });
}

const PALETTE = Object.freeze({ halo: [58, 118, 255], lueur: [142, 196, 255], coeur: [246, 251, 255] });
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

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

function trait(ctx, canal, epaisseur, effile = 1) {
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

function nouvelleToile(w, h) {
  const toile = document.createElement('canvas');
  toile.width = Math.max(1, Math.round(w)); toile.height = Math.max(1, Math.round(h));
  return toile;
}

/** La foudre avec son halo : le flou, coûteux, n'est peint qu'une fois. */
function peindreFoudre({ w, h, densite }, tronc, branches, epaisseur) {
  const toile = nouvelleToile(w * densite, h * densite);
  const ctx = toile.getContext('2d');
  ctx.scale(densite, densite);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const passe = (couleur, flou, ombre, facteur) => {
    ctx.shadowColor = ombre; ctx.shadowBlur = flou * densite; ctx.strokeStyle = couleur;
    for (const b of branches) { ctx.globalAlpha = Math.min(1, b.force * 1.7); trait(ctx, b.canal, epaisseur * facteur * b.force, .3); }
    ctx.globalAlpha = 1; trait(ctx, tronc, epaisseur * facteur, .72);
  };
  passe(rgba(PALETTE.halo, .4), 34, rgba(PALETTE.halo, 1), 2.4);
  passe(rgba(PALETTE.lueur, .85), 11, rgba(PALETTE.lueur, 1), 1.25);
  passe(rgba(PALETTE.coeur, 1), 3, 'rgba(255,255,255,.9)', .62);
  return toile;
}

/** Les fissures brûlantes de la table, effacées sous les cartes posées. */
function peindreFissures({ w, h, densite }, r, centre, boite, cartes) {
  const toile = nouvelleToile(w * densite, h * densite);
  const ctx = toile.getContext('2d');
  ctx.scale(densite, densite);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fentes = [];
  const n = 11;
  for (let i = 0; i < n; i += 1) {
    const angle = (i + r() * .7) / n * Math.PI * 2;
    const l = Math.max(boite.width, boite.height) * (.75 + r() * .55);
    const tronc = tracerCanal(r, centre, { x: centre.x + Math.cos(angle) * l, y: centre.y + Math.sin(angle) * l * .85 }, l * .13, 5);
    fentes.push({ canal: tronc, force: 1 });
    const p = tronc[Math.floor(tronc.length * (.55 + r() * .2))], biais = angle + (r() < .5 ? -.7 : .7);
    fentes.push({ canal: tracerCanal(r, p, { x: p.x + Math.cos(biais) * l * .3, y: p.y + Math.sin(biais) * l * .3 }, l * .05, 4), force: .6 });
  }
  for (const [couleur, flou, ombre, e] of [['rgba(3,6,14,.95)', 0, 'transparent', 5], [rgba(PALETTE.halo, .85), 12, rgba(PALETTE.halo, 1), 2.6], [rgba(PALETTE.coeur, .95), 4, rgba(PALETTE.lueur, 1), 1]]) {
    ctx.strokeStyle = couleur; ctx.shadowBlur = flou * densite; ctx.shadowColor = ombre;
    for (const f of fentes) trait(ctx, f.canal, e * f.force, .2);
  }
  ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000';
  for (const c of cartes) ctx.fillRect(c.left, c.top, c.width, c.height);
  return toile;
}

/** Le tour d'une carte, d'un point à l'autre de son bord. */
function bord({ left, top, width, height }, k) {
  let d = (((k % 1) + 1) % 1) * 2 * (width + height);
  if (d < width) return { x: left + d, y: top };
  d -= width; if (d < height) return { x: left + width, y: top + d };
  d -= height; if (d < width) return { x: left + width - d, y: top + height };
  return { x: left, y: top + height - (d - width) };
}
const milieu = (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

export function preparerTonnerre(effet, { w, h, densite }) {
  const r = hasard(`tonnerre|${effet.id}`);
  const vue = { w, h, densite };
  const { epicentre, cibles, surCible } = effet;
  // Le marteau brandi de l'Ours attire l'éclair ; une victime le prend au cœur.
  const frappe = surCible ? { x: epicentre.left + epicentre.width / 2, y: epicentre.top + epicentre.height * .36 }
    : { x: epicentre.left + epicentre.width * .7, y: epicentre.top + epicentre.height * .2 };
  const debut = surCible ? 215 : 90;
  const arrivee = surCible ? 330 : IMPACT_TONNERRE;
  const ciel = { x: frappe.x + (frappe.x > w / 2 ? -1 : 1) * Math.min(w * .14, 40 + r() * 110), y: -30 };
  const hauteur = Math.hypot(frappe.x - ciel.x, frappe.y - ciel.y);
  const epaisseur = Math.max(3.2, Math.min(7, epicentre.width * .05));
  const foudres = [0, 1].map((n) => {
    const tronc = tracerCanal(r, ciel, frappe, hauteur * .1, 7);
    return peindreFoudre(vue, tronc, ramifier(r, tronc, hauteur), n ? epaisseur * .75 : epaisseur);
  });
  const centre = milieu(epicentre);
  const courants = cibles.map((cible) => {
    const but = milieu(cible);
    const l = Math.hypot(but.x - centre.x, but.y - centre.y);
    return { l, cible, variantes: Array.from({ length: 6 }, () => tracerCanal(r, centre, { x: but.x + (r() - .5) * cible.width * .4, y: but.y + (r() - .5) * cible.height * .4 }, l * .13, 6)) };
  });
  const rampants = [epicentre, ...cibles].map((carte, n) => ({
    carte, debut: n ? arrivee : debut,
    arcs: Array.from({ length: 12 }, () => {
      const k = r(), portee = .07 + r() * .13;
      return tracerCanal(r, bord(carte, k), bord(carte, k + portee), carte.width * .1, 4);
    }),
  }));
  const gerbe = (carte, t0, nombre) => Array.from({ length: nombre }, () => {
    const p = t0 === debut ? frappe : milieu(carte), angle = r() * Math.PI * 2, v = carte.width * (.9 + r() * 2.4);
    return { x: p.x, y: p.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - carte.width * .8, t0: t0 + r() * 40, vie: 260 + r() * 420, taille: .7 + r() * 1.3 };
  });
  const etincelles = [...gerbe(epicentre, debut, 46), ...cibles.flatMap((c) => gerbe(c, arrivee, 16))];
  const fumees = [epicentre, ...cibles].flatMap((c, n) => Array.from({ length: n ? 5 : 11 }, () => ({
    x: c.left + c.width * r(), y: c.top + c.height * (.3 + .7 * r()), t0: (n ? arrivee : debut) + 60 + r() * 160, vie: 600 + r() * 280, rayon: c.width * (.2 + r() * .25), derive: (r() - .5) * c.width * .3 })));
  return { vue, effet, frappe, centre, debut, arrivee, foudres, courants, rampants, etincelles, fumees, epaisseur,
    fissures: peindreFissures(vue, r, centre, epicentre, effet.cartes?.length ? effet.cartes : [epicentre, ...cibles]) };
}

/** Coup, puis deux arcs en retour de plus en plus faibles. */
export function intensiteFoudre(dt) {
  if (dt < 0) return 0;
  const coup = (retard, force, chute) => (dt < retard ? 0 : force * Math.exp(-(dt - retard) / chute));
  return Math.max(coup(0, 1, 55), coup(95, .72, 45), coup(190, .42, 95));
}

const IMMOBILE = Object.freeze({ x: 0, y: 0 });
/** Étire un courant vers sa cible : une rangée se resserre quand une carte meurt. */
const suivre = (canal, de, a) => (de === a || (!a.x && !a.y && !de.x && !de.y) ? canal
  : canal.map((p, i) => { const k = i / (canal.length - 1); return { x: p.x + de.x + (a.x - de.x) * k, y: p.y + de.y + (a.y - de.y) * k }; }));

/** `decalages` : le déplacement actuel de l'épicentre, puis de chaque cible. */
export function dessinerTonnerre(ctx, etat, ms, decalages = []) {
  const decalage = (n) => decalages[n] ?? IMMOBILE;
  const { vue: { w, h, densite }, effet: { epicentre }, debut, arrivee, frappe, centre } = etat;
  const dt = ms - debut;
  const grand = Math.max(epicentre.width, epicentre.height);
  const eclair = intensiteFoudre(dt);
  const poser = (toile, alpha) => { if (alpha > .004) { ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(toile, 0, 0, w, h); } };
  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);

  // L'orage couvre la table juste avant le coup, puis se dissipe.
  const nuit = lisse(0, debut, ms) * (1 - lisse(520, 1150, ms));
  ctx.fillStyle = `rgba(3,7,20,${.46 * nuit})`; ctx.fillRect(0, 0, w, h);

  // La table fendue, puis les fissures qui refroidissent.
  if (dt > 0) poser(etat.fissures, lisse(0, 45, dt) * (1 - lisse(620, 1180, ms)));

  for (const f of etat.fumees) {
    const k = (ms - f.t0) / f.vie;
    if (k > 0 && k < 1) tache(ctx, [120, 138, 168], f.x + f.derive * k, f.y - grand * .35 * k, f.rayon * (.6 + k), .17 * Math.sin(Math.PI * k));
  }

  ctx.globalCompositeOperation = 'lighter';
  // La lumière du coup baigne toute la table, plus vive près de l'épicentre.
  tache(ctx, PALETTE.halo, frappe.x, frappe.y, grand * 3.6, .42 * eclair);
  tache(ctx, PALETTE.lueur, frappe.x, frappe.y, grand * 1.15, .75 * eclair);
  tache(ctx, [255, 255, 255], frappe.x, frappe.y, grand * .42, eclair, .2);

  // L'onde de choc : elle court au ras de la table.
  const onde = clamp01(dt / 430);
  if (dt > 0 && onde < 1) {
    const rayon = grand * (.5 + 2.1 * (1 - (1 - onde) ** 2.4)), large = grand * .5;
    const g = ctx.createRadialGradient(centre.x, centre.y, Math.max(0, rayon - large), centre.x, centre.y, rayon);
    g.addColorStop(0, rgba(PALETTE.halo, 0)); g.addColorStop(.62, rgba(PALETTE.lueur, .3)); g.addColorStop(1, rgba(PALETTE.lueur, 0));
    ctx.globalAlpha = (1 - onde) ** 1.6; ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(centre.x, centre.y, rayon, 0, Math.PI * 2); ctx.fill();
  }

  if (dt >= 0) poser(etat.foudres[dt >= 95 && dt < 190 ? 1 : 0], eclair ** 1.5 * 1.3);

  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const decharge = (canal, alpha, e) => {
    ctx.globalAlpha = Math.min(1, alpha);
    for (const [couleur, facteur] of [[rgba(PALETTE.halo, .13), 7], [rgba(PALETTE.halo, .3), 3.6], [rgba(PALETTE.lueur, .8), 1.5], [rgba(PALETTE.coeur, 1), .7]]) { ctx.strokeStyle = couleur; trait(ctx, canal, e * facteur); }
  };
  const image = Math.floor(ms / 42);
  // La décharge court de l'épicentre aux cibles, se retisse sans cesse et meurt.
  for (const [n, c] of etat.courants.entries()) {
    const k = clamp01((dt - 25) / (arrivee - debut - 25));
    const force = k > 0 ? (k < 1 ? 1 : Math.max(0, 1 - (ms - arrivee) / 330)) : 0;
    if (force > 0) {
      const tisser = (i) => suivre(c.variantes[i % c.variantes.length], decalage(0), decalage(n + 1));
      const canal = tisser(image + n * 2);
      const visible = canal.slice(0, Math.max(2, Math.ceil(canal.length * k)));
      decharge(visible, force, etat.epaisseur * .62);
      if (k < 1) { const tete = visible.at(-1); tache(ctx, PALETTE.lueur, tete.x, tete.y, grand * .2, .9, .2); }
      if (force > .3) decharge(tisser(image + n * 2 + 3).slice(0, visible.length), force * .5, etat.epaisseur * .3);
    }
    const choc = intensiteFoudre(ms - arrivee), m = milieu(c.cible), d = decalage(n + 1), but = { x: m.x + d.x, y: m.y + d.y };
    tache(ctx, PALETTE.halo, but.x, but.y, c.cible.height * 1.05, .6 * choc);
    tache(ctx, [255, 255, 255], but.x, but.y, c.cible.width * .42, .75 * choc, .15);
  }

  // L'électricité rampe encore sur le bord des cartes touchées.
  for (const [n, { carte, debut: t0, arcs }] of etat.rampants.entries()) {
    const age = ms - t0, force = age < 0 ? 0 : 1 - lisse(150, 800, age);
    if (force <= 0) continue;
    ctx.save(); ctx.translate(decalage(n).x, decalage(n).y);
    for (let i = 0; i < 4; i += 1) if ((image + i * 5) % 7 < 2 + force * 4) decharge(arcs[(image * 5 + i * 3) % arcs.length], force, Math.max(1.3, carte.width * .013));
    ctx.restore();
  }

  for (const e of etat.etincelles) {
    const age = ms - e.t0, k = age / e.vie;
    if (k <= 0 || k >= 1) continue;
    const s = age / 1000, frein = 1 - Math.exp(-3.2 * s), v = Math.exp(-3.2 * s);
    const x = e.x + e.vx * frein / 3.2, y = e.y + e.vy * frein / 3.2 + grand * 2.2 * s * s;
    const vy = e.vy * v + grand * 4.4 * s;
    ctx.globalAlpha = (1 - k) ** .8; ctx.lineWidth = e.taille; ctx.strokeStyle = k < .35 ? '#fff' : rgba(PALETTE.lueur, 1);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - e.vx * v * .028, y - vy * .028); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
