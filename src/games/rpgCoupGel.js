/**
 * Le gel : un souffle froid part de la source et rampe jusqu'à la créature, le
 * givre pousse en fougères depuis les bords de sa carte, puis la glace prend
 * d'un coup. Le voile de `.rpg-card__frost` garde ensuite la carte gelée.
 */
import { clamp01, hasard, lisse, nouvelleToile, tache } from './rpgSortZoneCanvas.js';
import { bord, milieu } from './rpgTonnerre.js';
import { dessinerEtincelles, pointSurChemin, tracerChemin } from './rpgSillage.js';

const GIVRE = Object.freeze({ halo: [70, 156, 226], lueur: [168, 224, 255], coeur: [248, 254, 255] });
/** L'instant où la glace prend, lu aussi par la feuille (`--rpg-gel-prise`). */
export const PRISE_GEL = 380;
const DEBORD = .2;

/** Une fougère de givre : des rameaux à soixante degrés, comme un cristal. */
function pousser(r, sortie, x, y, angle, longueur, t0, niveau) {
  const pas = Math.max(3, Math.round(longueur / 5.5)), l = longueur / pas, duree = longueur * 2.4;
  const pli = (r() - .5) * .12;
  let px = x, py = y, a = angle;
  for (let i = 0; i < pas; i += 1) {
    a += pli + (r() - .5) * .14;
    const qx = px + Math.cos(a) * l, qy = py + Math.sin(a) * l, t = t0 + duree * i / pas;
    sortie.push({ x0: px, y0: py, x1: qx, y1: qy, t, e: (1 - i / pas * .7) * [1.15, .75, .5][niveau], a: [.9, .7, .5][niveau] });
    if (niveau < 2 && i > 0) for (const cote of [-1, 1]) if (r() < .86) pousser(r, sortie, qx, qy, a + cote * (1.047 + (r() - .5) * .12), longueur * (niveau ? .34 : .46) * (1 - i / pas * .85) * (.6 + r() * .6), t, niveau + 1);
    px = qx; py = qy;
  }
}

function preparerCarte(r, carte, source, retard, dense) {
  const { width: w, height: h } = carte, centre = milieu(carte), traits = [];
  const tiges = dense ? 26 : 13;
  for (let i = 0; i < tiges; i += 1) {
    const p = bord({ left: 0, top: 0, width: w, height: h }, (i + r() * .8) / tiges), vers = Math.atan2(h / 2 - p.y, w / 2 - p.x);
    const t0 = 90 + r() * 90;
    pousser(r, traits, p.x, p.y, vers + (r() - .5) * .9, Math.min(w, h) * (.15 + r() ** 1.6 * .36), t0, 0);
    // Une langue plus courte gagne la table autour de la carte.
    if (i % 2) pousser(r, traits, p.x, p.y, vers + Math.PI + (r() - .5) * 1.1, Math.min(w, h) * (.09 + r() * .09), t0, 1);
  }
  traits.sort((a, b) => a.t - b.t);
  const s = source ? milieu(source) : { x: centre.x, y: centre.y + h };
  const l = Math.hypot(centre.x - s.x, centre.y - s.y) || 1, n = { x: -(centre.y - s.y) / l, y: (centre.x - s.x) / l }, pli = (r() - .5) * l * .22;
  const chemin = tracerChemin([s, { x: s.x + (centre.x - s.x) * .5 + n.x * pli, y: s.y + (centre.y - s.y) * .5 + n.y * pli }, centre], 40);
  const nombre = dense ? 34 : 16;
  const souffle = Array.from({ length: nombre }, () => ({ t0: r() * 170, vie: 190 + r() * 90, ecart: (r() - .5) * h * .5, rayon: h * (.1 + r() * .16), grain: r() < .55, phase: r() * 6.28 }));
  const eclats = Array.from({ length: dense ? 26 : 14 }, () => {
    const p = bord(carte, r()), angle = Math.atan2(p.y - centre.y, p.x - centre.x) + (r() - .5) * .8, v = w * (.5 + r() * 1.7);
    return { x: p.x, y: p.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - h * .3, t0: PRISE_GEL + r() * 30, vie: 280 + r() * 380, taille: .8 + r() * 1.5, grand: h };
  });
  const brumes = Array.from({ length: dense ? 11 : 6 }, () => ({ x: (r() - .5) * w * 1.25, y: h * (.12 + r() * .45), dx: (r() - .5) * w * .5, t0: PRISE_GEL - 60 + r() * 200, vie: 560 + r() * 220, rayon: w * (.2 + r() * .24) }));
  const paillettes = Array.from({ length: dense ? 12 : 6 }, () => ({ x: r() * w, y: r() * h, t0: PRISE_GEL + 40 + r() * 420, vie: 170 + r() * 160, taille: 3 + r() * 5 }));
  return { carte, centre, n, traits, chemin, souffle, eclats, brumes, paillettes, retard, rang: 0, toile: null };
}

export function preparerGel(coup, vue) {
  const r = hasard(`gel|${coup.id}`), nombre = coup.gelees.length;
  const cartes = coup.gelees.map(({ carte, source }, i) => preparerCarte(r, carte, source, nombre > 1 ? (i * 5 % nombre) / nombre * 110 : 0, nombre <= 3));
  return { vue, cartes, eclat: 1 / Math.sqrt(nombre), file: [], suivies: coup.gelees.map((g) => g.carte) };
}

export const nuitGel = (etat, ms) => .36 * lisse(0, PRISE_GEL * .8, ms) * (1 - lisse(520, 1080, ms));

