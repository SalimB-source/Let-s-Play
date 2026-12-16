import { useId } from 'react';
import { plateauParId } from './rpgPlateaux.js';
import { RPG_DECORS_ANIMES } from './rpgDecorsAnimes.js';
import './rpg-decor-anime.css';

// Départs déterministes aux bords : aucun tirage ni minuterie de jeu.
const PARTICULES = Array.from({ length: 24 }, (_, i) => [
  i < 12 ? 24 + (i * 47) % 150 : 1026 + (i * 37) % 150,
  30 + (i * 113) % 730,
]);

/** Un seul SVG, sans interaction, par territoire. Les dalles et accessoires
 * restent fixes ; seuls les rectangles d'eau sont redessinés/déformés. */
export default function RpgDecorAnime({ plateau, cote = 'entier' }) {
  const uid = `decor-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const decor = RPG_DECORS_ANIMES[plateau];
  const terrain = plateauParId(plateau);
  if (!decor || !terrain) return null;
  const particules = ['sable', 'neige', 'sables-magiques', 'cristal', 'caustiques'].includes(decor.type);
  return <span className={`rpg-decor-anime rpg-decor-anime--${cote} rpg-decor-anime--${decor.type}`}
    data-decor-anime={plateau} data-decor-type={decor.type} aria-hidden="true"
    style={{ '--decor-couleur': decor.couleur }}>
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <radialGradient id={`${uid}-viking-crystal`} cx="34%" cy="28%" r="72%">
          <stop offset="0" stopColor="#f4ffff" stopOpacity=".98" />
          <stop offset=".28" stopColor="#9ff7ff" stopOpacity=".9" />
          <stop offset=".72" stopColor="#3b9dbb" stopOpacity=".72" />
          <stop offset="1" stopColor="#153b5d" stopOpacity=".96" />
        </radialGradient>
        <radialGradient id={`${uid}-viking-glow`}>
          <stop offset="0" stopColor="#8cecff" stopOpacity=".42" />
          <stop offset="1" stopColor="#8cecff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor="currentColor" stopOpacity=".6" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        {decor.eau && <>
          <clipPath id={`${uid}-eau`}>{decor.eau.map(([x, y, width, height], i) => <rect key={i} {...{ x, y, width, height }} />)}</clipPath>
          <filter id={`${uid}-vagues`} x="0" y="0" width="1200" height="800" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".01 .045" numOctaves="1" seed="11" result="courant">
              <animate attributeName="baseFrequency" values=".01 .045;.019 .075;.01 .045" dur="9s" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="courant" scale="8" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </>}
      </defs>
      {decor.eau && <g clipPath={`url(#${uid}-eau)`}>
        <image href={`${import.meta.env.BASE_URL}${terrain.fichier}`} width="1200" height="800" filter={`url(#${uid}-vagues)`} />
      </g>}
      {plateau === 'village-viking' && [86, 1114].map((x, i) => (
        <g key={i} className="rpg-viking-altar" transform={`translate(${x} 405) scale(${i ? -1 : 1} 1)`}>
          <ellipse className="rpg-viking-altar__aura" cx="0" cy="8" rx="58" ry="76" fill={`url(#${uid}-viking-glow)`} />
          <ellipse cx="0" cy="61" rx="37" ry="10" fill="#101a22" opacity=".58" />
          <path d="M-34 42 L-27 57 L27 57 L34 42 L23 34 L-23 34Z" fill="#62584c" stroke="#b7a58b" strokeWidth="2" />
          <path d="M-28 36 L-22 4 L22 4 L28 36 L18 43 L-18 43Z" fill="#563b2b" stroke="#9c7650" strokeWidth="3" />
          <path d="M-21 10 L-16 33 L16 33 L21 10Z" fill="#765239" stroke="#c09a68" strokeWidth="1.5" />
          <path d="M-27 3 L0 -5 L27 3 L20 11 L-20 11Z" fill="#8a755d" stroke="#d0c0a5" strokeWidth="2" />
          <path d="M-30 44 L-22 49 L22 49 L30 44" fill="none" stroke="#d0b17b" strokeWidth="2" />
          <path d="M-13 18 l5 5 -5 5 M13 18 l-5 5 5 5 M0 14 v17" fill="none" stroke="#d9c49a" strokeWidth="2" strokeLinecap="round" />
          <path d="M-22 2 L-18 -8 L-8 -13 L0 -16 L8 -13 L18 -8 L22 2Z" fill="#a7eaff" opacity=".32" />
          <circle className="rpg-viking-altar__crystal" cx="0" cy="-29" r="21" fill={`url(#${uid}-viking-crystal)`} stroke="#c9f8ff" strokeWidth="2" />
          <path d="M-12 -38 Q-5 -48 4 -45" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
          <path d="M-26 -5 L-20 -11 L-14 -5 M14 -5 L20 -11 L26 -5" fill="none" stroke="#bceeff" strokeWidth="2" opacity=".75" />
          <path d="M-36 27 l7 -5 7 5 M22 27 l7 -5 7 5" fill="none" stroke="#d6bd8e" strokeWidth="2" />
        </g>
      ))}
      {decor.foyers?.map(([x, y], i) => <g key={i} className="rpg-decor-foyer" transform={`translate(${x} ${y})`} style={{ '--decor-delai': `${-i * .73}s` }}>
        <ellipse className="rpg-decor-halo" rx="65" ry="48" fill={`url(#${uid}-halo)`} />
        <path className="rpg-decor-flamme" d="M0 6 C-10 0 -8 -8 0 -20 C-1 -11 10 -6 7 1 Q4 8 0 6Z" fill="#ffce7b" />
        <path className="rpg-decor-flamme rpg-decor-flamme--coeur" d="M0 5 Q-5 0 0 -9 Q6 0 0 5Z" fill="#fff2bd" />
      </g>)}
      {particules && <g className="rpg-decor-particules">
        {PARTICULES.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse className="rpg-decor-grain" rx={decor.type === 'sable' ? 5 : 2 + i % 3} ry={decor.type === 'sable' ? 1 : 2 + i % 3}
            style={{ '--decor-delai': `${-i * .83}s`, '--decor-duree': `${6 + i % 5}s` }} />
        </g>)}
      </g>}
      {['sable', 'sables-magiques'].includes(decor.type) && <g className="rpg-decor-vent">
        {[140, 440, 690].map((y, i) => <g key={y} transform={`translate(0 ${y})`}>
          <path d="M-30 10 Q85 -30 200 15" pathLength="100" className="rpg-decor-souffle" style={{ '--decor-delai': `${-i * 2}s` }} />
          <path d="M1010 10 Q1130 -20 1240 20" pathLength="100" className="rpg-decor-souffle" style={{ '--decor-delai': `${-i * 2 - 3}s` }} />
        </g>)}
      </g>}
      {decor.type === 'brume' && <g className="rpg-decor-brumes">
        {[[60, 720], [1140, 700], [50, 160], [1150, 200]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}>
          <ellipse className="rpg-decor-brume" rx="220" ry="85" fill={`url(#${uid}-halo)`} style={{ '--decor-delai': `${-i * 3}s` }} />
        </g>)}
      </g>}
      {['caustiques', 'aurore', 'cristal'].includes(decor.type) && <g className="rpg-decor-reflets">
        {[100, 1100].map((x, i) => <g key={x} transform={`translate(${x} 400)`}>
          <path className="rpg-decor-reflet" d="M0 -400 C100 -240 -110 -120 0 0 S100 220 0 400" style={{ '--decor-delai': `${-i * 4}s` }} />
        </g>)}
      </g>}
    </svg>
  </span>;
}
