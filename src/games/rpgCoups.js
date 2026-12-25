/**
 * Les grands coups de la table : Fauchage, Overkill et gel. Tous ceux d'une
 * même action partagent un seul canevas et une seule pénombre, pour rester
 * fluides même quand ils tombent ensemble. Sans React ni règle de jeu.
 */
import { dessinerFauchage, nuitFauchage, preparerFauchage } from './rpgCoupFauchage.js';
import { dessinerGel, nuitGel, preparerGel } from './rpgCoupGel.js';
import { dessinerOverkill, nuitOverkill, preparerOverkill } from './rpgCoupOverkill.js';

export const DUREE_COUPS = 1250;

const GENRES = Object.freeze({
  gel: { preparer: preparerGel, dessiner: dessinerGel, nuit: nuitGel },
  fauchage: { preparer: preparerFauchage, dessiner: dessinerFauchage, nuit: nuitFauchage },
  overkill: { preparer: preparerOverkill, dessiner: dessinerOverkill, nuit: nuitOverkill },
});
const boite = (r, id) => ({ entityId: id, left: r.left, top: r.top, width: r.width, height: r.height });

/**
 * L'effet d'une action, ou `null`. Les cases sont relevées avant l'action :
 *  - `rectDe(id)` : la case d'une créature, même morte depuis ;
 *  - `viesDe(animation)` : où le sorcier (ou sa voie) encaisse l'excédent ;
 *  - `lanceurDe(cote)` : le portrait d'où part un gel sans créature source ;
 *  - `dejaGelee(id)` : un gel prolongé ne rejoue pas la prise ;
 *  - `fauchages` : les arcs de `fauchagesCombat`.
 */
export function coupsVisuels(animations, { rectDe, viesDe = () => [], lanceurDe = () => null, dejaGelee = () => false, fauchages = [], cartes = [] }) {
  const cases = cartes.filter((c) => c?.width).map((c) => boite(c, c.entityId));
  const coups = fauchages.map((f) => ({ genre: 'fauchage', ...f }));
  const gelees = new Map();
  for (const a of animations ?? []) {
    if (a.type === 'overkill') {
      const source = rectDe(a.source?.entiteId), cible = rectDe(a.cible?.entiteId);
      if (!source?.width || !cible?.width) continue;
      const arrivees = [...(a.derriere ?? []).flatMap((id) => { const r = rectDe(id); return r?.width ? [boite(r, id)] : []; }),
        ...(a.sorcier ? viesDe(a) : []).filter((r) => r?.width).map((r) => boite(r))];
      if (arrivees.length) coups.push({ genre: 'overkill', id: a.id, source: boite(source, a.source.entiteId), cible: boite(cible, a.cible.entiteId), arrivees, cartes: cases });
    } else if (a.type === 'gel' && !gelees.has(a.entiteId) && !dejaGelee(a.entiteId)) {
      const carte = rectDe(a.entiteId);
      if (!carte?.width) continue;
      const source = a.source?.type === 'creature' ? rectDe(a.source.entiteId) : lanceurDe(a.source?.cote);
      gelees.set(a.entiteId, { id: a.id, carte: boite(carte, a.entiteId), source: source?.width ? boite(source) : null });
    }
  }
  if (gelees.size) coups.unshift({ genre: 'gel', id: [...gelees.values()][0].id, gelees: [...gelees.values()] });
  return coups.length ? { id: `coups-${coups.map((c) => `${c.genre}-${c.id}`).join('-')}`, coups } : null;
}

/** Décale tout un effet : en Conquête, la toile déborde du terrain. */
export function decalerCoups(effet, dx, dy) {
  const d = (r) => r && ({ ...r, left: r.left + dx, top: r.top + dy });
  return { ...effet, coups: effet.coups.map((c) => (c.genre === 'gel'
    ? { ...c, gelees: c.gelees.map((g) => ({ ...g, carte: d(g.carte), source: d(g.source) })) }
    : c.genre === 'overkill' ? { ...c, source: d(c.source), cible: d(c.cible), arrivees: c.arrivees.map(d), cartes: c.cartes.map(d) }
      : { ...c, x: c.x + dx, y: c.y + dy, source: d(c.source), victimes: c.victimes.map(d) })) };
}

export function preparerCoups(effet, vue) {
  const scenes = effet.coups.map((coup) => ({ ...GENRES[coup.genre], etat: GENRES[coup.genre].preparer(coup, vue) }));
  let rang = 0;
  for (const s of scenes) { s.rang = rang; rang += s.etat.suivies.length; }
  return { vue, scenes, suivies: scenes.flatMap((s) => s.etat.suivies), file: scenes.flatMap((s) => s.etat.file) };
}

const IMMOBILE = Object.freeze({ x: 0, y: 0 });
/** `decalages` : le déplacement actuel de chaque carte de `etat.suivies`. */
export function dessinerCoups(ctx, { vue: { w, h, densite }, scenes, file }, ms, decalages = []) {
  // Une seule toile à peindre par image, pendant que la table s'assombrit.
  file.shift()?.();
  ctx.setTransform(densite, 0, 0, densite, 0, 0);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, w, h);
  const nuit = Math.max(...scenes.map((s) => s.nuit(s.etat, ms)));
  if (nuit > .004) { ctx.fillStyle = `rgba(4,6,14,${nuit})`; ctx.fillRect(0, 0, w, h); }
  for (const s of scenes) s.dessiner(ctx, s.etat, ms, (n) => decalages[s.rang + n] ?? IMMOBILE);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
