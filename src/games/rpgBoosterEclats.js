/**
 * Les éclats de l'ouverture des boosters — moteur de particules, sans React.
 *
 * Tout est peint sur un seul canvas posé au-dessus de la table : éclats de
 * papier métallisé, étincelles, poussière de bois, lumière du sachet et du
 * coffret, morceaux et pièces de son explosion, déflagration d'une carte rare ou mythique. Le moteur ne tourne que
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

const FREIN = { etincelle: 2.4, papier: 1.9, fumee: 2.8, lueur: 0, onde: 0, rayon: 0, morceau: 1.5, piece: 2.1 };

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

  /** Découpe la peinture en éclats triangulaires, chacun gardant sa place de départ. */
  const morceaux = (image, { x, y, w, h }, force, table) => {
    const C = 5, L = 4;
    const grille = Array.from({ length: L + 1 }, (_, j) => Array.from({ length: C + 1 }, (_, i) => [
      (i / C - .5 + (i > 0 && i < C ? entre(-.07, .07) : 0)) * w,
      (j / L - .5 + (j > 0 && j < L ? entre(-.08, .08) : 0)) * h,
    ]));
    for (let j = 0; j < L; j += 1) for (let i = 0; i < C; i += 1) {
      const [a, b, c, d] = [grille[j][i], grille[j][i + 1], grille[j + 1][i + 1], grille[j + 1][i]];
      for (const coins of hasard() < .5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
        const cx = (coins[0][0] + coins[1][0] + coins[2][0]) / 3, cy = (coins[0][1] + coins[1][1] + coins[2][1]) / 3;
        const sens = Math.atan2(cy, cx) + entre(-.35, .35), v = entre(.45, 1.55) * force;
        const xs = coins.map((q) => q[0]), ys = coins.map((q) => q[1]);
        const gx = Math.min(...xs), gy = Math.min(...ys), gw = Math.max(...xs) - gx, gh = Math.max(...ys) - gy;
        // Seul le morceau utile de l'image est lu : un téléphone n'en redessine pas quarante entières.
        const ex = image.naturalWidth / w, ey = image.naturalHeight / h;
        const source = [(gx + w / 2) * ex, (gy + h / 2) * ey, gw * ex, gh * ey];
        ajouter({ genre: 'morceau', table, x: x + cx, y: y + cy, coins: coins.map((q) => [q[0] - cx, q[1] - cy]), image, source, cadre: [gx - cx, gy - cy, gw, gh], vx: Math.cos(sens) * v, vy: Math.sin(sens) * v, vie: entre(1.1, 1.7), angle: 0, spin: entre(-4, 4), bascule: entre(-7, 7), saut: entre(.25, 1.1), taille: 1 });
      }
    }
  };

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
    charge({ x, y, w, h, teintes = OR }) {
      for (let i = 0; i < 80; i += 1) {
        const a = entre(0, Math.PI * 2), d = entre(.7, 1.2) * w, vie = entre(.35, .6);
        ajouter({ genre: 'etincelle', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: -Math.cos(a) * d * .8 / vie, vy: -Math.sin(a) * d * .8 / vie, vie, taille: entre(1, 2.6), teinte: parmi(teintes), attente: entre(0, .45), libre: true });
      }
      // Il se fissure : des rais de lumière s'échappent, de plus en plus longs.
      for (let i = 0; i < 9; i += 1) ajouter({ genre: 'rayon', x: x + entre(-.3, .3) * w, y: y + entre(-.1, .25) * h, angle: entre(0, Math.PI * 2), spin: entre(-.3, .3), vie: entre(.4, .6), taille: w * (.35 + i * .07), largeur: entre(.04, .09), teinte: parmi(teintes), attente: .3 + i * .06 });
    },
    /**
     * Le coffret explose : onde de choc, morceaux du coffret lui-même, pluie de
     * pièces. `image` est sa peinture ; sans elle, l'explosion se passe d'éclats.
     * Sans `table` dessous, morceaux et pièces ne portent pas d'ombre.
     */
    coffret({ x, y, w, h, image, teintes = OR, feu = '#ff9d2e', table = true }) {
      const jointure = y + h * .21, force = Math.max(w, 300);
      ajouter({ genre: 'onde', x, y, vie: .75, taille: w * 1.7, teinte: '#ffd98a' });
      ajouter({ genre: 'onde', x, y, vie: .95, taille: w * 1.25, teinte: '#ff9a3c', attente: .09 });
      fumee(22, { x, y, w, h }, { teinte: '#c79a62', force: 420, alpha: .42 });
      lueur(x, y, w * 1.5, h * 1.8, feu, 2, .8);
      lueur(x, y, w * .9, h * 1.1, '#ffd27a', 1.3, .8);
      for (let i = 0; i < 16; i += 1) ajouter({ genre: 'rayon', x, y, angle: (i + entre(-.35, .35)) * Math.PI / 8, spin: entre(-.25, .25), vie: entre(.5, 1), taille: w * entre(.9, 1.8), largeur: entre(.035, .1), teinte: parmi(teintes) });
      if (image) morceaux(image, { x, y, w, h }, force, table);
      for (let i = 0; i < 44; i += 1) {
        const a = entre(0, Math.PI * 2), v = entre(.3, 2.2) * force;
        ajouter({ genre: 'piece', table, x: x + entre(-.3, .3) * w, y: jointure + entre(-.12, .12) * h, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8, vie: entre(1.2, 2.2), taille: entre(.015, .026) * force, angle: entre(0, 6), spin: entre(-5, 5), bascule: entre(9, 20), saut: entre(.6, 1.7) });
      }
      etincelles(130, x, jointure, { vitesse: 1250, teintes, etendue: w * .35, vie: [.4, 1.4], taille: [1, 3.4] });
      // Un seul éclair, très bref, au-dessus de tout le reste.
      lueur(x, y, w * 1.9, h * 2.3, '#fffaf0', .42, 1);
      lueur(x, jointure, w * .8, h * .5, '#ffffff', .6, 1);
    },
    /**
     * Un coup sur un coffre de quête : la jointure crache sa lumière et quelques
     * pièces sautent. `force` va de 1 à 3, coup après coup.
     */
    coup({ x, y, w, h, teintes = OR, force = 1 }) {
      fumee(5 + force * 2, { x, y: y + h * .25, w: w * .8, h: h * .4 }, { teinte: '#b98d5c', force: 110 + force * 50, alpha: .3 });
      lueur(x, y, w * (.5 + force * .14), h * (.42 + force * .12), teintes[0], .5, .7);
      for (let i = 0; i < 2 + force * 2; i += 1) ajouter({ genre: 'rayon', x: x + entre(-.3, .3) * w, y: y + entre(-.05, .1) * h, angle: entre(0, Math.PI * 2), spin: entre(-.3, .3), vie: entre(.35, .7), taille: w * entre(.45, .6 + force * .15), largeur: entre(.03, .08), teinte: parmi(teintes) });
      etincelles(16 * force, x, y, { vitesse: 420 + force * 160, teintes, etendue: w * .4, vie: [.3, .9], taille: [1, 2.8] });
      for (let i = 0; i < 2 * force; i += 1) ajouter({ genre: 'piece', x: x + entre(-.3, .3) * w, y, vx: entre(-1.1, 1.1) * w, vy: entre(-2.6, -1.5) * w, g: w * 5, vie: entre(.9, 1.3), taille: entre(.026, .038) * w, angle: entre(0, 6), spin: entre(-5, 5), bascule: entre(9, 20), saut: .3 });
    },
    /** Deux adversaires se font face : la faille qui les sépare crache ses braises
     * sur toute sa hauteur, penchée comme elle. */
    duel({ x, y, w, h, centre = false }) {
      const haut = x + w * (centre ? .11 : .5), bas = x - w * (centre ? .11 : -.28);
      lueur((haut + bas) / 2, y, w * .34, h * .75, '#ff9d3c', .6, .75);
      for (let i = 0; i < 130; i += 1) {
        const k = hasard(), cote = hasard() < .5 ? -1 : 1, v = entre(80, 720);
        ajouter({ genre: 'etincelle', x: haut + (bas - haut) * k, y: y - h / 2 + h * k, vx: cote * v, vy: entre(-.5, .35) * v, g: 320, vie: entre(.35, 1.3), taille: entre(1, 3), teinte: parmi(OR), attente: entre(0, .07) });
      }
    },
    /** Le butin rejoint le gain : des pièces convergent vers le compteur. */
    butin({ x, y, w }) {
      for (let i = 0; i < 26; i += 1) {
        const a = entre(0, Math.PI * 2), d = entre(.6, 1.5) * w, vie = entre(.35, .6);
        ajouter({ genre: 'piece', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * .8, vx: -Math.cos(a) * d / vie, vy: -Math.sin(a) * d * .8 / vie, vie, taille: entre(5, 9), angle: entre(0, 6), spin: entre(-5, 5), bascule: entre(9, 20), saut: .2, attente: i * .028, libre: true });
      }
    },
    /** Une carte ou un sachet touche le bois. */
    pose(zone) { fumee(7, zone, { teinte: '#b98d5c', force: 75, alpha: .26 }); },
    /** Un booster décolle de la table : la poussière s'écarte, une lueur reste dessous. */
    prise(zone) {
      const { x, y, w, h } = zone;
      fumee(10, zone, { teinte: '#b98d5c', force: 130, alpha: .32 });
      lueur(x, y, w * 1.15, h * .95, OR[0], .8, .55);
      for (let i = 0; i < 26; i += 1) {
        const a = entre(0, Math.PI * 2), c = Math.cos(a), s = Math.sin(a), v = entre(60, 300);
        ajouter({ genre: 'etincelle', x: x + c * w * .5, y: y + s * h * .5, vx: c * v, vy: s * v, g: 90, vie: entre(.35, .85), taille: entre(1, 2.2), teinte: parmi(OR) });
      }
    },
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
        } else if (p.genre === 'onde') {
          ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = p.teinte;
          const r = p.taille * (.12 + .88 * (1 - (1 - t) ** 3)), fin = (1 - t) ** 1.6;
          for (const [epais, alpha] of [[.13, .16], [.06, .3], [.014, .9]]) {
            ctx.globalAlpha = alpha * fin; ctx.lineWidth = Math.max(1, p.taille * epais * (1 - t * .6));
            ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
          }
        } else if (p.genre === 'rayon') {
          ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = p.teinte;
          const r = p.taille * (1 - (1 - t) ** 3);
          for (const [k, alpha] of [[1, .12], [.55, .2], [.25, .3]]) {
            ctx.globalAlpha = alpha * (1 - t) ** 1.3;
            ctx.beginPath(); ctx.moveTo(p.x, p.y);
            ctx.arc(p.x, p.y, r * (1.15 - k * .15), p.angle - p.largeur * k, p.angle + p.largeur * k); ctx.closePath(); ctx.fill();
          }
        } else if (p.genre === 'morceau') {
          // Il s'élève vers la caméra puis retombe, en tournant sur lui-même.
          const k = 1 + Math.sin(Math.PI * Math.min(1, t * 1.1)) * p.saut;
          const flip = Math.cos(p.bascule * p.age), plat = Math.sign(flip || 1) * Math.max(.12, Math.abs(flip));
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, (1 - t) * 4);
          const tracer = () => { ctx.beginPath(); p.coins.forEach(([px, py], i) => ctx[i ? 'lineTo' : 'moveTo'](px, py)); ctx.closePath(); };
          // L'ombre s'écarte du morceau à mesure qu'il monte.
          if (p.table) { ctx.save(); ctx.translate(p.x + (k - 1) * 40, p.y + (k - 1) * 60 + 4); ctx.rotate(p.angle); ctx.scale(1, plat); tracer(); ctx.fillStyle = '#000'; ctx.globalAlpha *= Math.min(.38, Math.max(0, k - 1) * 1.2); ctx.fill(); ctx.restore(); }
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle); ctx.scale(k, k * plat); tracer(); ctx.clip();
          ctx.drawImage(p.image, ...p.source, ...p.cadre); ctx.restore();
        } else if (p.genre === 'piece') {
          const k = 1 + Math.sin(Math.PI * Math.min(1, t * 1.25)) * p.saut, r = p.taille * k;
          const flip = t > .8 ? 1 : Math.max(.14, Math.abs(Math.cos(p.bascule * p.age)));
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, (1 - t) * 4);
          ctx.save(); ctx.translate(p.x, p.y);
          if (p.table) { ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(r * (k - .8), r * (k - .6), r, r * flip, p.angle, 0, Math.PI * 2); ctx.fill(); }
          ctx.rotate(p.angle);
          for (const [teinte, e, dy] of [['#7d4a10', 1, .16], ['#f0b63c', 1, 0], ['#b87a1e', .74, 0], ['#ffd873', .64, 0]]) {
            ctx.fillStyle = teinte; ctx.beginPath(); ctx.ellipse(0, r * dy, r * e, r * flip * e, 0, 0, Math.PI * 2); ctx.fill();
          }
          if (flip > .85) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .3; ctx.drawImage(halo('#fff1c9'), -r * 1.1, -r * 1.3, r * 1.6, r * 1.6); }
          ctx.restore();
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
