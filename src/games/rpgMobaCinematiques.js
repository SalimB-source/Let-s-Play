import { rpgTransmettreDetailsVisuels } from './rpgEffetsCreatureVisuels.js';
import { trajectoireProjectile } from './rpgProjectilesCombat.js';
import { mobaVoiesCombat } from './rpgMoba.js';
import { coupsVisuels } from './rpgCoups.js';
import { elementsDesMorts, mortsVisuelles } from './rpgMorts.js';
import { estTonnerre, orageVisuel, tonnerresVisuels, victimesTempete } from './rpgTonnerre.js';

/** Présentation issue des événements résolus, sans lire ni modifier les règles.
 * Toutes les cases sont mesurées avant l'action : même une carte détruite
 * pendant celle-ci conserve son point d'impact. */
function caseEntite(id, avant, duel) {
  const carte = avant.cartes.find((item) => item.entityId === id);
  if (carte) return avant.positions?.cases[`${carte.laneId}:${carte.side}:${carte.slot}`];
  for (const voie of duel.moba.lanes) for (const cote of ['joueur', 'sorcier']) {
    const slot = voie.slots[cote].indexOf(id);
    if (slot >= 0) return avant.positions?.cases[`${voie.id}:${cote}:${slot}`];
  }
  return null;
}
const centre = (rect) => rect && ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

/** Les tirs de capacité du moteur et les tirs ciblés (y compris manqués).
 * Une Sphère ou une cible devenue illégale annule le tir, sans projectile. */
export function rpgMobaProjectiles(avant, duel, combat = null, resultat = null) {
  const animations = (duel.combatAnimations ?? []).filter((e) => e.id > avant.animationSeq && e.type === 'projectile-combat' && e.variante !== 'ciblee');
  const tirs = animations.map((e) => ({ id: `animation-${e.id}`, variante: e.variante, ...rpgTransmettreDetailsVisuels(e), ...(e.variation ? { variation: e.variation } : {}),
    source: e.source?.entiteId, sourceSorcier: e.source?.type === 'sorcier' ? e.source.cote : null, cible: e.cible?.entiteId, cibleSorcier: e.cible?.type === 'sorcier' ? e.cible.cote : null, cibleVoies: e.cible?.mobaVoies }));
  if (combat?.cibleIndividuelle?.ciblee && resultat?.ok && !resultat.annule) {
    const shot = resultat.resume?.coupsRapides?.find((e) => !e.annule);
    if (shot && (shot.rate || shot.degats > 0)) tirs.push({ id: 'attaque-ciblee', variante: 'ciblee', source: shot.attaquantId, cible: shot.cibleId, rate: Boolean(shot.rate) });
  }
  return tirs.flatMap((tir) => {
    const sourceCreature = centre(caseEntite(tir.source, avant, duel));
    if (!sourceCreature && !tir.sourceSorcier) return [];
    const sourceCarte = avant.cartes.find((item) => item.entityId === tir.source);
    const sourceLane = sourceCarte?.laneId ?? duel.moba.lanes.find((lane) =>
      ['joueur', 'sorcier'].some((side) => lane.slots?.[side]?.includes(tir.source)))?.id;
    const cibles = tir.cibleSorcier
      ? (tir.cibleVoies ?? (sourceLane ? mobaVoiesCombat(duel.moba, sourceLane) : duel.moba.lanes.filter(lane => lane.active).map(lane => lane.id))).map((lane) => avant.positions?.voies?.[`@moba:${lane}:${tir.cibleSorcier}`])
      : [caseEntite(tir.cible, avant, duel)];
    return cibles.map(centre).filter(Boolean).map((cible, index) => {
      // Un contre lancé depuis la main n’a pas de porteur ; le sceau est
      // centré sur la destination, sans inventer de créature source.
      const source = sourceCreature ?? cible;
      const facteur = tir.rate ? .8 : 1;
      return { ...tir, id: cibles.length > 1 ? `${tir.id}-${index}` : tir.id,
        ...trajectoireProjectile(tir.variante, source, cible, facteur) };
    });
  });
}

/** Signatures du duel : feu et sable sur blessures réelles, foudre du
 * marteau sur blessure et tempête sur les cibles du signal explicite. */
