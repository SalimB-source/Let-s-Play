import { rpgAfflictionsVisuelles } from './rpgAfflictionsVisuelles.js';

/** Décor seulement : la carte et ses commandes restent entièrement cliquables. */
export default function RpgAfflictionsVisuelles({ entite }) {
  return rpgAfflictionsVisuelles(entite).map((type) => (
    <span key={type} className={`rpg-affliction rpg-affliction--${type}`} data-affliction={type} aria-hidden="true">
      {type === 'etourdissement' ? <svg className="rpg-etourdissement-spirale" viewBox="0 0 64 64" focusable="false">
        <path d="M32 32 C28 27 38 23 41 30 C47 43 23 49 18 35 C10 13 47 7 53 30 C62 63 7 66 6 32" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      </svg> : <><i /><i /><i /></>}
    </span>
  ));
}
