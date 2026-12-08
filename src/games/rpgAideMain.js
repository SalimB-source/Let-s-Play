/** Présentation uniquement : le verdict jouable vient du moteur et de l’UI
 * existants. Ce module explique un refus ; il n’autorise jamais une action. */
export function raisonCarteIndisponible({ jouable, terminee, attente, horsTour, phaseIncompatible,
  or = 0, cout = 0, gratuite = false, sansPorteur, sansCible, sansPlace, condition }) {
  if (jouable) return null;
  if (terminee) return 'La partie est terminée.';
  if (attente) return attente;
  if (horsTour) return 'Attendez votre tour ou une fenêtre de réponse.';
  if (phaseIncompatible) return 'Cette carte ne peut pas être jouée pendant cette phase.';
  if (!gratuite && or < cout) return `Or insuffisant : ${or} / ${cout}.`;
  if (sansPorteur) return 'Aucun porteur compatible. Les Sites et Structures ne portent pas d’arme.';
  if (sansCible) return 'Aucune cible valide pour cet effet.';
  if (sansPlace) return 'Aucune case libre adaptée à cette carte.';
  return condition || 'Les conditions de cette carte ne sont pas remplies.';
}
