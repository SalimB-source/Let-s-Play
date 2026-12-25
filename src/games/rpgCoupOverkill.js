/**
 * L'Overkill : la force en trop s'amasse sur la cible, la crève, puis la
 * traverse d'un jet de braise et de sang jusqu'à la créature de derrière et
 * au sorcier. La table reste fendue sous la cible.
 */
import { clamp01, hasard, lisse, tache } from './rpgSortZoneCanvas.js';
import { aPeindre, milieu, peindreFissures, tracerFissures } from './rpgTonnerre.js';
import { dessinerEtincelles, dessinerSillage, pointSurChemin, tracerChemin, tracerSillage } from './rpgSillage.js';

const SANG = Object.freeze({ halo: [205, 14, 18], lueur: [255, 104, 58], coeur: [255, 240, 218] });
/** La percée commence quand la cible cède. */
export const IMPACT_OVERKILL = 230;
const CHARGE = 95, PERCEE = 150;

export function preparerOverkill(coup, vue) {
  const r = hasard(`overkill|${coup.id}`);
  const { source, cible, arrivees } = coup;
  const s = milieu(source), c = milieu(cible), grand = Math.max(cible.width, cible.height);
  const lance = (de, a, largeur, fils) => {
    const l = Math.hypot(a.x - de.x, a.y - de.y) || 1, n = { x: -(a.y - de.y) / l, y: (a.x - de.x) / l }, courbe = (r() - .5) * l * .08;
    const chemin = tracerChemin([de, { x: (de.x + a.x) / 2 + n.x * courbe, y: (de.y + a.y) / 2 + n.y * courbe }, a], 48);
    return tracerSillage(r, chemin, { largeur, fils, bord: 0, pointe: .34, profil: (k) => .2 + .8 * Math.sin(Math.PI * (.12 + k * .8)) });
  };
  const loin = Math.max(1, ...arrivees.map((a) => Math.hypot(milieu(a).x - c.x, milieu(a).y - c.y)));
  const percees = arrivees.map((carte) => {
    const but = milieu(carte), part = Math.hypot(but.x - c.x, but.y - c.y) / loin;
    return { carte, but, debut: IMPACT_OVERKILL + 25 + PERCEE * part, sillage: lance(c, but, Math.min(cible.width * .8, 120), 46) };
  });
  // La gerbe suit la percée ; sans sortie connue, elle prolonge le coup.
  const vers = percees[0]?.but ?? { x: c.x * 2 - s.x, y: c.y * 2 - s.y }, axe = Math.atan2(vers.y - c.y, vers.x - c.x);
  const gerbe = (centre, carte, t0, nombre, ouverture) => Array.from({ length: nombre }, () => {
    const angle = axe + (r() - .5) * ouverture, v = carte.width * (1.2 + r() * 4);
    return { x: centre.x + (r() - .5) * carte.width * .75, y: centre.y + (r() - .5) * carte.height * .5, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
      t0: t0 + r() * 45, vie: 300 + r() * 520, taille: .8 + r() * 1.9, grand: carte.height };
  });
  const etincelles = [...gerbe(c, cible, IMPACT_OVERKILL, 58, 1.9), ...percees.flatMap((p) => gerbe(p.but, cible, p.debut, 24, 3.6))];
  // Des esquilles sombres au bord incandescent : ce qui reste de la garde.
  const esquilles = Array.from({ length: 22 }, () => {
    const angle = axe + (r() - .5) * 2.3, v = grand * (.9 + r() * 2.6), taille = grand * (.01 + r() ** 2 * .03);
    return { x: c.x + (r() - .5) * cible.width * .7, y: c.y + (r() - .5) * cible.height * .6, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, spin: (r() - .5) * 16, phase: r() * 6.28, vie: 420 + r() * 420,
      forme: Array.from({ length: 4 }, (_, i) => { const a = i / 4 * 6.28 + r() * .9, d = taille * (.45 + r()); return [Math.cos(a) * d * 1.7, Math.sin(a) * d]; }) };
  });
  const amorces = Array.from({ length: 34 }, () => ({ angle: r() * 6.28, loin: grand * (.7 + r() * .9), t0: r() * 110, taille: 1 + r() * 2.2, tourne: .5 + r() * .7 }));
  const fumees = Array.from({ length: 13 }, (_, i) => {
    const but = percees.length ? percees[i % percees.length].but : vers, k = r() ** 1.4 * .8;
    return { x: c.x + (but.x - c.x) * k + (r() - .5) * grand * .4, y: c.y + (but.y - c.y) * k + (r() - .5) * grand * .3, t0: IMPACT_OVERKILL + 40 + r() * 170, vie: 560 + r() * 260, rayon: grand * (.18 + r() * .26) };
  });
  const fentes = tracerFissures(r, c, { ...cible, width: cible.width * .95, height: cible.height * .95 });
  const fissures = aPeindre(() => peindreFissures(vue, fentes, coup.cartes, SANG));
  return { c, grand, charge: lance(s, c, Math.min(cible.width * .5, 74), 24), percees, etincelles, esquilles, amorces, fumees, fissures, file: [fissures], suivies: arrivees };
}

