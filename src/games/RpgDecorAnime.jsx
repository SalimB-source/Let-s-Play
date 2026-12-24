import { useId } from 'react';
import { plateauParId } from './rpgPlateaux.js';
import { RPG_DECORS_ANIMES } from './rpgDecorsAnimes.js';
import './rpg-decor-anime.css';
import RpgCosmosAnime from './RpgCosmosAnime.jsx';
import RpgPalaisPharaonAnime from './RpgPalaisPharaonAnime.jsx';
import RpgPlaineAnimee from './RpgPlaineAnimee.jsx';
import RpgPlateauPeintAnime from './RpgPlateauPeintAnime.jsx';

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
  const Peinture = decor.cosmos ? RpgCosmosAnime : decor.plaine ? RpgPlaineAnimee : decor.mers ? RpgPlateauPeintAnime : RpgPalaisPharaonAnime;
  return <span className={`rpg-decor-anime rpg-decor-anime--${cote} rpg-decor-anime--${decor.type}`}
    data-decor-anime={plateau} data-decor-type={decor.type} aria-hidden="true"
    style={{ '--decor-couleur': decor.couleur }}>
    {decor.peintureAnimee ? <Peinture uid={uid} decor={decor} image={`${import.meta.env.BASE_URL}${terrain.fichier}`} /> : <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
      <defs>
        <radialGradient id={`${uid}-halo`}>
          <stop offset="0" stopColor="currentColor" stopOpacity=".6" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
        {decor.eau && <>
          <linearGradient id={`${uid}-eau`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#70c6d0" stopOpacity=".72" />
            <stop offset=".42" stopColor="#176184" stopOpacity=".9" />
            <stop offset="1" stopColor="#082b48" stopOpacity=".96" />
          </linearGradient>
          <filter id={`${uid}-miroir`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
        </>}
      </defs>
      {decor.eau && <g className="rpg-decor-eau">
        {decor.eau.map((d, i) => <g key={i}>
          <path d={d} fill={`url(#${uid}-eau)`} stroke="#9ad8df" strokeOpacity=".62" strokeWidth="4" />
          <path d={d} className="rpg-decor-eau__reflet" />
          <path d={d} className="rpg-decor-eau__courant" />
        </g>)}
        <path d="M52 176 Q84 158 126 180 M1074 180 Q1116 158 1148 176 M52 531 Q84 513 126 535 M1074 535 Q1116 513 1148 531"
          className="rpg-decor-eau__rides" />
      </g>}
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
      {['aurore', 'cristal'].includes(decor.type) && <g className="rpg-decor-reflets">
        {[100, 1100].map((x, i) => <g key={x} transform={`translate(${x} 400)`}>
          <path className="rpg-decor-reflet" d="M0 -400 C100 -240 -110 -120 0 0 S100 220 0 400" style={{ '--decor-delai': `${-i * 4}s` }} />
        </g>)}
      </g>}
    </svg>}
  </span>;
}