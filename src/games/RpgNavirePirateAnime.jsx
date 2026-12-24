/** Le Navire Pirate, vu de dessus, proue vers le haut : la mer file de chaque
 * côté de la coque et emporte l'écume vers la poupe, les lanternes respirent,
 * l'or du coffre scintille et l'ombre des voiles glisse sur le pont.
 * Le pont, les canons et les accessoires peints restent immobiles. */
import SvgFluxBruit, { regionFlux } from './SvgFluxBruit.jsx';

export default function RpgNavirePirateAnime({ uid, decor, image }) {
  return <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      {decor.mers.map(({ contour, zone }, i) => <g key={i}>
        <clipPath id={`${uid}-mer-${i}`}><path d={contour} /></clipPath>
        <filter id={`${uid}-houle-${i}`} filterUnits="userSpaceOnUse" {...regionFlux(zone, 0, HOULE.dy)} colorInterpolationFilters="sRGB">
          <SvgFluxBruit result="houle" baseFrequency=".022 .011" seed={5 + i * 8} zone={zone} dy={HOULE.dy} dur={HOULE.dur + i * 0.9} />
          <feDisplacementMap in="SourceGraphic" in2="houle" scale="16" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" values="13;18;15;20;13;17;13" dur={`${8.3 + i * 1.4}s`} repeatCount="indefinite" />
          </feDisplacementMap>
        </filter>
      </g>)}
      <clipPath id={`${uid}-pont`}><path d={decor.pont} /></clipPath>
      <radialGradient id={`${uid}-lueur`}>
        <stop offset="0" stopColor="#ffdc96" stopOpacity=".42" />
        <stop offset=".35" stopColor="#ffa945" stopOpacity=".3" />
        <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-voile`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0a1016" stopOpacity="0" />
        <stop offset=".3" stopColor="#0a1016" stopOpacity=".3" />
        <stop offset=".7" stopColor="#0a1016" stopOpacity=".3" />
        <stop offset="1" stopColor="#0a1016" stopOpacity="0" />
      </linearGradient>
    </defs>
    {decor.mers.map((_, i) => <g key={i} clipPath={`url(#${uid}-mer-${i})`} data-navire-animation="mer">
      <image href={image} width="1200" height="800" preserveAspectRatio="none" filter={`url(#${uid}-houle-${i})`} />
    </g>)}
    <g clipPath={`url(#${uid}-pont)`} data-navire-animation="voiles">
      <path className="rpg-navire-voile" d="M180 250 Q600 140 1020 250 L1020 520 Q600 640 180 520Z" fill={`url(#${uid}-voile)`} />
    </g>
    {decor.lanternes.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} data-navire-animation="lanterne">
      <circle className="rpg-navire-lueur" r="62" fill={`url(#${uid}-lueur)`}
        style={{ '--decor-delai': `${-i * 0.83}s`, '--decor-duree': `${3.1 + (i % 3) * 0.7}s` }} />
    </g>)}
    {decor.eclats.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} data-navire-animation="or">
      <path className="rpg-navire-eclat" d="M0 -9 Q1 -1 9 0 Q1 1 0 9 Q-1 1 -9 0 Q-1 -1 0 -9Z"
        style={{ '--decor-delai': `${-i * 1.7}s`, '--decor-duree': `${7 + (i % 3) * 1.6}s` }} />
    </g>)}
  </svg>;
}

/** L'eau descend vers la poupe : le bateau avance vers le haut du plateau. */
const HOULE = { dy: 130, dur: 7.5 };
