/**
 * Le gardien du dernier étage joue normalement et finit par poser son boss.
 *
 * Il paie son boss avec son propre or, gagné comme celui du joueur : aucune
 * réserve, aucun or offert. Il améliore d'abord sa Structure et joue ses cartes,
 * puis améliore son étal deux fois, car le boss n'est jouable qu'avec un étal au
 * niveau maximal. Une fois le boss débloqué et sa Structure au niveau 4, il met de côté une part de son
 * revenu à chaque tour (`camp.epargneBoss`, un simple seuil sur `camp.or`) et
 * dépense le reste. À 10 or, le boss passe avant toute autre dépense. Ce module
 * ne fait que lire le duel.
 */
import { cardById } from './rpgCards.js';
import { RPG_BOSS_COUT } from './rpgBossTours.js';
import { RPG_ETAL_NIVEAU_MAX, etalActif, rpgNiveauEtal } from './rpgEtal.js';
import { casesLibresPour, champMax, ligneDePose, lignesActives } from './rpgLignes.js';

/** Part du revenu d'un tour mise de côté une fois le boss débloqué. */
export const RPG_BOSS_PART_EPARGNE = 0.4;
/** Tours du gardien où il améliore son étal : le premier niveau, puis le second. */
export const RPG_BOSS_TOURS_ETAL = Object.freeze([4, 6]);
/** L'épargne attend que la Structure rapporte assez, sans dépasser ce tour. */
export const RPG_BOSS_NIVEAU_STRUCTURE = 4;
export const RPG_BOSS_TOUR_EPARGNE = 9;

export const bossEnReserve = (duel, cote = 'sorcier') => cardById(duel?.[cote]?.reserveBoss?.[0]);

/** Le boss sort-il déjà de l'étal ? Une partie sans étal ne demande rien. */
export const bossDebloque = (duel, cote = 'sorcier') => !etalActif(duel) || rpgNiveauEtal(duel[cote]) >= RPG_ETAL_NIVEAU_MAX;

export const bossPayable = (duel, cote = 'sorcier') => Boolean(bossEnReserve(duel, cote)) && bossDebloque(duel, cote)
  && (duel[cote].or ?? 0) >= RPG_BOSS_COUT;

/** Le seuil d'épargne du tour qui commence, revenu non encore versé. Une
 * dépense d'urgence l'a peut-être entamée : il repart de l'or qui reste. */
export function epargneDuTour(duel, cote, revenu) {
  const camp = duel[cote];
  if (!bossEnReserve(duel, cote) || !bossDebloque(duel, cote)) return 0;
  if (camp.structure && camp.structure.niveauStructure < RPG_BOSS_NIVEAU_STRUCTURE
    && (camp.toursRevenuOr ?? 0) < RPG_BOSS_TOUR_EPARGNE) return 0;
  return Math.min(RPG_BOSS_COUT, Math.min(camp.epargneBoss ?? 0, camp.or ?? 0) + Math.ceil(revenu * RPG_BOSS_PART_EPARGNE));
}

/** L'attaque adverse visible tuerait-elle le gardien en deux tours ? */
function enDanger(duel, cote) {
  const camp = duel[cote];
  const menace = duel[cote === 'joueur' ? 'sorcier' : 'joueur'].creatures
    .reduce((n, e) => n + (e.pv > 0 && cardById(e.carteId)?.kind !== 'site' ? Math.max(0, e.atk ?? 0) : 0), 0);
  return menace * 2 >= camp.pv + (camp.bouclier ?? 0);
}

/** Dépenser `cout` est permis si l'épargne du boss reste intacte. En danger, le
 * gardien peut l'entamer pour se défendre, sauf si le boss est déjà payable. */
export function depensePermiseAvantBoss(duel, cote, cout) {
  if (!(cout > 0) || !bossEnReserve(duel, cote) || !bossDebloque(duel, cote)) return true;
  const reste = (duel[cote].or ?? 0) - cout;
  if (bossPayable(duel, cote)) return reste >= RPG_BOSS_COUT;
  return reste >= (duel[cote].epargneBoss ?? 0) || enDanger(duel, cote);
}

/** Le gardien doit-il améliorer son étal avant ses achats ? À son quatrième
 * tour, puis à son sixième : le boss est débloqué bien avant d'être payé. */
export function etalDuBossEnRetard(duel, cote = 'sorcier') {
  return Boolean(bossEnReserve(duel, cote)) && !bossDebloque(duel, cote)
    && (duel[cote].toursRevenuOr ?? 0) >= RPG_BOSS_TOURS_ETAL[rpgNiveauEtal(duel[cote]) - 1];
}

/** Cette pose prendrait-elle la dernière case où le boss peut arriver ? */
export function prendPlaceDuBoss(duel, cote, carte) {
  const boss = bossEnReserve(duel, cote);
  if (!boss || carte.id === boss.id || !['creature', 'hero'].includes(carte.kind)) return false;
  if (lignesActives(duel) && ligneDePose(carte) !== ligneDePose(boss)) return false;
  return casesLibresPour(duel[cote], boss, champMax(duel)).length <= 1;
}

/** La créature à sacrifier quand le boss est payé mais que sa ligne est
 * pleine : la moins précieuse de cette ligne, ou `null`. */
export function victimePourPlaceDuBoss(duel, cote = 'sorcier') {
  const boss = bossEnReserve(duel, cote);
  if (!boss || !bossPayable(duel, cote) || casesLibresPour(duel[cote], boss, champMax(duel)).length) return null;
  const surSaLigne = (e) => casesLibresPour(duel[cote], boss, champMax(duel), [e.id]).length > 0;
  return duel[cote].creatures.filter((e) => cardById(e.carteId)?.kind !== 'site' && surSaLigne(e))
    .sort((a, b) => (a.atk ?? 0) + (a.pv ?? 0) - (b.atk ?? 0) - (b.pv ?? 0))[0] ?? null;
}
