/**
 * La mort d'une créature tuée par un effet : l'élément emporte sa carte.
 * Le feu la consume, le sable l'érode, l'eau la fait couler, le givre la brise,
 * les ténèbres l'avalent, le poison la ronge, la foudre la carbonise. Toutes
 * les morts d'une même action partagent une seule toile et une seule pénombre.
 * Géométrie et dessin, sans React ni règle de jeu ; tout est fonction du temps.
 */
import { clamp01, enBasseDefinition, hasard, lisse, nouvelleToile, tache } from './rpgSortZoneCanvas.js';
import { rgba, victimesTempete } from './rpgTonnerre.js';
import { dessinerEtincelles } from './rpgSillage.js';
import { degrade, graverChamp, pointDuFront, preparerChamp } from './rpgMortChamps.js';

export const DUREE_MORTS = 1600;
/** L'élément s'empare de la carte, puis la défait. */
export const PRISE_MORT = 200;
const DEFAITE = 580, TRACE = 760;

const ELEMENTS = new Set(['braise', 'sable', 'eau', 'neige', 'tenebres', 'poison', 'foudre']);
const MARTEAUX = ['eclair-du-marteau', 'maitre-du-marteau'];

/** L'élément de chaque mort par effet. Le tonnerre prime sur la couleur de sa
 * carte ; la Tempête de foudre et de givre brûle notre moitié de table. */
export function elementsDesMorts(animations, campDe = () => null) {
  const foudroyees = new Set((animations ?? []).filter((a) => ['foudre-activation', 'tempete-foudre'].includes(a.type)).flatMap((a) => a.cibles ?? []));
  const bicolores = victimesTempete(animations), morts = new Map();
  for (const a of animations ?? []) {
    if (a.type !== 'mort-elementaire') continue;
    const id = a.entiteId;
    morts.set(id, bicolores.has(id) && campDe(id) === 'joueur' ? 'braise'
      : foudroyees.has(id) || MARTEAUX.includes(a.sourceCarteId) ? 'foudre'
        : ELEMENTS.has(a.element) ? a.element : 'sable');
  }
  return morts;
}

/** L'effet d'une action, ou `null`. `disparues` : les cartes qui quittent la
 * table (`entityId`, case, `face`), relevées avant l'action. */
export function mortsVisuelles(id, animations, disparues, elements) {
  const visees = new Set((animations ?? []).filter((a) => a.type === 'projectile-combat').map((a) => a.cible?.entiteId));
  const vague = (animations ?? []).some((a) => a.type === 'sort-zone');
  const morts = disparues.filter((c) => c.width && elements.has(c.entityId)).map((c) => {
    const element = elements.get(c.entityId);
    // La carte ne cède qu'une fois atteinte par le tir, la vague ou l'éclair.
    const retard = element === 'foudre' ? 130 : visees.has(c.entityId) ? 280 : vague ? 200 : 0;
    return { entityId: c.entityId, element, retard, face: c.face, angle: c.angle ?? 0, left: c.left, top: c.top, width: c.width, height: c.height };
  });
  return morts.length ? { id: `morts-${id}`, morts } : null;
}

/** Décale tout l'effet : en Conquête, la toile déborde du terrain. */
export const decalerMorts = (effet, dx, dy) => ({ ...effet, morts: effet.morts.map((m) => ({ ...m, left: m.left + dx, top: m.top + dy })) });

/** La région de la table où les morts se jouent, `marge` comprise : fumées,
 * grains et halos restent à moins de `PORTEE` tailles de carte de leur centre.
 * Hors d'elle il n'y a que la pénombre, qui a son propre calque. */
const PORTEE = 2.3;
export function cadreMorts({ morts }, marge, { w, h }) {
  const bords = morts.map((m) => {
    const x = m.left + marge.x + m.width / 2, y = m.top + marge.y + m.height / 2, r = Math.max(m.width, m.height) * PORTEE;
    return [x - r, y - r, x + r, y + r];
  });
  const x = Math.max(0, Math.floor(Math.min(...bords.map((b) => b[0])))), y = Math.max(0, Math.floor(Math.min(...bords.map((b) => b[1]))));
  return { x, y, w: Math.max(1, Math.min(w, Math.ceil(Math.max(...bords.map((b) => b[2])))) - x), h: Math.max(1, Math.min(h, Math.ceil(Math.max(...bords.map((b) => b[3])))) - y) };
}

