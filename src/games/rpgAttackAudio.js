/**
 * Le son d'une résolution de combat du Sablier — qui frappe, et avec quoi.
 *
 * Le jeu n'a que deux frappes de créature :
 *
 *  - **l'Attaque ciblée** (le coup rapide) est un **tir à distance** : la
 *    créature désigne sa proie avant le combat, 8 % de chances de rater à distance, et
 *    son attaque s'arrête sur la frappe. Le whoosh change selon l'issue :
 *    `fleche` (`arrow_flying_whoosh`) si elle touche, `fleche_ratee`
 *    (`arrow_whoosh_effect`) si elle manque — sans repli d'acier.
 *  - **le corps à corps** — une créature bloquée, ou la plaque du sorcier —
 *    garde le coup d'épée commun (`player_attack_hit`,
 *    `player-attack-hit.wav`), ou le souffle de l'élément quand une capacité
 *    de combat qui blesse se déclenche (`rpgCombatSound`).
 *
 * Les deux ne se superposent jamais pour un même attaquant : une créature
 * arrêtée par sa frappe ciblée ne combat pas, une créature qui combat n'a pas
 * touché sa proie. Une résolution peut donc demander **les deux sons** — deux
 * attaquants différents — mais jamais l'un à la place de l'autre.
 *
 * `rpgSonsResolutionCombat` lit le résumé du moteur (`resume.coupsRapides`,
 * `resume.paires`) et rend les sons à jouer, dans l'ordre : la flèche d'abord,
 * le choc ensuite. La frappe directe au sorcier reste à la charge de la page
 * (`resume.frappeSorcier`), c'est la plaque qui sonne, pas une créature.
 */
import { RPG_ARROW_MISS_SFX, RPG_ARROW_SFX } from './rpgAudio.js';

/** Le coup d'épée commun à toutes les frappes de créature au corps à corps. */
export const RPG_MELEE_SFX = 'player_attack_hit';

/** Un effet activé ne frappe pas à l'épée quand il vise une créature adverse.
 * Choisir le son avant la résolution : la cible peut être détruite ou renvoyée. */
export function rpgSonActivationCreature(duel, cote, cibleId, cibleSecondaireId = null) {
  const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
  const cibles = new Set([cibleId, cibleSecondaireId].filter((id) => id != null));
  return (duel?.[adverse]?.creatures ?? []).some((creature) => cibles.has(creature.id))
    ? null : RPG_MELEE_SFX;
}

/**
 * **L'acier ne s'annonce que s'il va frapper.**
 *
 * `attackers_confirm` est un choc de lames : il annonce la vague d'attaque au
 * moment où on la valide. Une vague qui ne tire que des flèches ne dégaine pas
 * d'épée — l'Attaque ciblée fait entendre sa flèche, et rien d'autre. Ce
 * prédicat répond à la question « reste-t-il un attaquant qui frappera au corps
 * à corps ? » ; `ciblesCoupRapide` associe un attaquant à la proie qu'il a
 * désignée (`{ [attaquantId]: cibleId }`).
 *
 * Avant la désignation des proies, l'appelant passe les cartes de la vague :
 * un archer (`coupRapide`) qui n'a pas encore choisi peut encore finir au corps
 * à corps, mais un archer désigné, non.
 */
export function rpgVagueAnnonceAcier(attaquantsIds = [], ciblesCoupRapide = {}) {
  return attaquantsIds.some((id) => !ciblesCoupRapide?.[id]);
}

/**
 * Les frappes ciblées réellement portées : ni annulées (la proie avait
 * disparu), ni ratées (le coup rapide a manqué sa cible).
 */
export function rpgFrappesCibleesReussies(resume) {
  const coups = Array.isArray(resume?.coupsRapides) ? resume.coupsRapides : [];
  return coups.filter((coup) => !coup?.annule && !coup?.rate);
}

/** Une frappe ciblée a-t-elle porté pendant cette résolution ? */
export function rpgResolutionAToucheUneCible(resume) {
  return rpgFrappesCibleesReussies(resume).length > 0;
}

/**
 * Les frappes ciblées dont la flèche est réellement partie : ni annulées (la
 * proie avait déjà disparu, l'arc ne se bande pas). Les tirs qui ont touché et
 * ceux qui ont raté restent ensuite séparés pour choisir leur whoosh.
 */
export function rpgFrappesCibleesTirees(resume) {
  const coups = Array.isArray(resume?.coupsRapides) ? resume.coupsRapides : [];
  return coups.filter((coup) => !coup?.annule);
}

/**
 * Les sons d'une résolution de combat, dans l'ordre d'écoute :
 * `[{ nom, delai, fleches, touchees }]`. Un duel sans frappe ciblée ni corps à
 * corps (toutes les proies disparues, tout le monde gelé) ne sonne pas ici.
 * Le whoosh de touche précède les whooshes décalés des attaques ratées.
 *
 * `sonMelee` laisse la page passer le souffle de l'élément quand une capacité
 * de combat qui blesse se déclenche ; les deux whooshes restent dédiés aux
 * résultats des Attaques ciblées.
 */
export function rpgSonsResolutionCombat(resume, {
  sonMelee = RPG_MELEE_SFX,
  sonFleche = RPG_ARROW_SFX,
  sonFlecheRatee = RPG_ARROW_MISS_SFX,
  delai = 0.015,
} = {}) {
  const sons = [];
  const tirees = rpgFrappesCibleesTirees(resume);
  const touchees = tirees.filter((coup) => !coup?.rate);
  const ratees = tirees.filter((coup) => coup?.rate);
  // Le combat individuel signale également un tir à distance non ciblé dans
  // attaquesRatees (et dans paires, malgré l'absence de choc). Une Attaque
  // ciblée ratée existe dans les deux listes : ne la jouer qu'une fois.
  const idsCibles = new Set((resume?.coupsRapides ?? []).map((coup) => coup?.attaquantId).filter(Boolean));
  const autresRatees = (resume?.attaquesRatees ?? []).filter((coup) => !coup?.annule
    && !idsCibles.has(coup?.attaquantId));
  if (touchees.length && sonFleche) {
    sons.push({
      nom: sonFleche,
      delai,
      fleches: touchees.length,
      touchees: touchees.length,
    });
  }
  if (sonFlecheRatee) for (const [index] of [...ratees, ...autresRatees].entries()) {
    sons.push({
      nom: sonFlecheRatee,
      delai: delai + (touchees.length ? 0.12 : 0) + index * 0.12,
      fleches: 1,
      touchees: 0,
    });
  }
  // `paires` : chaque attaquant qui a rencontré un bloqueur. Un attaquant
  // arrêté par sa flèche n'y figure pas.
  if ((resume?.paires?.length ?? 0) > autresRatees.filter((coup) => !coup.ciblee).length && sonMelee) sons.push({ nom: sonMelee, delai });
  return sons;
}

/** Sons issus des nouveaux événements autoritaires PvP, sans rejouer le
 * journal déjà vu. Le combat local utilise uniquement son résumé ci-dessus. */
export function rpgSonsAttaquesRateesAnimations(animations = [], idsDejaVus = new Set()) {
  return (animations ?? []).filter(e => e?.type === 'attaque-ratee' && !idsDejaVus.has(e.id))
    .map((_, index) => ({ nom: RPG_ARROW_MISS_SFX, delai: index * 0.12 }));
}
