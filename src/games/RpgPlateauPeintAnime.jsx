/** Les plateaux peints vus de dessus, bordés par la mer (Navire Pirate, Ruines
 * de Tipaza) : la houle et l'écume bougent de chaque côté, les feux respirent,
 * l'or scintille et une ombre (voiles ou nuages) glisse sur le sol.
 * Le terrain et les accessoires peints restent immobiles ; tout est décrit dans
 * `rpgDecorsAnimes.js`, en coordonnées 1200×800. */
import SvgFluxBruit, { regionFlux } from './SvgFluxBruit.jsx';

export default function RpgPlateauPeintAnime({ uid, decor, image }) {
  return <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      {decor.mers.map(({ contour, zone, dx = 0, dy = HOULE.dy }, i) => <g key={i}>
        <clipPath id={`${uid}-mer-${i}`}><path d={contour} clipRule="evenodd" /></clipPath>
        <filter id={`${uid}-houle-${i}`} filterUnits="userSpaceOnUse" {...regionFlux(zone, dx, dy)} colorInterpolationFilters="sRGB">
          <SvgFluxBruit result="houle" baseFrequency=".022 .011" seed={5 + i * 8} zone={zone} dx={dx} dy={dy} dur={HOULE.dur + i * 0.9} />
          <feDisplacementMap in="SourceGraphic" in2="houle" scale="16" xChannelSelector="R" yChannelSelector="G">
            <animate attributeName="scale" values="13;18;15;20;13;17;13" dur={`${8.3 + i * 1.4}s`} repeatCount="indefinite" />
          </feDisplacementMap>
        </filter>
      </g>)}
      <clipPath id={`${uid}-sol`}><path d={decor.sol} /></clipPath>
      <radialGradient id={`${uid}-lueur`}>
        <stop offset="0" stopColor="#ffb85c" stopOpacity=".26" />
        <stop offset=".35" stopColor="#ffa945" stopOpacity=".3" />
        <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${uid}-ombre`}>
        <stop offset="0" stopColor="#0a1016" stopOpacity=".26" />
        <stop offset=".45" stopColor="#0a1016" stopOpacity=".19" />
        <stop offset="1" stopColor="#0a1016" stopOpacity="0" />
      </radialGradient>
      {decor.flammes?.map(([x, y, r], i) => {
        const zone = { x: x - r, y: y - r, width: 2 * r, height: 2 * r };
        return <g key={i}>
          <clipPath id={`${uid}-flamme-${i}`}><circle cx={x} cy={y} r={r} /></clipPath>
          <filter id={`${uid}-feu-${i}`} filterUnits="userSpaceOnUse" {...regionFlux(zone, 0, FLAMME.dy)} colorInterpolationFilters="sRGB">
            <SvgFluxBruit result="flamme" baseFrequency=".05 .08" seed={21 + i} zone={zone} dy={FLAMME.dy} dur={FLAMME.dur + i * 0.29} />
            <feDisplacementMap in="SourceGraphic" in2="flamme" scale="11" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </g>;
      })}
    </defs>
    {decor.mers.map((_, i) => <g key={i} clipPath={`url(#${uid}-mer-${i})`} data-peint-animation="mer">
      <image href={image} width="1200" height="800" preserveAspectRatio="none" filter={`url(#${uid}-houle-${i})`} />
    </g>)}
    <g clipPath={`url(#${uid}-sol)`} data-peint-animation="ombre">
      <ellipse className="rpg-peint-ombre" cx="600" cy="400" rx="520" ry="270" fill={`url(#${uid}-ombre)`} />
    </g>
    {decor.flammes?.map((_, i) => <g key={i} clipPath={`url(#${uid}-flamme-${i})`} data-peint-animation="flamme">
      <image href={image} width="1200" height="800" preserveAspectRatio="none" filter={`url(#${uid}-feu-${i})`} />
    </g>)}
    {decor.feux.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} data-peint-animation="feu">
      <circle className="rpg-peint-lueur" r="62" fill={`url(#${uid}-lueur)`}
        style={{ '--decor-delai': `${-i * 0.83}s`, '--decor-duree': `${3.1 + (i % 3) * 0.7}s` }} />
    </g>)}
    {decor.eclats?.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} data-peint-animation="or">
      <path className="rpg-peint-eclat" d="M0 -9 Q1 -1 9 0 Q1 1 0 9 Q-1 1 -9 0 Q-1 -1 0 -9Z"
        style={{ '--decor-delai': `${-i * 1.7}s`, '--decor-duree': `${7 + (i % 3) * 1.6}s` }} />
    </g>)}
  </svg>;
}

/** Par défaut l'eau descend : le bateau avance vers le haut du plateau. */
const HOULE = { dy: 130, dur: 7.5 };
/** Les flammes peintes montent, sur la seule surface du brasero. */
const FLAMME = { dy: -50, dur: 1.9 };