// ── Les palettes ────────────────────────────────────────────────────────────
const LISIERES = {
  braise: { bande: .3, table: degrade([[0, 255, 250, 222, 1], [.1, 255, 206, 96, 1], [.26, 242, 96, 22, 1], [.42, 110, 22, 6, .96], [.62, 18, 8, 6, .9], [1, 12, 6, 6, 0]]) },
  sable: { bande: .3, table: degrade([[0, 255, 236, 190, 1], [.14, 226, 180, 112, .98], [.5, 176, 124, 66, .8], [1, 150, 104, 58, 0]]) },
  eau: { bande: .24, table: degrade([[0, 240, 253, 255, 1], [.16, 134, 218, 246, .92], [.45, 30, 118, 186, .75], [1, 12, 66, 128, 0]]) },
  tenebres: { bande: .36, table: degrade([[0, 238, 210, 255, 1], [.09, 176, 96, 255, 1], [.26, 78, 22, 140, .98], [.5, 10, 2, 20, .96], [1, 6, 0, 14, 0]]) },
  poison: { bande: .3, table: degrade([[0, 240, 255, 176, 1], [.12, 166, 226, 56, 1], [.32, 62, 116, 20, .96], [.6, 14, 28, 8, .88], [1, 10, 20, 6, 0]]) },
  foudre: { bande: .32, table: degrade([[0, 250, 253, 255, 1], [.1, 150, 206, 255, 1], [.24, 52, 108, 240, 1], [.44, 14, 22, 48, .96], [1, 6, 8, 16, 0]]) },
};
/** Ce que devient la face avant de céder : `[couleur, force]`. */
const TEINTES = { braise: [[70, 18, 4], .5], sable: [[188, 136, 76], .5], eau: [[20, 84, 142], .5], neige: [[186, 222, 246], .5],
  tenebres: [[20, 4, 38], .74], poison: [[44, 78, 14], .6], foudre: [[8, 12, 26], .78] };
const LUEURS = {
  braise: { halo: [255, 84, 18], lueur: [255, 176, 78], coeur: [255, 246, 214], force: .5 },
  sable: { halo: [214, 158, 84], lueur: [240, 204, 140], coeur: [255, 240, 206], force: .2 },
  eau: { halo: [36, 126, 206], lueur: [142, 218, 246], coeur: [240, 253, 255], force: .3 },
  neige: { halo: [70, 156, 226], lueur: [168, 224, 255], coeur: [248, 254, 255], force: .46 },
  tenebres: { halo: [112, 44, 200], lueur: [188, 124, 255], coeur: [244, 226, 255], force: .4 },
  poison: { halo: [96, 168, 30], lueur: [182, 230, 84], coeur: [246, 255, 206], force: .34 },
  foudre: { halo: [58, 118, 255], lueur: [142, 196, 255], coeur: [246, 251, 255], force: .44 },
};
const FLAMME = [[255, 226, 150], [255, 178, 66], [255, 122, 26], [214, 62, 10], [122, 24, 6]];

// ── Préparation ─────────────────────────────────────────────────────────────
const liste = (n, tirer) => Array.from({ length: Math.max(1, Math.round(n)) }, (_, i) => tirer(i));
/** L'instant où le front atteint un point : l'inverse de `avancee`. */
const depart = (seuil) => PRISE_MORT + DEFAITE * seuil ** .87;
const avancee = (ms) => clamp01((ms - PRISE_MORT) / DEFAITE) ** 1.15;

/** Les éclats de glace, comme une vitre frappée : des rayons irréguliers partent
 * du point d'impact et des brisures les recoupent, serrées au centre, larges
 * vers les bords. */
function tracerEclats(r, w, h, rayons) {
  const cx = w * (.38 + r() * .24), cy = h * (.32 + r() * .22), loin = Math.hypot(w, h), eclats = [];
  const angles = Array.from({ length: rayons }, (_, i) => (i + (r() - .5) * .75) / rayons * 6.2832);
  const anneaux = [0, .09, .2, .36, .58, 1].map((k) => angles.map(() => k * loin * (k && k < 1 ? .72 + r() * .56 : 1)));
  const noeud = (n, i) => { const a = angles[i % rayons] + (n % 2 ? .1 : -.06) * (n < 5 ? 1 : 0), d = anneaux[n][i % rayons]; return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d }; };
  const dedans = (v, max) => Math.max(0, Math.min(max, v));
  for (let i = 0; i < rayons; i += 1) for (let n = 1; n < anneaux.length; n += 1) {
    const debut = n - 1;
    // Certaines brisures manquent : l'éclat court alors sur deux anneaux.
    if (n < anneaux.length - 1 && r() < .28) n += 1;
    const forme = [noeud(debut, i), noeud(n, i), noeud(n, i + 1), ...(debut ? [noeud(debut, i + 1)] : [])];
    const bornes = forme.map((p) => ({ x: dedans(p.x, w), y: dedans(p.y, h) }));
    const xs = bornes.map((p) => p.x), ys = bornes.map((p) => p.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (x1 - x0 < 1.5 || y1 - y0 < 1.5) continue;
    const x = (x0 + x1) / 2, y = (y0 + y1) / 2, angle = Math.atan2(y - cy, x - cx) + (r() - .5) * .6, v = w * (.12 + r() ** 1.4 * 1.4) * (1.25 - n * .12);
    eclats.push({ forme, x, y, x0, y0, l: x1 - x0, t: y1 - y0, rang: debut / anneaux.length + r() * .15, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - h * .28, spin: (r() - .5) * 8, bascule: 3 + r() * 8, phase: r() * 6.28, vie: 420 + r() * 420, morceau: null });
  }
  return eclats;
}

