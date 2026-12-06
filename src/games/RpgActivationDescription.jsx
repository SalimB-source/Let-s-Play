import { useId, useState } from 'react';
import { texteActivation, texteActivationCourte } from './rpgActivationTexte.js';
import RpgEclairActivation from './RpgEclairActivation.jsx';
import RpgSpiraleReponse from './RpgSpiraleReponse.jsx';
import './rpg-activation-description.css';

export const EXPLICATION_EFFET_REPONSE = 'À votre tour, préparez le contre avec l’œil : la créature renonce à attaquer. Activez-le en réponse à une annonce adverse pendant son tour ; la préparation expire à votre prochain tour. Une fois par présence, sauf au premier tour du joueur qui commence ou après avoir attaqué.';

/** Dans les previews, une ligne courte ; les règles intégrales sont dans le « ? ».
 * Les autres lecteurs (guide, atelier) peuvent garder leur texte complet. */
export function RpgActivationDescription({ carte, epuisee = false, enAttente = false, className = '', aideInteractive = true, compact = false }) {
  const [aideOuvertePour, setAideOuvertePour] = useState(null);
  const cleCarte = carte?.id ?? carte;
  const aideOuverte = aideOuvertePour === cleCarte;
  const aideId = useId();
  const texte = texteActivation(carte);
  if (!texte) return null;
  const reponse = carte.activation.effet?.type === 'contresort';
  const explication = [compact && texte, reponse && EXPLICATION_EFFET_REPONSE].filter(Boolean).join(' ');
  const labelAide = compact ? `Détails de ${carte.activation.nom ?? 'l’effet activé'}` : 'Comment fonctionne l’effet-réponse ?';
  return (
    <span className={`rpg-activation-description${reponse ? ' rpg-activation-description--reponse' : ''}${epuisee || enAttente ? ' is-epuisee' : ''}${className ? ` ${className}` : ''}`} data-effet-active={reponse ? 'reponse' : 'activation'}>
      <span className="rpg-activation-description__icone" aria-hidden="true">{reponse ? <RpgSpiraleReponse /> : <RpgEclairActivation />}</span>
      <span className="rpg-activation-description__contenu">
        <span className="rpg-activation-description__en-tete">
          <span className="rpg-activation-description__titre">{reponse ? 'Effet-réponse' : 'Effet activé'}</span>
          {(compact || reponse) && (aideInteractive
            ? <button type="button" className="rpg-activation-description__aide" aria-label={labelAide} aria-expanded={aideOuverte} aria-controls={aideOuverte ? aideId : undefined} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.preventDefault(); event.stopPropagation(); setAideOuvertePour((ouvertePour) => ouvertePour === cleCarte ? null : cleCarte); }} onKeyDown={(event) => { if (event.key === 'Escape' && aideOuverte) { event.stopPropagation(); setAideOuvertePour(null); } }}>?</button>
            : <span className="rpg-activation-description__aide" title={explication} aria-hidden="true">?</span>)}
        </span>
        <span>{compact ? texteActivationCourte(carte) : texte}</span>
        {(compact || reponse) && aideInteractive && aideOuverte && <span id={aideId} className="rpg-activation-description__explication">{explication}</span>}
        {epuisee ? <small className="rpg-activation-description__etat">Déjà utilisé pendant cette présence</small> : enAttente && <small className="rpg-activation-description__etat">Disponible au prochain tour de son camp</small>}
      </span>
    </span>
  );
}

/** Encadre aussi les précisions de portée propres à Conquête. */
export function RpgActivationNote({ note, className = '' }) {
  if (!note) return null;
  return <span className={`rpg-activation-description rpg-activation-description--note${className ? ` ${className}` : ''}`}><span className="rpg-activation-description__icone" aria-hidden="true"><RpgEclairActivation /></span><span>{note}</span></span>;
}
