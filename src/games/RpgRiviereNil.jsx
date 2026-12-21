import { useId } from 'react';
import { plateauParId } from './rpgPlateaux.js';
import './rpg-riviere-nil.css';

/** Même projection « cover » que la peinture, même découpe de territoire.
 * Seule l'eau du Nil, le long du bord droit, est redessinée : ni les cartes,
 * ni le sable ne bougent. Le courant ride le fleuve et le vent agite les
 * palmiers et les roseaux de la rive. */
export default function RpgRiviereNil({ plateau, cote = 'entier' }) {
  const id = `nil-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  if (plateau !== 'necropole-des-dalles') return null;
  const fichier = plateauParId(plateau).fichier;
  const image = `${import.meta.env.BASE_URL}${fichier}`;
  return <span className={`rpg-riviere-nil rpg-riviere-nil--${cote}`} aria-hidden="true" data-riviere-nil={cote}>
    <svg viewBox="0 0 3840 2160" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <clipPath id={`${id}-rive`}><rect x="3400" y="0" width="440" height="2160" /></clipPath>
        {/* Le courant : des rides étirées dans le sens du fleuve, deux rythmes
            incommensurables (fréquence et amplitude) pour ne pas trahir de boucle. */}
        <filter id={`${id}-courant`} filterUnits="userSpaceOnUse" x="3380" y="0" width="460" height="2160" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".018 .004" numOctaves="2" seed="7" result="vagues">
            <animate attributeName="baseFrequency" values=".018 .004;.026 .007;.021 .005;.03 .006;.017 .0045;.018 .004" dur="13s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="vagues" scale="34" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" values="30;40;33;44;29;36;30" dur="7.3s" repeatCount="indefinite" />
          </feDisplacementMap>
        </filter>
        {/* Le vent : seuls les palmiers et les roseaux de la rive ondulent ; le
            filtre reste borné à la rive pour ne pas coûter tout l'écran. */}
        <clipPath id={`${id}-feuillages`}>
          {FEUILLAGES.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
          <rect x="3020" y="0" width="380" height="2160" />
        </clipPath>
        <filter id={`${id}-vent`} filterUnits="userSpaceOnUse" x="2520" y="0" width="900" height="2160" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="2" seed="11" result="rafales">
            <animate attributeName="baseFrequency" values=".006 .009;.008 .011;.0065 .0085;.009 .012;.006 .009" dur="9.7s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="rafales" scale="14" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" values="10;18;12;21;9;15;10" keyTimes="0;.14;.3;.47;.63;.81;1" dur="5.9s" repeatCount="indefinite" />
          </feDisplacementMap>
        </filter>
      </defs>
      <g clipPath={`url(#${id}-feuillages)`} data-nil-animation="vent">
        <image href={image} width="3840" height="2160" filter={`url(#${id}-vent)`} />
      </g>
      <g clipPath={`url(#${id}-rive)`} data-nil-animation="courant">
        <image href={image} width="3840" height="2160" filter={`url(#${id}-courant)`} />
      </g>
    </svg>
  </span>;
}

/** Les palmiers peints (centre et rayon, repère 3840×2160). */
const FEUILLAGES = [
  [2928, 100, 230], [2768, 290, 190], [3056, 1090, 220], [2928, 1830, 220],
];
