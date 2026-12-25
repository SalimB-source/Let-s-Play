/**
 * Les éclats de l'ouverture des boosters — moteur de particules, sans React.
 *
 * Tout est peint sur un seul canvas posé au-dessus de la table : éclats de
 * papier métallisé, étincelles, poussière de bois, lumière du sachet et du
 * coffret, déflagration d'une carte rare ou mythique. Le moteur ne tourne que
 * lorsqu'il reste quelque chose à peindre.
 *
 * Coordonnées en pixels CSS du canvas. `hasard` est injectable pour les tests.
 */

/** La palette de chaque rareté : bord coloré, cœur presque blanc. */
export const TEINTES_RARETE = Object.freeze({
  inhabituelle: Object.freeze(['#5fa8ff', '#d6ebff']),
  rare: Object.freeze(['#ffb935', '#fff0c2']),
  mythique: Object.freeze(['#a25bff', '#f0dcff', '#ffcf6b']),
});
const OR = ['#ffb84a', '#fff1c9'];
/** Au-delà, un vieux téléphone saccade : les plus anciennes cèdent la place. */
export const PARTICULES_MAX = 420;

const FREIN = { etincelle: 2.4, papier: 1.9, fumee: 2.8, lueur: 0 };

export function creerEclats(hasard = Math.random) {
  let particules = [];
  const entre = (a, b) => a + hasard() * (b - a);
  const parmi = (liste) => liste[Math.floor(hasard() * liste.length) % liste.length];
  const ajouter = (p) => { particules.push({ age: 0, vx: 0, vy: 0, g: 0, angle: 0, spin: 0, attente: 0, ...p }); };

  const etincelles = (n, x, y, { vitesse, teintes, vie = [.35, .9], cone = null, g = 260, attente = 0, etendue = 0, taille = [1, 2.4] }) => {
    for (let i = 0; i < n; i += 1) {
      const a = cone ? entre(cone[0], cone[1]) : entre(0, Math.PI * 2);
      const v = entre(vitesse * .25, vitesse);
      ajouter({ genre: 'etincelle', x: x + entre(-etendue, etendue), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, vie: entre(...vie), taille: entre(...taille), teinte: parmi(teintes), attente: attente + entre(0, .06) });
    }
  };
  const papiers = (n, x, y, { vitesse, teintes, cone, etendue = 0 }) => {
    for (let i = 0; i < n; i += 1) {
      const a = entre(cone[0], cone[1]), v = entre(vitesse * .3, vitesse);
      ajouter({ genre: 'papier', x: x + entre(-etendue, etendue), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 420, vie: entre(.8, 1.7), taille: entre(3, 8), teinte: parmi(teintes), angle: entre(0, 6), spin: entre(-9, 9), coins: [entre(.4, 1), entre(.4, 1), entre(.4, 1), entre(.4, 1)] });
    }
  };
  /** La poussière part du pourtour de la carte, pas de son centre. */
  const fumee = (n, { x, y, w, h }, { teinte, force = 90, attente = 0, alpha = .3 }) => {
    for (let i = 0; i < n; i += 1) {
      const a = entre(0, Math.PI * 2), c = Math.cos(a), s = Math.sin(a);
      ajouter({ genre: 'fumee', x: x + c * w * .48, y: y + s * h * .48, vx: c * entre(force * .4, force), vy: s * entre(force * .4, force), vie: entre(.5, 1.1), taille: entre(w * .12, w * .26), teinte, attente, alpha });
    }
  };
  const lueur = (x, y, rx, ry, teinte, vie, alpha = .8, attente = 0) => ajouter({ genre: 'lueur', x, y, rx, ry, teinte, vie, alpha, attente, taille: 1 });

  const EFFETS = {
    /** Un pas de déchirure : quelques paillettes là où passe le doigt. */
    dechire({ x, y }) {
      etincelles(3, x, y, { vitesse: 190, teintes: OR, cone: [-Math.PI * .95, -Math.PI * .05], vie: [.2, .5] });
      papiers(1, x, y, { vitesse: 160, teintes: ['#e9c479', '#a8742e'], cone: [-Math.PI * .9, -Math.PI * .1] });
    },
    /** Le sachet cède : la lumière monte par l'ouverture. */
    ouverture({ x, y, w }) {
      lueur(x, y - w * .35, w * 1.05, w * 1.35, '#ffc665', .95, .85);
      lueur(x, y, w * .75, w * .2, '#fff4d8', .5, 1);
      etincelles(56, x, y, { vitesse: 620, teintes: OR, cone: [-Math.PI * .82, -Math.PI * .18], etendue: w * .42, vie: [.4, 1.2] });
      papiers(18, x, y, { vitesse: 520, teintes: ['#f3d48f', '#b7832f', '#fff0c4', '#7b4f1c'], cone: [-Math.PI * .88, -Math.PI * .12], etendue: w * .42 });
    },
    /** Le coffret s'éveille : des braises convergent vers lui. */
    charge({ x, y, w }) {
      for (let i = 0; i < 80; i += 1) {
        const a = entre(0, Math.PI * 2), d = entre(.7, 1.2) * w, vie = entre(.35, .6);
        ajouter({ genre: 'etincelle', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * .8 / vie, vy: -Math.sin(a) * d * .8 / vie, vie, taille: entre(1, 2.6), teinte: parmi(OR), attente: entre(0, .45), libre: true });
      }
    },
    /** Le coffret éclate : une lumière plus large, qui le cache entièrement. */
    coffret({ x, y, w, h }) {
      lueur(x, y, w * .95, h * 1.25, '#ffb648', 1.5, .7);
      lueur(x, y, w * 1.05, h * 1.15, '#fff0c8', .9, 1);
      // Le trait de lumière et les étincelles partent de la jointure du couvercle.
      const jointure = y + h * .21;
      lueur(x, jointure, w * .72, h * .3, '#fffaf0', .7, 1);
      etincelles(110, x, jointure, { vitesse: 760, teintes: OR, etendue: w * .35, vie: [.5, 1.5], taille: [1, 3] });
      fumee(12, { x, y, w, h }, { teinte: '#c79a62', force: 170 });
    },
    /** Une carte ou un sachet touche le bois. */
    pose(zone) { fumee(7, zone, { teinte: '#b98d5c', force: 75, alpha: .26 }); },
    /** La carte se repose à l'endroit, avec l'éclat de sa rareté. */
    revelation(zone) {
      const { x, y, w, h, rarete } = zone;
      const teintes = TEINTES_RARETE[rarete];
      fumee(rarete === 'mythique' ? 20 : 8, zone, { teinte: '#b98d5c', force: rarete === 'mythique' ? 230 : 90 });
      if (!teintes) return;
      const mythique = rarete === 'mythique', rare = rarete === 'rare';
      const n = mythique ? 120 : rare ? 48 : 16;
      lueur(x, y, w * (mythique ? 2.1 : rare ? 1.35 : 1), h * (mythique ? 1.6 : rare ? 1.05 : .8), teintes[0], mythique ? 1.3 : .7, mythique ? .7 : rare ? .5 : .3);
      // Les étincelles jaillissent des bords pour laisser l'illustration lisible.
      for (let i = 0; i < n; i += 1) {
        const a = entre(0, Math.PI * 2), c = Math.cos(a), s = Math.sin(a);
        const v = entre(.25, 1) * (mythique ? 760 : rare ? 460 : 240);
        ajouter({ genre: 'etincelle', x: x + c * w * .5, y: y + s * h * .5, vx: c * v, vy: s * v, g: 130, vie: entre(.4, mythique ? 1.5 : .9), taille: entre(1, mythique ? 3.2 : 2.2), teinte: parmi(teintes) });
      }
    },
    /** La carte mythique se soulève : la lumière s'accumule dessous. */
    tension({ x, y, w, h }) {
      lueur(x, y, w * 1.25, h * 1, TEINTES_RARETE.mythique[0], 1.1, .6);
      for (let i = 0; i < 46; i += 1) {
        // Ces braises convergent vers la carte avant l'éclat.
        const a = entre(0, Math.PI * 2), d = entre(1.3, 2.4) * w, vie = entre(.45, .85);
        ajouter({ genre: 'etincelle', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d / vie, vy: -Math.sin(a) * d / vie, vie, taille: entre(1, 2.4), teinte: parmi(TEINTES_RARETE.mythique), attente: entre(0, .3), libre: true });
      }
    },
  };

  return {
    get nombre() { return particules.length; },
    emettre(nom, zone) {
      EFFETS[nom]?.({ w: 100, h: 140, ...zone });
      if (particules.length > PARTICULES_MAX) particules = particules.slice(-PARTICULES_MAX);
    },
    /** Avance de `dt` secondes ; rend vrai tant qu'il reste à peindre. */
    avancer(dt) {
      for (const p of particules) {
        if (p.attente > 0) { p.attente -= dt; continue; }
        p.age += dt;
        const frein = p.libre ? 1 : Math.exp(-FREIN[p.genre] * dt);
        p.vx *= frein; p.vy = p.vy * frein + (p.libre ? 0 : p.g * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.angle += p.spin * dt;
      }
      particules = particules.filter((p) => p.age < p.vie);
      return particules.length > 0;
    },
    dessiner(ctx, halo) {
      for (const p of particules) {
        if (p.attente > 0) continue;
        const t = p.age / p.vie;
        if (p.genre === 'papier') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = Math.min(1, (1 - t) * 3);
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.scale(1, Math.cos(p.angle * 2.3));
          ctx.fillStyle = p.teinte; const s = p.taille, [a, b, c, d] = p.coins;
          ctx.beginPath(); ctx.moveTo(-s * a, -s * b * .6); ctx.lineTo(s * c, -s * d * .5); ctx.lineTo(s * b, s * a * .7); ctx.lineTo(-s * d, s * c * .5); ctx.closePath(); ctx.fill(); ctx.restore();
        } else if (p.genre === 'fumee') {
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = p.alpha * (1 - t) * Math.min(1, t * 8);
          const r = p.taille * (1 + t * 1.6);
          ctx.drawImage(halo(p.teinte), p.x - r, p.y - r, r * 2, r * 2);
        } else if (p.genre === 'lueur') {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.alpha * Math.min(1, t * 7) * (1 - t) ** 1.4;
          const k = .75 + t * .4;
          ctx.drawImage(halo(p.teinte), p.x - p.rx * k, p.y - p.ry * k, p.rx * 2 * k, p.ry * 2 * k);
        } else {
          ctx.globalCompositeOperation = 'lighter';
          const fin = 1 - t;
          ctx.globalAlpha = fin * .55; const r = p.taille * 4.5 * fin + 1;
          ctx.drawImage(halo(p.teinte), p.x - r, p.y - r, r * 2, r * 2);
          ctx.globalAlpha = fin; ctx.strokeStyle = p.teinte; ctx.lineWidth = p.taille * fin + .3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .022, p.y - p.vy * .022); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    },
  };
}
