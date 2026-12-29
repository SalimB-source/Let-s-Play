/** Les Plaines de Yōtei, par-dessus la peinture : des feuilles de ginkgo et
 * d'érable portées par le vent, quelques traits de vent et la lueur des deux
 * lanternes. Les herbes, elles, se couchent dans la scène 3D
 * (`rpgPlaineVivante.js`). Repère 1200×800, voir `rpgDecorsAnimes.js`. */
const GINKGO = 'M0 9 Q-1 4 -1 1 Q-7 1 -10 -4 Q-6 -10 -1 -8 L0 -4 L1 -8 Q6 -10 10 -4 Q7 1 1 1 Q1 4 0 9Z';
const ERABLE = 'M0 10 L-1 4 L-7 6 L-5 2 L-11 -1 L-6 -3 L-7 -8 L-3 -5 L0 -12 L3 -5 L7 -8 L6 -3 L11 -1 L5 2 L7 6 L1 4Z';

export default function RpgPlaineAnimee({ uid, decor }) {
  return <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      <radialGradient id={`${uid}-lueur`}>
        <stop offset="0" stopColor="#ffc06a" stopOpacity=".5" />
        <stop offset=".35" stopColor="#ffa945" stopOpacity=".26" />
        <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
      </radialGradient>
    </defs>
    {decor.feux.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} data-plaine-animation="lanterne">
      <circle className="rpg-peint-lueur" r="58" fill={`url(#${uid}-lueur)`}
        style={{ '--decor-delai': `${-i * 1.3}s`, '--decor-duree': `${3.3 + i * 0.8}s` }} />
    </g>)}
    {decor.souffles.map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`} data-plaine-animation="vent">
      <path className="rpg-plaine-souffle" pathLength="100"
        d="M0 0 C110 -46 190 8 300 -40 S430 -104 452 -66 S402 -34 398 -62"
        style={{ '--decor-delai': `${-i * 3.4}s` }} />
    </g>)}
    {decor.feuilles.map(([y, taille, erable], i) => <g key={i} transform={`translate(0 ${y})`} data-plaine-animation="feuille">
      <g className="rpg-plaine-feuille" style={{ '--decor-delai': `${-i * 2.3}s`, '--decor-duree': `${10 + (i * 5) % 7}s` }}>
        <g transform={`scale(${taille})`}>
          <path className="rpg-plaine-feuille__limbe" d={erable ? ERABLE : GINKGO} fill={erable ? '#c23a2c' : '#f0b935'}
            stroke={erable ? '#6d1712' : '#8d5f12'} strokeWidth=".7"
            style={{ '--decor-duree': `${1.7 + (i % 4) * 0.45}s` }} />
        </g>
      </g>
    </g>)}
  </svg>;
}
