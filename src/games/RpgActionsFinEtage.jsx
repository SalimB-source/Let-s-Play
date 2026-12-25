import { AtlasIcon } from './RpgConqueteCarte.jsx';

export function actionsFinEtage({ victoire, suivant, campagne, verite = false }) {
  const retour = { id: 'retour', label: campagne ? (victoire ? 'Continuer l’histoire' : 'Retour à l’histoire') : victoire && !suivant ? verite ? 'Découvrir la vérité →' : 'Tour terminée — retour aux tours' : 'Retour aux tours' };
  const rejouer = { id: 'rejouer', label: victoire ? 'Rejouer l’étage' : 'Réessayer l’étage' };
  if (!victoire) return [rejouer, retour];
  if (suivant && !campagne) return [{ id: 'suivant', label: 'Étage suivant', detail: suivant.nom }, rejouer, retour];
  return [retour, rejouer];
}

export default function RpgActionsFinEtage({ victoire, suivant, campagne, verite, onSuivant, onRejouer, onRetour }) {
  const callbacks = { suivant: onSuivant, rejouer: onRejouer, retour: onRetour };
  return <div className="rpg-overlay__actions" aria-label="Suite du duel">
    {actionsFinEtage({ victoire, suivant, campagne, verite }).map((action, index) => <button key={action.id} type="button"
      className={`rpg-btn ${index === 0 ? 'rpg-btn--primary' : 'rpg-btn--ghost'}`} autoFocus={index === 0}
      onClick={callbacks[action.id]}><span>{action.label}{action.detail && <> <small>{action.detail}</small></>}</span>{action.detail && <AtlasIcon type="fleche" />}</button>)}
  </div>;
}
