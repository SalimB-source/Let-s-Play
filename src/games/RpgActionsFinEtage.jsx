import { AtlasIcon } from './RpgConqueteCarte.jsx';

/** `inscription` : un visiteur sans compte. Après une victoire, s'inscrire passe en
 * premier ; continuer sans compte reste possible, juste à côté. */
export function actionsFinEtage({ victoire, suivant, campagne, verite = false, inscription = false }) {
  const retour = { id: 'retour', label: campagne ? (victoire ? 'Continuer l’histoire' : 'Retour à l’histoire') : victoire && !suivant ? verite ? 'Découvrir la vérité →' : 'Tour terminée — retour aux tours' : 'Retour aux tours' };
  const rejouer = { id: 'rejouer', label: victoire ? 'Rejouer l’étage' : 'Réessayer l’étage' };
  if (!victoire) return [rejouer, retour];
  const inscrire = { id: 'inscription', label: "S’inscrire sur Let's Play", detail: 'Gratuit : gardez vos cartes et continuez à jouer' };
  if (inscription) return [inscrire, ...(suivant ? [{ id: 'suivant', label: 'Continuer sans compte' }] : [rejouer]), retour];
  if (suivant && !campagne) return [{ id: 'suivant', label: 'Étage suivant', detail: suivant.nom }, rejouer, retour];
  return [retour, rejouer];
}

export default function RpgActionsFinEtage({ victoire, suivant, campagne, verite, onSuivant, onRejouer, onRetour, onInscription = null }) {
  const callbacks = { suivant: onSuivant, rejouer: onRejouer, retour: onRetour, inscription: onInscription };
  return <div className="rpg-overlay__actions" aria-label="Suite du duel">
    {actionsFinEtage({ victoire, suivant, campagne, verite, inscription: Boolean(onInscription) }).map((action, index) => <button key={action.id} type="button" data-fin-action={action.id}
      className={`rpg-btn ${index === 0 ? 'rpg-btn--primary' : 'rpg-btn--ghost'}${action.id === 'inscription' ? ' rpg-inscription' : ''}`} autoFocus={index === 0}
      onClick={callbacks[action.id]}><span>{action.label}{action.detail && <> <small>{action.detail}</small></>}</span>{action.detail && <AtlasIcon type="fleche" />}</button>)}
  </div>;
}
