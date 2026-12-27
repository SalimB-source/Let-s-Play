import { useEffect, useState } from 'react';
import './rpg-aide-main.css';

export function useCarteExpliquee() {
  const [demande, setDemande] = useState(null);
  useEffect(() => {
    if (!demande) return undefined;
    const timer = setTimeout(() => setDemande(null), 5000);
    return () => clearTimeout(timer);
  }, [demande]);
  return [demande?.id, (id) => setDemande(id ? { id } : null)];
}

export default function RpgAideMain({ nom, instruction, raison, annulable = false, conseil = false }) {
  return <div className={`rpg-aide-main${raison ? ' is-refus' : conseil ? ' is-conseil' : ''}`} role="status" aria-live="polite" aria-atomic="true">
    {(raison || instruction) && <div className="rpg-aide-main__contenu">
      {nom && <strong>{nom}</strong>}
      <span>{raison || instruction}</span>
      {!raison && annulable && <small>Touchez le vide pour annuler.</small>}
    </div>}
  </div>;
}
