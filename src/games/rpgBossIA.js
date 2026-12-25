/**
 * Le gardien du dernier étage joue normalement et finit par poser son boss.
 *
 * Il achète des cartes et améliore sa Structure comme dans tout duel. À côté,
 * un trésor réservé au boss (`camp.tresorBoss`) reçoit 1 or à chacun de ses
 * tours, dès le deuxième. Le boss n'est jouable qu'avec un étal au niveau
 * maximal : le gardien paie donc ses deux améliorations en chemin. Dès que ce
 * trésor et son or atteignent alors le prix du boss, le boss passe avant toute
 * autre dépense. Ce module ne fait que lire le duel.
 */
import { cardById } from './rpgCards.js';
import { RPG_BOSS_COUT } from './rpgBossTours.js';
import { RPG_ETAL_NIVEAU_MAX, RPG_ETAL_PRIX_AMELIORATION, etalActif, rpgNiveauEtal } from './rpgEtal.js';
import { casesLibresPour, champMax, ligneDePose, lignesActives } from './rpgLignes.js';

export const bossEnReserve = (duel, cote = 'sorcier') => cardById(duel?.[cote]?.reserveBoss?.[0]);

/** Ce que le gardien peut payer pour son boss : son or et le trésor du boss. */
export const orPourBoss = (duel, cote = 'sorcier') => (duel[cote].or ?? 0) + (duel[cote].tresorBoss ?? 0);

/** Le boss sort-il déjà de l'étal ? Une partie sans étal ne demande rien. */
export const bossDebloque = (duel, cote = 'sorcier') => !etalActif(duel) || rpgNiveauEtal(duel[cote]) >= RPG_ETAL_NIVEAU_MAX;

export const bossPayable = (duel, cote = 'sorcier') => Boolean(bossEnReserve(duel, cote)) && bossDebloque(duel, cote)
  && orPourBoss(duel, cote) >= RPG_BOSS_COUT;

/** Dépenser `cout` est permis tant que le boss ne peut pas être payé, ou s'il
 * reste ensuite de quoi le payer. */
export function depensePermiseAvantBoss(duel, cote, cout) {
  return !(cout > 0) || !bossPayable(duel, cote) || orPourBoss(duel, cote) - cout >= RPG_BOSS_COUT;
}

/** Le gardien doit-il améliorer son étal avant ses achats ? Une fois le trésor à
 * 2 or, puis à 4 : les deux améliorations sont faites bien avant le boss. */
export function etalDuBossEnRetard(duel, cote = 'sorcier') {
  return Boolean(bossEnReserve(duel, cote)) && !bossDebloque(duel, cote)
    && (duel[cote].tresorBoss ?? 0) >= RPG_ETAL_PRIX_AMELIORATION * rpgNiveauEtal(duel[cote]);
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
