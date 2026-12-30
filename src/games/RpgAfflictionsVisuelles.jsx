import { Fragment } from 'react';
import RpgFiolePoison from './RpgFiolePoison.jsx';
import { rpgAfflictionsVisuelles } from './rpgAfflictionsVisuelles.js';

/** Décor seulement : la carte et ses commandes restent entièrement cliquables. */
export default function RpgAfflictionsVisuelles({ entite }) {
  return rpgAfflictionsVisuelles(entite).map((type) => (
    <Fragment key={type}>
      <span className={`rpg-affliction rpg-affliction--${type}`} data-affliction={type} aria-hidden="true">
        {type === 'etourdissement' ? <svg className="rpg-etourdissement-spirale" viewBox="0 0 64 64" focusable="false">
          <path d="M32 32 C28 27 38 23 41 30 C47 43 23 49 18 35 C10 13 47 7 53 30 C62 63 7 66 6 32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg> : type === 'silence' ? <svg viewBox="0 0 64 64" focusable="false"><path d="M12 24h11l14-11v38L23 40H12zM45 24l10 16m0-16L45 40" fill="none" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /></svg> : type === 'degradation' ? null : <><i /><i /><i /></>}
      </span>
      {/* Hors du calque, qui rogne et pâlit son contenu : la fiole déborde. */}
      {type === 'poison' && <RpgFiolePoison />}
      {type === 'degradation' && <RpgFiolePoison degradation />}
    </Fragment>
  ));
}