export const nuitOverkill = (etat, ms) => .5 * lisse(0, 200, ms) * (1 - lisse(480, 1080, ms));

export function dessinerOverkill(ctx, etat, ms, decalage) {
  const { c, grand } = etat, apres = ms - IMPACT_OVERKILL;
  ctx.globalCompositeOperation = 'source-over';
  if (apres > 0) {
    const { toile, x, y, l, t } = etat.fissures(), alpha = lisse(0, 45, apres) * (1 - lisse(600, 1130, ms));
    if (alpha > .004) { ctx.globalAlpha = alpha; ctx.drawImage(toile, x, y, l, t); }
  }
  for (const f of etat.fumees) {
    const k = (ms - f.t0) / f.vie;
    if (k > 0 && k < 1) tache(ctx, [46, 22, 24], f.x, f.y - grand * .3 * k, f.rayon * (.6 + 1.1 * k), .42 * Math.sin(Math.PI * k));
  }
  ctx.globalCompositeOperation = 'lighter';
  // La force s'amasse : des braises aspirées par la cible.
  if (ms < IMPACT_OVERKILL) {
    const amas = lisse(20, IMPACT_OVERKILL, ms);
    tache(ctx, SANG.halo, c.x, c.y, grand * (1.05 - .4 * amas), .55 * amas);
    for (const a of etat.amorces) {
      const k = clamp01((ms - a.t0) / (IMPACT_OVERKILL - a.t0));
      if (k <= 0) continue;
      const d = a.loin * (1 - k * k), angle = a.angle + a.tourne * k;
      tache(ctx, SANG.lueur, c.x + Math.cos(angle) * d, c.y + Math.sin(angle) * d, a.taille * 2.6, .9 * Math.sin(Math.PI * Math.min(.9, k)), .3);
    }
  }
  // L'attaquant enfonce sa charge dans la cible.
  const pousse = clamp01((ms - CHARGE) / (IMPACT_OVERKILL - CHARGE));
  if (pousse > 0 && ms < 480) dessinerSillage(ctx, etat.charge, clamp01((ms - CHARGE - 110) / 150), pousse ** 1.6, 1 - lisse(270, 470, ms), SANG);
  if (apres >= 0 && apres < 620) {
    const e = Math.exp(-apres / 95);
    tache(ctx, SANG.halo, c.x, c.y, grand * 2.8, .42 * e); tache(ctx, SANG.lueur, c.x, c.y, grand * 1.05, .8 * e);
    tache(ctx, [255, 255, 255], c.x, c.y, grand * .4, e, .2);
    const onde = clamp01(apres / 400), rayon = grand * (.35 + 1.7 * (1 - (1 - onde) ** 2.4));
    if (onde < 1) {
      const g = ctx.createRadialGradient(c.x, c.y, rayon * .3, c.x, c.y, rayon);
      g.addColorStop(0, 'rgba(205,14,18,0)'); g.addColorStop(.7, 'rgba(255,84,48,.2)'); g.addColorStop(1, 'rgba(255,104,58,0)');
      ctx.globalAlpha = (1 - onde) ** 1.6; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, rayon, 0, Math.PI * 2); ctx.fill();
    }
  }
  for (const [n, p] of etat.percees.entries()) {
    const debut = IMPACT_OVERKILL + 10, k = clamp01((ms - debut) / (p.debut - debut));
    if (k <= 0) continue;
    const d = decalage(n), x = p.but.x + d.x, y = p.but.y + d.y;
    dessinerSillage(ctx, p.sillage, lisse(0, 1, (ms - p.debut - 30) / 260), 1 - (1 - k) ** 1.5, 1 - lisse(p.debut + 60, p.debut + 330, ms), SANG);
    if (k >= 1) {
      const e = Math.exp(-(ms - p.debut) / 100);
      tache(ctx, SANG.halo, x, y, grand * 1.5, .5 * e); tache(ctx, SANG.lueur, x, y, grand * .62, .8 * e); tache(ctx, [255, 255, 255], x, y, grand * .24, .9 * e, .2);
    }
  }
  if (apres > 0) for (const q of etat.esquilles) {
    const k = apres / q.vie; if (k >= 1) continue;
    const s = apres / 1000, f = (1 - Math.exp(-3 * s)) / 3, angle = q.phase + q.spin * s;
    ctx.save(); ctx.translate(q.x + q.vx * f, q.y + q.vy * f + grand * 1.3 * s * s); ctx.rotate(angle);
    ctx.beginPath(); q.forme.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = lisse(0, 70, apres) * (1 - k ** 2); ctx.fillStyle = 'rgb(58,14,12)'; ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) ** 1.4; ctx.strokeStyle = k < .3 ? 'rgb(255,190,120)' : 'rgb(230,62,28)'; ctx.lineWidth = .8; ctx.stroke();
    ctx.restore();
  }
  dessinerEtincelles(ctx, etat.etincelles, ms, SANG);
}
