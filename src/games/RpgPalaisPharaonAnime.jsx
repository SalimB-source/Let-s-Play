/** Anime uniquement les pixels peints des canaux et des braseros.
 * Chaque filtre est borné à sa petite zone ; aucun déplacement de caméra,
 * aucune nappe colorée qui repeindrait les textures choisies. */
import SvgFluxBruit from './SvgFluxBruit.jsx';

// Le bruit glisse au lieu de respirer : l'eau descend les canaux, la flamme
// monte. Chaque brasero a sa propre vitesse, le souffle (amplitude) suit un
// autre rythme : rien ne s'inverse ni ne se recale visiblement.
const FLUX = {
  eau: { baseFrequency: '.025 .065', dy: 70, dur: 9, scale: 9 },
  feu: { baseFrequency: '.045 .07', dy: -60, dur: 1.9, scale: 13 },
};

export default function RpgPalaisPharaonAnime({ uid, decor, image }) {
  const zones = [
    ...decor.eau.map((d, i) => ({ d, type: 'eau', x: i ? 935 : 40, y: 165, width: 225, height: 610 })),
    ...decor.feux.map((d, i) => ({ d, type: 'feu', x: i ? 935 : 190, y: 355, width: 80, height: 75 })),
  ];
  return <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      {zones.map((zone, i) => <g key={i}>
        <clipPath id={`${uid}-zone-${i}`}><path d={zone.d} /></clipPath>
        <filter id={`${uid}-vagues-${i}`} filterUnits="userSpaceOnUse"
          x={zone.x} y={zone.y} width={zone.width} height={zone.height} colorInterpolationFilters="sRGB">
          <SvgFluxBruit result="ondes" baseFrequency={FLUX[zone.type].baseFrequency} seed={i + 3} zone={zone}
            dy={FLUX[zone.type].dy} dur={zone.type === 'feu' ? FLUX.feu.dur + i * 0.37 : FLUX.eau.dur + i} />
          <feDisplacementMap in="SourceGraphic" in2="ondes" scale={FLUX[zone.type].scale} xChannelSelector="R" yChannelSelector="G">
            {/* Le souffle du feu : une amplitude qui varie sans motif régulier. */}
            {zone.type === 'feu' && <animate attributeName="scale" values="11;16;9;18;12;14;10;17;11"
              keyTimes="0;.09;.21;.34;.46;.58;.71;.86;1" dur={`${3.7 + i * 1.3}s`} repeatCount="indefinite" />}
          </feDisplacementMap>
        </filter>
      </g>)}
    </defs>
    {zones.map((zone, i) => <g key={i} clipPath={`url(#${uid}-zone-${i})`} data-palais-animation={zone.type}>
      <image href={image} width="1200" height="800" preserveAspectRatio="none"
        filter={`url(#${uid}-vagues-${i})`} className={`rpg-palais-peint__${zone.type}`} />
    </g>)}
  </svg>;
}