function matiere(r, element, m, champ, q) {
  const { width: w, height: h } = m, a = (min, max) => min + (max - min) * r();
  const ne = (n, plus) => liste(n * q, () => { const p = pointDuFront(r, champ); return { x: (p.u - .5) * w, y: (p.v - .5) * h, u: p.u, v: p.v, t0: depart(p.seuil), phase: a(0, 6.28), ...plus() }; });
  const fumees = (n, monte) => ne(n, () => ({ vie: a(420, 720), dx: a(-.3, .3) * w, dy: -a(.25, .8) * h * monte, rayon: w * a(.14, .3) }));
  const gicler = (n, t0, vitesse, vers = 0) => liste(n * q, () => {
    const angle = r() * 6.28, v = w * a(.4, 1) * vitesse;
    return { x: (r() - .5) * w * .8, y: (r() - .5) * h * .8, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - h * vers, t0: t0 + r() * (element === 'braise' ? 320 : 60), vie: a(260, 620), taille: a(.7, 1.9), grand: h };
  });
  if (element === 'braise') return {
    flammes: ne(300, () => ({ vie: a(180, 420), dx: a(-.1, .1) * w, dy: -a(.22, .7) * h, rayon: w * a(.045, .14), haut: a(1.3, 2.1) })),
    braises: ne(46, () => ({ vie: a(420, 860), dx: a(-.55, .55) * w, dy: -a(.5, 1.35) * h, taille: a(.8, 2) })),
    fumees: fumees(26, 1.3), etincelles: gicler(18, PRISE_MORT, 1.3, .7),
  };
  if (element === 'foudre') return {
    cendres: ne(130, () => ({ vie: a(420, 760), dx: a(-.35, .35) * w, dy: a(-.35, .5) * h, taille: a(1, 2.8) })),
    fumees: fumees(22, 1), etincelles: gicler(40, PRISE_MORT, 2.2, .5),
  };
  if (element === 'sable') return {
    grains: ne(800, () => ({ vie: a(300, 700), dx: a(.2, 1.5) * w, leve: a(.02, .3) * h, taille: a(.5, 1.7), ombre: a(.72, 1.12) })),
    fumees: ne(30, () => ({ vie: a(420, 700), dx: a(.3, 1.1) * w, dy: a(-.16, .1) * h, rayon: w * a(.14, .32) })),
    tas: liste(420 * q, () => { const x = (r() + r() + r() - 1.5) / 1.5; return { x: (x * .62 + .06) * w, y: h * (.5 - Math.max(0, .13 - Math.abs(x) * .14) * r() + a(-.012, .02)), t0: depart(r()) + 120, taille: a(.6, 1.5), ombre: a(.55, 1.1) }; }),
  };
  if (element === 'eau') return {
    gouttes: ne(110, () => ({ vie: a(240, 460), dx: a(-.06, .06) * w, chute: a(.5, 1.1) * h, taille: a(1, 2.6) })),
    gerbe: liste(54 * q, () => ({ x: a(-.45, .45) * w, y: h * a(.44, .56), vx: a(-.75, .75) * w, vy: -a(.5, 1.7) * h, t0: PRISE_MORT + a(0, 560), vie: a(300, 560), taille: a(1, 2.6) })),
    fumees: ne(16, () => ({ vie: a(360, 560), dx: a(-.2, .2) * w, dy: a(.05, .3) * h, rayon: w * a(.14, .26) })),
    ondes: liste(4, (i) => ({ t0: PRISE_MORT + 130 + i * 150, vie: 560, rayon: w * a(.72, 1) })),
  };
  if (element === 'neige') return {
    eclats: tracerEclats(r, w, h, q > .8 ? 13 : 9),
    fumees: liste(24 * q, () => { const angle = r() * 6.28; return { x: Math.cos(angle) * w * .25, y: Math.sin(angle) * h * .25, t0: PRISE_MORT + a(0, 80), vie: a(420, 800), dx: Math.cos(angle) * w * a(.2, .7), dy: Math.sin(angle) * h * a(.15, .5), rayon: w * a(.16, .32) }; }),
    etincelles: gicler(44, PRISE_MORT, 2, .3),
    poudre: liste(60 * q, () => ({ x: a(-.7, .7) * w, y: a(-.6, .3) * h, t0: PRISE_MORT + a(40, 380), vie: a(420, 720), dx: a(-.2, .2) * w, dy: a(.2, .6) * h, taille: a(.8, 2), phase: a(0, 6.28) })),
  };
  return {
    fumees: fumees(element === 'poison' ? 40 : 54, element === 'poison' ? .75 : 1.15),
    ames: ne(element === 'poison' ? 54 : 40, () => ({ vie: a(360, 760), dx: a(-.3, .3) * w, dy: -a(.3, 1.15) * h, taille: a(.9, 2.3) })),
    aspirees: liste(26 * q, () => ({ angle: a(0, 6.28), loin: a(.65, 1.15) * h, tourne: a(.8, 2), t0: a(-60, 150), vie: a(200, 330), taille: a(.9, 2) })),
  };
}

