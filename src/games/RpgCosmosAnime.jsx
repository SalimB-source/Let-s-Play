/** La Galaxie des Heures, par-dessus la peinture : quelques étoiles filantes et
 * la lueur des cristaux. La galaxie qui tourne et le rayon d'heure vivent dans
 * la scène 3D (`rpgCosmosVivant.js`). Repère 1200×800, voir `rpgDecorsAnimes.js`. */
export default function RpgCosmosAnime({ uid, decor }) {
  const { cristaux, filantes } = decor.cosmos;
  return <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" focusable="false">
    <defs>
      <radialGradient id={`${uid}-cristal`}>
        <stop offset="0" stopColor="#8fc4ff" stopOpacity=".5" />
        <stop offset=".4" stopColor="#4d8dff" stopOpacity=".2" />
        <stop offset="1" stopColor="#2f5cff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-filante`}>
        <stop offset="0" stopColor="#bcd8ff" stopOpacity="0" />
        <stop offset="1" stopColor="#f4f9ff" />
      </linearGradient>
    </defs>
    {cristaux.map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y})`} data-cosmos-animation="cristal">
      <circle className="rpg-peint-lueur" r={r} fill={`url(#${uid}-cristal)`}
        style={{ '--decor-delai': `${-i * 1.1}s`, '--decor-duree': `${5 + (i % 3) * 1.3}s` }} />
    </g>)}
    {filantes.map(([x, y, angle], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`} data-cosmos-animation="filante">
      <path className="rpg-cosmos-filante" d="M0 0 L88 -1.1 Q91 0 88 1.1Z" fill={`url(#${uid}-filante)`}
        style={{ '--decor-delai': `${-i * 5.3}s` }} />
    </g>)}
  </svg>;
}
