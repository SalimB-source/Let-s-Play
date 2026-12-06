import { useId, useState } from 'react';
import './rpg-activation-description.css';

/** Les précisions ne s'affichent que sur demande, au clic ou au clavier. */
export default function RpgRegleDetails({ carte, texte, interactif = true }) {
  const [ouvertePour, setOuvertePour] = useState(null);
  const id = useId();
  if (!texte) return null;
  const cle = `${carte?.id ?? ''}:${texte}`;
  const ouverte = ouvertePour === cle;
  const label = `Détails des règles de ${carte?.name ?? 'la carte'}`;
  return <span className="rpg-regle-details">
    {interactif
      ? <button type="button" className="rpg-activation-description__aide" aria-label={label} aria-expanded={ouverte} aria-controls={ouverte ? id : undefined}
        onPointerDown={event => event.stopPropagation()}
        onClick={event => { event.preventDefault(); event.stopPropagation(); setOuvertePour(ouverte ? null : cle); }}
        onKeyDown={event => { if (event.key === 'Escape' && ouverte) { event.stopPropagation(); setOuvertePour(null); } }}>?</button>
      : <span className="rpg-activation-description__aide" title={texte} aria-label={label}>?</span>}
    {interactif && ouverte && <span id={id} className="rpg-activation-description__explication">{texte}</span>}
  </span>;
}