export function preparerMorts(effet, vue) {
  const r = hasard(effet.id), n = effet.morts.length, q = n < 3 ? 1 : Math.max(.36, 1.6 / n);
  const morts = effet.morts.map((m, i) => {
    const champ = m.element === 'neige' ? null : preparerChamp(r, m.element, m.width, m.height, n < 3 ? 128 : 76);
    const image = m.face?.src ? Object.assign(new window.Image(), { src: m.face.src }) : null;
    return { ...m, x: m.left + m.width / 2, y: m.top + m.height / 2, champ, image, visage: null, pixels: null,
      retard: m.retard + (n > 1 ? (i * 5 % n) / n * 130 : 0), p: matiere(r, m.element, m, champ, q),
      coulures: liste(26, () => .25 + r() * .75), toile: nouvelleToile(m.width * vue.densite, m.height * vue.densite) };
  });
  return { vue, morts, calques: {}, eclat: 1 / Math.sqrt(n), suivies: [] };
}

// ── La face de la carte ─────────────────────────────────────────────────────
/** La face telle qu'elle était sur la table, peinte dès que l'image est là. */
function visageDe(m) {
  const { image, toile: { width: l, height: h } } = m;
  const prete = Boolean(image?.complete && image.naturalWidth);
  if (m.visage && (m.complet || !prete)) return m.visage;
  const visage = nouvelleToile(l, h), c = visage.getContext('2d'), rayon = Math.min(l, h) * .06;
  c.beginPath(); if (c.roundRect) c.roundRect(0, 0, l, h, rayon); else c.rect(0, 0, l, h); c.clip();
  c.fillStyle = '#15110f'; c.fillRect(0, 0, l, h);
  if (prete) {
    const poser = (cadre) => { const k = cadre(l / image.naturalWidth, h / image.naturalHeight), w = image.naturalWidth * k, t = image.naturalHeight * k; c.drawImage(image, (l - w) / 2, (h - t) / 2, w, t); };
    poser(Math.max);
    if (m.face.paysage && !m.face.prolonge) { c.fillStyle = 'rgba(8,6,8,.6)'; c.fillRect(0, 0, l, h); poser(Math.min); }
  }
  const pied = c.createLinearGradient(0, h * .6, 0, h); pied.addColorStop(0, 'rgba(6,4,6,0)'); pied.addColorStop(1, 'rgba(6,4,6,.6)');
  c.fillStyle = pied; c.fillRect(0, 0, l, h);
  c.strokeStyle = 'rgba(196,158,98,.85)'; c.lineWidth = Math.max(1.5, l * .018); c.stroke();
  m.complet = prete; // Relire des pixels fige l'image : seul le sable s'en sert, pour ses grains.
  m.pixels = prete && m.element === 'sable' ? echantillonner(visage) : null;
  return (m.visage = visage);
}
const GRILLE = 20;
/** Les couleurs de la carte, pour que ses grains en gardent la teinte. */
function echantillonner(visage) {
  const petit = nouvelleToile(GRILLE, GRILLE), c = petit.getContext('2d', { willReadFrequently: true });
  c.drawImage(visage, 0, 0, GRILLE, GRILLE);
  try { return c.getImageData(0, 0, GRILLE, GRILLE).data; } catch { return null; }
}
function couleurGrain(m, g, vers, part) {
  if (g.teinte) return g.teinte;
  if (!m.pixels) return rgba(vers.map((v) => Math.round(v * g.ombre)), 1);
  const o = (Math.min(GRILLE - 1, Math.floor(g.v * GRILLE)) * GRILLE + Math.min(GRILLE - 1, Math.floor(g.u * GRILLE))) * 4;
  return (g.teinte = rgba(vers.map((v, i) => Math.round((v * part + m.pixels[o + i] * (1 - part)) * g.ombre)), 1));
}