/** Le givre s'ajoute trait par trait sur sa toile : rien n'est repeint. */
function faireGivre(c, densite, ms) {
  const { width: w, height: h } = c.carte, mx = w * DEBORD, my = h * DEBORD;
  if (!c.toile) { c.toile = nouvelleToile((w + 2 * mx) * densite, (h + 2 * my) * densite); c.rang = 0; }
  const ctx = c.toile.getContext('2d');
  if (c.rang && c.traits[c.rang - 1].t > ms) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.toile.width, c.toile.height); c.rang = 0; }
  ctx.setTransform(densite, 0, 0, densite, mx * densite, my * densite);
  ctx.lineCap = 'butt';
  for (; c.rang < c.traits.length && c.traits[c.rang].t <= ms; c.rang += 1) {
    const t = c.traits[c.rang];
    ctx.beginPath(); ctx.moveTo(t.x0, t.y0); ctx.lineTo(t.x1, t.y1);
    ctx.globalAlpha = .07 * t.a; ctx.strokeStyle = 'rgb(190,226,250)'; ctx.lineWidth = t.e * 6; ctx.stroke();
    ctx.globalAlpha = .78 * t.a; ctx.strokeStyle = 'rgb(240,249,255)'; ctx.lineWidth = t.e * .75; ctx.stroke();
  }
  return { x: c.carte.left - mx, y: c.carte.top - my, l: w + 2 * mx, t: h + 2 * my };
}

export function dessinerGel(ctx, etat, temps, decalage) {
  for (const [n, c] of etat.cartes.entries()) {
    const ms = temps - c.retard, d = decalage(n), { width: w, height: h } = c.carte;
    if (ms <= 0) continue;
    // Le souffle : une nappe basse, chargée de poudre, qui rampe vers la carte.
    if (ms < 480) for (const p of c.souffle) {
      const k = (ms - p.t0) / p.vie; if (k <= 0 || k >= 1) continue;
      const q = pointSurChemin(c.chemin, k), ecart = p.ecart * (.35 + .65 * Math.sin(Math.PI * k)) + Math.sin(k * 7 + p.phase) * h * .05;
      const x = q.x + c.n.x * ecart + d.x * k, y = q.y + c.n.y * ecart + d.y * k;
      ctx.globalCompositeOperation = 'source-over'; tache(ctx, [186, 222, 244], x, y, p.rayon * (.7 + k), .3 * Math.sin(Math.PI * k));
      if (p.grain) { ctx.globalCompositeOperation = 'lighter'; tache(ctx, GIVRE.coeur, x + c.n.x * ecart * .3, y + c.n.y * ecart * .3, 2.4, .9 * Math.sin(Math.PI * k), .4); }
    }
    ctx.save(); ctx.translate(d.x, d.y);
    const prise = ms - PRISE_GEL, fonte = 1 - lisse(560, 1050, ms);
    ctx.globalCompositeOperation = 'source-over';
    // La glace gagne la carte, plus épaisse à l'instant où elle prend.
    const voile = lisse(120, PRISE_GEL, ms) * (1 - lisse(PRISE_GEL, 760, ms));
    if (voile > .004) { tache(ctx, [150, 206, 240], c.centre.x, c.centre.y, h * .82, .46 * voile); }
    if (ms > 90 && fonte > .004) {
      const { x, y, l, t } = faireGivre(c, etat.vue.densite, ms);
      ctx.globalAlpha = fonte; ctx.drawImage(c.toile, x, y, l, t);
      if (prise > -30 && prise < 260) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .75 * Math.exp(-Math.max(0, prise) / 90); ctx.drawImage(c.toile, x, y, l, t); }
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const b of c.brumes) {
      const k = (ms - b.t0) / b.vie;
      if (k > 0 && k < 1) tache(ctx, [198, 226, 244], c.centre.x + b.x + b.dx * k, c.centre.y + b.y + h * .08 * k, b.rayon * (.7 + .8 * k), .24 * Math.sin(Math.PI * k));
    }
    ctx.globalCompositeOperation = 'lighter';
    if (prise >= 0 && prise < 520) {
      const e = Math.exp(-prise / 85) * etat.eclat;
      tache(ctx, GIVRE.halo, c.centre.x, c.centre.y, h * 1.9, .55 * e); tache(ctx, GIVRE.lueur, c.centre.x, c.centre.y, h * .85, .62 * e);
      const onde = clamp01(prise / 420), rayon = h * (.45 + .85 * (1 - (1 - onde) ** 2.4));
      if (onde < 1) {
        const g = ctx.createRadialGradient(c.centre.x, c.centre.y, rayon * .35, c.centre.x, c.centre.y, rayon);
        g.addColorStop(0, 'rgba(120,196,246,0)'); g.addColorStop(.75, 'rgba(196,234,255,.17)'); g.addColorStop(1, 'rgba(168,224,255,0)');
        ctx.globalAlpha = (1 - onde) ** 1.5 * etat.eclat; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.centre.x, c.centre.y, rayon, 0, Math.PI * 2); ctx.fill();
      }
    }
    for (const p of c.paillettes) {
      const k = (ms - p.t0) / p.vie; if (k <= 0 || k >= 1) continue;
      const e = Math.sin(Math.PI * k), x = c.carte.left + p.x, y = c.carte.top + p.y;
      tache(ctx, GIVRE.lueur, x, y, p.taille * 1.5 * e, .55 * e); tache(ctx, GIVRE.coeur, x, y, p.taille * .4, e, .4);
    }
    dessinerEtincelles(ctx, c.eclats, ms, GIVRE);
    ctx.restore();
  }
}
