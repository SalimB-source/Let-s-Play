import { useId } from 'react';
import { plateauParId } from './rpgPlateaux.js';
import './rpg-riviere-nil.css';

/** Même projection « cover » que la peinture, même découpe de territoire.
 * Seule l'eau du Nil, le long du bord droit, est redessinée : ni les cartes,
 * ni le sable ne bougent. Le courant descend le fleuve, du haut vers le bas. */
export default function RpgRiviereNil({ plateau, cote = 'entier' }) {
  const id = `nil-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (plateau !== 'necropole-des-dalles') return null;
  const fichier = plateauParId(plateau).fichier;
  return <span className={`rpg-riviere-nil rpg-riviere-nil--${cote}`} aria-hidden="true" data-riviere-nil={cote}>
    <svg viewBox="0 0 3840 2160" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <clipPath id={`${id}-rive`}><rect x="3400" y="0" width="440" height="2160" /></clipPath>
        <filter id={`${id}-courant`} filterUnits="userSpaceOnUse" x="3380" y="0" width="460" height="2160" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".015 .003" numOctaves="1" seed="7" result="vagues">
            <animate attributeName="baseFrequency" values=".015 .003;.025 .006;.019 .004;.015 .003" dur="11s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="vagues" scale="24" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}-rive)`}>
        <image href={`${import.meta.env.BASE_URL}${fichier}`} width="3840" height="2160" filter={`url(#${id}-courant)`} />
      </g>
    </svg>
  </span>;
}