function dessinerCarte(ctx, m, ms) {
  const p = avancee(ms), { element, toile, width: w, height: h } = m;
  if (ms >= PRISE_MORT + DEFAITE) return;
  const visage = visageDe(m), c = toile.getContext('2d'), [teinte, force] = TEINTES[element];
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
  c.clearRect(0, 0, toile.width, toile.height); c.drawImage(visage, 0, 0);
  c.globalCompositeOperation = 'source-atop'; c.globalAlpha = force * lisse(20, PRISE_MORT + 160, ms);
  c.fillStyle = rgba(teinte, 1); c.fillRect(0, 0, toile.width, toile.height);
  c.globalAlpha = 1;
  const { bande, table } = LISIERES[element];
  graverChamp(m.champ, p, bande, table);
  c.drawImage(m.champ.lisiere, 0, 0, toile.width, toile.height);
  c.globalCompositeOperation = 'destination-in'; c.drawImage(m.champ.masque, 0, 0, toile.width, toile.height);
  const secousse = Math.sin(ms * .09) * w * .012 * lisse(0, 90, ms) * (1 - lisse(PRISE_MORT, PRISE_MORT + 220, ms));
  ctx.save(); ctx.translate(m.x + secousse, m.y); ctx.rotate(m.angle);
  // L'eau s'arrête au sol : rien de la carte ne coule sous sa flaque.
  if (element === 'eau') { ctx.beginPath(); const sol = h * (.5 - .14 * lisse(0, .3, p)); ctx.rect(-w, -h, w * 2, h + sol); ctx.ellipse(0, sol, w * .56, h * .16, 0, 0, Math.PI); ctx.clip(); }
  if (element === 'tenebres') { const s = 1 - .16 * p; ctx.scale(s, s); }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  if (element === 'eau') {
    // La carte s'affaisse : chaque bande coule à son rythme.
    const n = m.coulures.length, l = toile.width / n;
    for (let i = 0; i < n; i += 1) {
      const glisse = h * .34 * p * p * (m.coulures[i] * .6 + m.coulures[(i + 1) % n] * .4);
      ctx.drawImage(toile, i * l, 0, l, toile.height, -w / 2 + i * w / n, -h / 2 + glisse, w / n + .6, h + glisse * .25);
    }
  } else {
    ctx.drawImage(toile, -w / 2, -h / 2, w, h);
    // La lisière brûle d'elle-même : une seconde pose, en lumière.
    if (element !== 'sable' && p > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55; ctx.drawImage(m.champ.lisiere, -w / 2, -h / 2, w, h); }
  }
  ctx.restore();
}

