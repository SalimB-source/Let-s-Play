/** Arrivée Infiltration : matérialisation numérique cyan / magenta.
 * Deux déchirures seulement, séparées de 470 ms ; jamais de flash plein écran.
 * Le moteur et l'hologramme persistant de la carte ne sont pas modifiés. */
import { hasard, lisse, tache } from './rpgSortZoneCanvas.js';

export const DUREE_GLITCH_ARRIVEE = 1120;
export const IMPACTS_GLITCH_ARRIVEE = Object.freeze([180, 650]);
export const RPG_GLITCH_ARRIVEE_SFX = 'infiltration_glitch';

/** Un gain d'Infiltration sur une présence déjà posée n'est pas une arrivée. */
export const nouvellesInfiltrations = (entites, avant) => avant ? entites.filter(e => !avant.has(e.id)
  && e.pv > 0 && e.infiltration && !e.silence) : [];

/** Mesures après la pose, communes au Duel et aux voies de Conquête. */
export function releverGlitchArrivee(surface, entites) {
  const cadre = surface?.getBoundingClientRect();
  if (!cadre?.width || !cadre.height) return [];
  const k = cadre.width / (surface.clientWidth || cadre.width) || 1;
  const elements = [...surface.querySelectorAll('[data-entity-id], [data-moba-entity]')];
  return entites.flatMap(e => {
    const support = elements.find(el => String(el.dataset.entityId ?? el.dataset.mobaEntity) === String(e.id));
    if (!support) return [];
    const carte = support.matches('.rpg-card') ? support : support.querySelector('.rpg-card') ?? support;
    const image = carte.querySelector('.rpg-card__img img, img.rpg-card__img, img');
    const r = carte.getBoundingClientRect();
    if (!r.width || !r.height) return [];
    return [{ entityId: e.id, node: carte, image,
      left: (r.left - cadre.left) / k, top: (r.top - cadre.top) / k, width: r.width / k, height: r.height / k }];
  });
}

export function preparerGlitchArrivee(effet, vue) {
  const r = hasard(`infiltration:${effet.id}`);
  return { vue, cibles: effet.cibles.map(cible => ({ ...cible,
    bandes: Array.from({ length: 15 }, () => ({ y: r(), h: .008 + r() * .038, decalage: (r() < .5 ? -1 : 1) * (.04 + r() * .18) })),
    poussieres: Array.from({ length: 26 }, () => ({ x: r() * 1.5 - .25, y: r(), vitesse: .03 + r() * .16, taille: .5 + r() * 1.2 })),
  })) };
}

/** Enveloppes douces : deux ruptures nettes, puis extinction sans clignotement. */
export function intensiteGlitchArrivee(ms) {
  if (ms < 0 || ms >= DUREE_GLITCH_ARRIVEE) return 0;
  return IMPACTS_GLITCH_ARRIVEE.reduce((s, t) => s + lisse(t - 100, t, ms) * (1 - lisse(t, t + 280, ms)), 0);
}

export function dessinerGlitchArrivee(ctx, etat, ms, decalages = []) {
  const { vue, cibles } = etat;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (ms < 0 || ms >= DUREE_GLITCH_ARRIVEE) return;
  ctx.setTransform(vue.densite, 0, 0, vue.densite, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  const force = intensiteGlitchArrivee(ms);
  const disparition = 1 - lisse(740, DUREE_GLITCH_ARRIVEE, ms);
  cibles.forEach((cible, index) => {
    if (cible.node?.isConnected === false) return;
    const { width: w, height: h, bandes, poussieres, image } = cible;
    const x = cible.left + (decalages[index]?.x ?? 0), y = cible.top + (decalages[index]?.y ?? 0);
    ctx.save();
    // La matière alentour s'assombrit localement, pas de voile qui masque le jeu.
    tache(ctx, [5, 8, 20], x + w / 2, y + h * .6, w * 1.15, .4 * disparition);
    ctx.globalCompositeOperation = 'lighter';
    tache(ctx, [30, 160, 184], x + w / 2, y + h * .7, w * .85, .13 * force);
    for (const b of bandes) {
      const by = y + b.y * h, bh = Math.max(1, b.h * h);
      const dx = b.decalage * w * force;
      // Les fragments utilisent l'illustration déjà chargée : aucun téléchargement.
      if (image?.complete && image.naturalWidth > 0) {
        ctx.globalAlpha = .32 * force;
        ctx.drawImage(image, 0, b.y * image.naturalHeight, image.naturalWidth,
          Math.min(b.h, 1 - b.y) * image.naturalHeight, x + dx, by, w, bh);
      }
      ctx.globalAlpha = 1;
      const teinte = b.decalage < 0 ? '45,220,235' : '198,70,204';
      const gradient = ctx.createLinearGradient(x - w * .2, 0, x + w * 1.2, 0);
      gradient.addColorStop(0, `rgba(${teinte},0)`);
      gradient.addColorStop(.3, `rgba(${teinte},${.24 * force})`);
      gradient.addColorStop(.7, `rgba(${teinte},${.18 * force})`);
      gradient.addColorStop(1, `rgba(${teinte},0)`);
      ctx.fillStyle = gradient;
      ctx.fillRect(x + dx - w * .2, by, w * 1.4, Math.max(1, bh * .2));
    }
    // Résidu de signal, doux et irrégulier, qui retombe au pied de la carte.
    for (const p of poussieres) {
      const py = y + p.y * h + ms * p.vitesse * .12;
      tache(ctx, [55, 190, 207], x + p.x * w, py, p.taille, .38 * disparition * lisse(40, 200, ms));
    }
    ctx.restore();
  });
}
