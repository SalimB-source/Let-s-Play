/** Anime uniquement les pixels peints des canaux et des braseros.
 * Chaque filtre est borné à sa petite zone ; aucun déplacement de caméra,
 * aucune nappe colorée qui repeindrait les textures choisies. */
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
              values={zone.type === 'eau' ? '.025 .065;.029 .072;.025 .065' : '.045 .07;.06 .09;.045 .07'}
              dur={zone.type === 'eau' ? `${7 + i}s` : `${1.6 + i * .21}s`} repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="ondes" scale={zone.type === 'eau' ? 9 : 13} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </g>)}
    </defs>
    {zones.map((zone, i) => <g key={i} clipPath={`url(#${uid}-zone-${i})`} data-palais-animation={zone.type}>
      <image href={image} width="1200" height="800" preserveAspectRatio="none"
        filter={`url(#${uid}-vagues-${i})`} className={`rpg-palais-peint__${zone.type}`} />
    </g>)}
  </svg>;
}