function dessinerGlace(ctx, m, ms, densite) {
  const { width: w, height: h, toile } = m, apres = ms - PRISE_MORT;
  const visage = visageDe(m), c = toile.getContext('2d'), eclats = m.p.eclats;
  const fendre = (ct, e) => { ct.beginPath(); e.forme.forEach((p, i) => (i ? ct.lineTo(p.x, p.y) : ct.moveTo(p.x, p.y))); ct.closePath(); };
  if (apres < 0) {
    const gel = lisse(0, PRISE_MORT * .8, ms), [teinte, force] = TEINTES.neige;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, toile.width, toile.height); c.drawImage(visage, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = force * gel; c.fillStyle = rgba(teinte, 1); c.fillRect(0, 0, toile.width, toile.height);
    // Les fêlures courent juste avant la cassure.
    const fele = clamp01((ms - PRISE_MORT * .45) / (PRISE_MORT * .55));
    c.setTransform(densite, 0, 0, densite, 0, 0); c.globalAlpha = .9; c.strokeStyle = 'rgb(250,254,255)'; c.lineWidth = .7;
    for (const e of eclats) if (e.rang < fele) { c.globalAlpha = .45 + .4 * Math.abs(Math.sin(e.phase)); fendre(c, e); c.stroke(); }
    ctx.save(); ctx.translate(m.x + Math.sin(ms * .11) * w * .012 * gel, m.y); ctx.rotate(m.angle);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.drawImage(toile, -w / 2, -h / 2, w, h); ctx.restore();
    return;
  }
  const s = apres / 1000, frein = (1 - Math.exp(-2.6 * s)) / 2.6;
  for (const e of eclats) {
    const k = apres / e.vie; if (k >= 1) continue;
    const { x0, y0, l, t } = e;
    if (!e.morceau) {
      e.morceau = nouvelleToile(l * densite, t * densite);
      const ct = e.morceau.getContext('2d');
      ct.setTransform(densite, 0, 0, densite, -x0 * densite, -y0 * densite);
      fendre(ct, e); ct.save(); ct.clip(); ct.drawImage(visage, 0, 0, w, h);
      ct.fillStyle = rgba(TEINTES.neige[0], .3); ct.fillRect(x0, y0, l, t); ct.restore();
      ct.strokeStyle = 'rgba(240,250,255,.8)'; ct.lineWidth = .9; ct.stroke();
    }
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.angle);
    ctx.translate(e.x - w / 2 + e.vx * frein, e.y - h / 2 + e.vy * frein + h * 1.5 * s * s); ctx.rotate(e.spin * s);
    // L'éclat bascule en volant et accroche la lumière.
    const face = Math.cos(e.bascule * s); ctx.scale(Math.max(.12, Math.abs(face)), 1);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1 - k ** 2.2; ctx.drawImage(e.morceau, x0 - e.x, y0 - e.y, l, t);
    const reflet = Math.max(0, Math.sin(e.bascule * s * 1.7 + e.phase)) ** 6 * (1 - k);
    if (reflet > .05) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = reflet * .8; ctx.drawImage(e.morceau, x0 - e.x, y0 - e.y, l, t); }
    ctx.restore();
  }
}

// ── Autour de la carte ──────────────────────────────────────────────────────
const FUMEES = { braise: [[34, 24, 22], .4], foudre: [[70, 80, 102], .3], sable: [[196, 150, 92], .36], eau: [[128, 196, 226], .2],
  neige: [[214, 234, 248], .36], tenebres: [[16, 4, 30], .62], poison: [[52, 84, 20], .42] };
const TRACES = { braise: [[8, 5, 5], .62], foudre: [[6, 8, 16], .6], sable: [[150, 108, 60], .34], eau: [[10, 48, 92], .5], neige: [[190, 222, 244], .34], tenebres: [[4, 0, 10], .82], poison: [[22, 40, 8], .56] };

/** Au sol et derrière la carte : l'ombre de l'élément, puis sa fumée. */
function dessinerFond(c, m, ms) {
  const { width: w, height: h, element } = m, [sol, force] = TRACES[element];
  const trace = force * lisse(PRISE_MORT * .6, PRISE_MORT + 420, ms) * (1 - lisse(TRACE + 60, 1180, ms));
  c.globalCompositeOperation = 'source-over';
  if (trace > .004) {
    const bas = element === 'sable' || element === 'eau' ? .5 : .12, haut = element === 'sable' || element === 'eau' ? .2 : .62;
    c.save(); c.translate(m.x, m.y + h * bas); c.scale(1, h * haut / (w * .72));
    tache(c, sol, 0, 0, w * .72, trace, .3); tache(c, sol, -w * .24, w * .05, w * .4, trace * .6); tache(c, sol, w * .28, -w * .04, w * .36, trace * .6); c.restore();
  }
}
function dessinerFumees(c, m, ms) {
  const [couleur, force] = FUMEES[m.element];
  c.globalCompositeOperation = 'source-over';
  for (const f of m.p.fumees) {
    const k = (ms - f.t0) / f.vie; if (k <= 0 || k >= 1) continue;
    const e = 1 - (1 - k) ** 1.8;
    tache(c, couleur, m.x + f.x + f.dx * e + Math.sin(k * 5 + (f.phase ?? 0)) * m.width * .05, m.y + f.y + f.dy * e, f.rayon * (.6 + 1.3 * k), force * Math.sin(Math.PI * k));
  }
}
function dessinerLumiere(c, m, ms, eclat) {
  const { halo, lueur, coeur, force } = LUEURS[m.element], grand = Math.max(m.width, m.height), sec = m.element === 'neige' || m.element === 'foudre';
  // Une seule montée de lumière par mort, jamais de clignotement.
  const e = sec ? lisse(PRISE_MORT - 70, PRISE_MORT, ms) * Math.exp(-Math.max(0, ms - PRISE_MORT) / 150) : lisse(0, PRISE_MORT + 120, ms) * (1 - lisse(PRISE_MORT + 260, PRISE_MORT + DEFAITE + 160, ms));
  if (e < .01) return;
  const vacille = m.element === 'braise' ? .93 + .07 * Math.sin(ms * .021 + m.x) : 1;
  tache(c, halo, m.x, m.y, grand * 1.75, force * e * vacille * eclat); tache(c, lueur, m.x, m.y, grand * .85, force * .7 * e * eclat);
  if (sec) tache(c, coeur, m.x, m.y, grand * .55, .7 * e * eclat);
}

