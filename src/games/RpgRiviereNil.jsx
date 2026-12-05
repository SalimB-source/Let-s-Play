import { useId } from 'react';
import { plateauParId } from './rpgPlateaux.js';
import './rpg-riviere-nil.css';

/** Même projection « cover » que la peinture, même découpe de territoire.
 * Seule l'eau sous la berge est redessinée : ni les cartes, ni le sable ne bougent. */
export default function RpgRiviereNil({ plateau, cote = 'entier' }) {
  const id = `nil-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (plateau !== 'necropole-des-dalles') return null;
  const fichier = plateauParId(plateau).fichier;
  return <span className={`rpg-riviere-nil rpg-riviere-nil--${cote}`} aria-hidden="true" data-riviere-nil={cote}>
    <svg viewBox="0 0 3840 2160" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <clipPath id={`${id}-rive`}><rect x="0" y="1840" width="3840" height="320" /></clipPath>
        <filter id={`${id}-courant`} filterUnits="userSpaceOnUse" x="0" y="1820" width="3840" height="340" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".003 .015" numOctaves="1" seed="7" result="vagues">
            <animate attributeName="baseFrequency" values=".003 .015;.006 .025;.003 .015" dur="9s" repeatCount="indefinite" />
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