export function rpgMobaSignatures(avant, duel, blessures) {
  const effets = new Map();
  const ajouter = (type, id, extras = {}) => {
    const rect = caseEntite(id, avant, duel);
    if (rect) effets.set(`${type}:${id}`, { type, entityId: id, ...rect, ...extras });
  };
  for (const blessure of blessures) {
    if (!(blessure.recus > 0)) continue;
    if (blessure.elements.includes('braise')) ajouter('feu', blessure.entityId);
    if (blessure.elements.includes('sable')) ajouter('sable', blessure.entityId);
    if (['eclair-du-marteau', 'maitre-du-marteau'].includes(blessure.sourceCarteId)) ajouter('foudre', blessure.entityId);
  }
  for (const animation of duel.combatAnimations ?? []) {
    if (animation.id <= avant.animationSeq || !['tempete-foudre', 'foudre-activation'].includes(animation.type) || estTonnerre(animation)) continue;
    for (const id of animation.cibles ?? []) ajouter('foudre', id);
  }
  return [...effets.values()];
}

/** Le tonnerre de l'action, sur les cases d'avant : les déflagrations du
 * moteur, puis un orage unique pour les signatures de foudre. */
export function rpgMobaTonnerres(avant, duel, signatures = []) {
  const rectDe = (id) => caseEntite(id, avant, duel);
  const cartes = avant.cartes.map((carte) => rectDe(carte.entityId)).filter(Boolean);
  const nouvelles = (duel.combatAnimations ?? []).filter((animation) => animation.id > avant.animationSeq);
  const bicolores = victimesTempete(nouvelles);
  const victimes = signatures.filter((effet) => effet.type === 'foudre').map((effet) => ({ ...effet,
    braise: bicolores.has(effet.entityId) && avant.cartes.some((carte) => carte.entityId === effet.entityId && carte.side === 'joueur') }));
  return [...tonnerresVisuels(nouvelles, rectDe, cartes),
    ...(victimes.length ? [orageVisuel(`orage-${avant.animationSeq}-${victimes[0].entityId}`, victimes, cartes)] : [])];
}

/** Overkill et gel de l'action. L'excédent d'un Overkill frappe la voie. */
export function rpgMobaCoups(avant, duel) {
  const nouvelles = (duel.combatAnimations ?? []).filter((animation) => animation.id > avant.animationSeq);
  const vies = (cote, voies) => voies.map((voie) => avant.positions?.voies?.[`@moba:${voie}:${cote}`]).filter(Boolean);
  return coupsVisuels(nouvelles, { rectDe: (id) => caseEntite(id, avant, duel),
    viesDe: (animation) => vies(animation.cible.cote, animation.mobaVoies ?? []),
    lanceurDe: (cote) => vies(cote, duel.moba.lanes.filter((lane) => lane.active).map((lane) => lane.id))[0] ?? null,
    dejaGelee: (id) => avant.cartes.some((carte) => carte.entityId === id && carte.gelee),
    cartes: avant.cartes.flatMap((carte) => { const r = caseEntite(carte.entityId, avant, duel); return r ? [{ ...r, entityId: carte.entityId }] : []; }) });
}

const nouvellesAnimations = (avant, duel) => (duel.combatAnimations ?? []).filter((animation) => animation.id > avant.animationSeq);
/** L'élément qui emporte chaque créature tuée par un effet pendant l'action. */
export const rpgMobaElementsMorts = (avant, duel) => elementsDesMorts(nouvellesAnimations(avant, duel),
  (id) => avant.cartes.find((carte) => carte.entityId === id)?.side);
/** Leur sortie commune, sur les cases d'avant l'action. */
export const rpgMobaMorts = (avant, duel, disparues, elements) => mortsVisuelles(`${avant.animationSeq}`, nouvellesAnimations(avant, duel),
  disparues.map((carte) => ({ ...caseEntite(carte.entityId, avant, duel), entityId: carte.entityId, face: carte.face })), elements);

/** Choc d'un échange au corps à corps, et non un blocage inexistant en MOBA. */
export function rpgMobaChocEchange(avant, duel, combat, resultat) {
  if (!combat?.cibleIndividuelle?.cibleId || combat.cibleIndividuelle.ciblee || !resultat?.ok || resultat.annule || !resultat.resume?.blessures?.some((b) => b.montant > 0)) return null;
  const a = centre(caseEntite(combat.attaquants[0], avant, duel));
  const b = centre(caseEntite(combat.cibleIndividuelle.cibleId, avant, duel));
  return a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : null;
}