function dessinerFlammes(c, m, ms) {
  for (const f of m.p.flammes) {
    const k = (ms - f.t0 + 40) / f.vie; if (k <= 0 || k >= 1) continue;
    const i = Math.min(FLAMME.length - 1, Math.floor(k * FLAMME.length)), t = f.rayon * (k < .18 ? .4 + k * 3.4 : 1.12 * (1 - k * .82));
    c.save(); c.translate(m.x + f.x + f.dx * k + Math.sin(k * 7 + f.phase) * m.width * .045, m.y + f.y + f.dy * k ** 1.15); c.scale(1, f.haut);
    tache(c, FLAMME[i], 0, 0, t, .72 * lisse(0, .12, k) * (1 - k) ** .8); c.restore();
  }
}

function dessinerMatiere(ctx, m, ms) {
  const { p, element, width: w, height: h } = m, teinte = LUEURS[element], fin = 1 - lisse(TRACE + 80, 1180, ms);
  const vifs = (points, rayon = 2.4) => {
    ctx.globalCompositeOperation = 'lighter';
    for (const b of points) {
      const k = (ms - b.t0) / b.vie; if (k <= 0 || k >= 1) continue;
      const x = m.x + b.x + b.dx * k + Math.sin(k * 8 + b.phase) * w * .05, y = m.y + b.y + b.dy * (1 - (1 - k) ** 1.6);
      tache(ctx, k < .45 ? teinte.lueur : teinte.halo, x, y, b.taille * rayon * 1.5, .6 * (1 - k)); tache(ctx, teinte.coeur, x, y, b.taille * rayon * .55, .95 * (1 - k), .3);
    }
  };
  if (element === 'sable') {
    ctx.globalCompositeOperation = 'source-over';
    for (const g of p.tas) { const k = lisse(g.t0, g.t0 + 90, ms) * fin; if (k <= .01) continue; ctx.globalAlpha = k; ctx.fillStyle = (g.teinte ??= rgba([226, 178, 108].map((v) => Math.round(v * g.ombre)), 1)); ctx.fillRect(m.x + g.x, m.y + g.y - (1 - k) * 3, g.taille * 1.3, g.taille); }
    for (const g of p.grains) {
      const k = (ms - g.t0) / g.vie; if (k <= 0 || k >= 1) continue;
      // Le grain se détache, le vent le soulève, puis il retombe vers le sol.
      const x = m.x + g.x + g.dx * k ** 1.5, y = m.y + g.y - g.leve * Math.sin(Math.PI * Math.min(1, k * 1.2)) + (h * .5 - g.y) * k ** 3 * .75 + Math.sin(k * 9 + g.phase) * h * .015;
      ctx.globalAlpha = Math.min(1, 3.2 * (1 - k)); ctx.fillStyle = couleurGrain(m, g, [232, 186, 116], .62); ctx.fillRect(x, y, g.taille * (1 + k), g.taille);
    }
  } else if (element === 'eau') {
    const nappe = lisse(PRISE_MORT + 60, PRISE_MORT + 460, ms) * fin;
    ctx.globalCompositeOperation = 'lighter';
    if (nappe > .01) { ctx.save(); ctx.translate(m.x, m.y + h * .5); ctx.scale(1, .24); tache(ctx, teinte.halo, 0, 0, w * .8, .5 * nappe); tache(ctx, teinte.lueur, -w * .16, -w * .1, w * .34, .42 * nappe); ctx.restore(); }
    for (const o of p.ondes) {
      const k = (ms - o.t0) / o.vie; if (k <= 0 || k >= 1) continue;
      const x = o.rayon * (.15 + .85 * Math.sqrt(k));
      for (const [e, a] of [[5, .1], [1.1, .32]]) { ctx.globalAlpha = a * (1 - k) ** 1.4; ctx.strokeStyle = rgba(teinte.lueur, 1); ctx.lineWidth = e; ctx.beginPath(); ctx.ellipse(m.x, m.y + h * .5, x, x * .24, 0, 0, 6.2832); ctx.stroke(); }
    }
    const goutte = (x, y, vx, vy, t, a) => { const l = Math.hypot(vx, vy) || 1; ctx.globalAlpha = a * .5; ctx.strokeStyle = rgba(teinte.lueur, 1); ctx.lineWidth = t * .6; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / l * t * 3.4, y - vy / l * t * 3.4); ctx.stroke(); tache(ctx, teinte.coeur, x, y, t * 1.1, a * .8, .35); };
    ctx.lineCap = 'round';
    for (const g of p.gouttes) { const k = (ms - g.t0) / g.vie; if (k > 0 && k < 1) goutte(m.x + g.x + g.dx * k, m.y + g.y + g.chute * k * k, 0, 1, g.taille, .75 * (1 - k ** 3) * (g.y + g.chute * k * k < h * (.46 + .06 * Math.sin(g.phase)))); }
    for (const g of p.gerbe) { const s = (ms - g.t0) / 1000, k = s * 1000 / g.vie; if (k > 0 && k < 1) goutte(m.x + g.x + g.vx * s, m.y + g.y + g.vy * s + h * 3.2 * s * s, g.vx, g.vy + h * 6.4 * s, g.taille, 1 - k ** 2); }
  } else if (element === 'braise') vifs(p.braises);
  else if (element === 'foudre') {
    ctx.globalCompositeOperation = 'source-over';
    for (const g of p.cendres) { const k = (ms - g.t0) / g.vie; if (k <= 0 || k >= 1) continue; ctx.globalAlpha = .9 * (1 - k); ctx.fillStyle = k < .22 ? rgba(teinte.lueur, 1) : (g.phase > 3 ? 'rgb(38,42,54)' : 'rgb(92,100,118)'); ctx.fillRect(m.x + g.x + g.dx * k + Math.sin(k * 6 + g.phase) * w * .04, m.y + g.y + g.dy * k, g.taille, g.taille * .8); }
  } else if (element === 'neige') {
    ctx.globalCompositeOperation = 'source-over';
    for (const g of p.poudre) { const k = (ms - g.t0) / g.vie; if (k > 0 && k < 1) tache(ctx, teinte.coeur, m.x + g.x + g.dx * k + Math.sin(k * 6 + g.phase) * w * .05, m.y + g.y + g.dy * k, g.taille * 1.7, .9 * Math.sin(Math.PI * k), .45); }
  } else {
    vifs(p.ames);
    for (const a of p.aspirees) { const k = (ms - a.t0) / a.vie; if (k <= 0 || k >= 1) continue; const d = a.loin * (1 - k * k), angle = a.angle + a.tourne * k; tache(ctx, teinte.lueur, m.x + Math.cos(angle) * d * .8, m.y + Math.sin(angle) * d, a.taille * 2.6, .85 * Math.sin(Math.PI * k), .3); }
  }
  if (p.etincelles) { ctx.save(); ctx.translate(m.x, m.y); dessinerEtincelles(ctx, p.etincelles, ms, teinte); ctx.restore(); }
}

