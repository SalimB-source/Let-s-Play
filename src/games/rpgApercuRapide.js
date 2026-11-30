/** En partie, seul le survol ou le focus d'une carte en main ouvre la preview
 * rapide. Le menu et les fiches détaillées gardent leurs propres gestes. */
export function apercuRapideAutorise(ecran, cible) {
  if (!cible) return false;
  if (ecran === 'partie') return Boolean(cible.classList?.contains('rpg-hand__card') && cible.closest?.('.rpg-hand'));
  if (ecran === 'moba') return Boolean(cible.closest?.('.moba__hand-item'));
  return true;
}
