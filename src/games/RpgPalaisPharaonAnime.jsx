/** Anime uniquement les pixels peints des canaux et des braseros.
 * Chaque filtre est borné à sa petite zone ; aucun déplacement de caméra,
 * aucune nappe colorée qui repeindrait les textures choisies. */
// Suites irrégulières (ni aller-retour ni pas constant) : la flamme ne
// trahit pas de boucle, chaque brasero suit la sienne.
const FEU_FREQUENCES = [
  '.045 .07;.058 .095;.049 .078;.066 .101;.044 .074;.061 .088;.052 .083;.07 .097;.047 .072;.045 .07',
  '.05 .075;.043 .069;.063 .092;.055 .087;.068 .1;.046 .071;.059 .09;.049 .081;.064 .094;.05 .075',
];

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
          <feTurbulence type="fractalNoise" baseFrequency={zone.type === 'eau' ? '.025 .065' : '.045 .07'} numOctaves="2" seed={i + 3} result="ondes">
            <animate attributeName="baseFrequency"
              values={zone.type === 'eau' ? '.025 .065;.029 .072;.025 .065' : FEU_FREQUENCES[i % 2]}
              dur={zone.type === 'eau' ? `${7 + i}s` : `${5.3 + i * 1.9}s`} repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="ondes" scale={zone.type === 'eau' ? 9 : 13} xChannelSelector="R" yChannelSelector="G">
            {/* Le souffle du feu suit un autre rythme, incommensurable avec la
                turbulence : les deux cycles ne se recalent qu'après des minutes. */}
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