/** La table s'assombrit autour des morts : l'opacité de la pénombre. */
export const penombreMorts = ({ morts }, temps) => .3 * Math.max(...morts.map((m) => {
  const ms = temps - m.retard;
  return lisse(0, PRISE_MORT, ms) * (1 - lisse(PRISE_MORT + DEFAITE * .7, 1100, ms));
}));

export function dessinerMorts(ctx, etat, temps) {
  const { vue: { w, h, densite }, morts, eclat } = etat;
  ctx.setTransform(densite, 0, 0, densite, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);
  const actives = morts.map((m) => [m, temps - m.retard]);
  if (temps >= DUREE_MORTS) return;
  enBasseDefinition(ctx, etat, 'fond', (c) => { for (const [m, ms] of actives) dessinerFond(c, m, ms); });
  ctx.globalCompositeOperation = 'lighter';
  enBasseDefinition(ctx, etat, 'lumiere', (c) => { c.globalCompositeOperation = 'lighter'; for (const [m, ms] of actives) dessinerLumiere(c, m, ms, eclat); });
  for (const [m, ms] of actives) if (m.element === 'neige') dessinerGlace(ctx, m, ms, densite); else dessinerCarte(ctx, m, Math.max(0, ms));
  ctx.globalCompositeOperation = 'source-over';
  enBasseDefinition(ctx, etat, 'fumees', (c) => { for (const [m, ms] of actives) dessinerFumees(c, m, ms); });
  if (morts.some((m) => m.element === 'braise')) {
    ctx.globalCompositeOperation = 'lighter';
    enBasseDefinition(ctx, etat, 'flammes', (c) => { c.globalCompositeOperation = 'lighter'; for (const [m, ms] of actives) if (m.element === 'braise') dessinerFlammes(c, m, ms); });
  }
  for (const [m, ms] of actives) dessinerMatiere(ctx, m, ms);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
