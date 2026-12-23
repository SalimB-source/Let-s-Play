import './rpg-spirale-sommeil.css';

/** Trois tours et demi autour du centre : un tourbillon fin et large, que rien
 * ne rapproche de la petite spirale bleue des effets-réponse. */
const TRACE = Array.from({ length: 106 }, (_, i) => {
  const angle = (i / 105) * 7 * Math.PI;
  const rayon = 2 + (i / 105) * 42;
  return `${i ? 'L' : 'M'}${(50 + rayon * Math.cos(angle)).toFixed(1)} ${(50 + rayon * Math.sin(angle)).toFixed(1)}`;
}).join('');

/** La spirale grise du mal d'invocation : la créature n'a pas encore ses esprits. */
export default function RpgSpiraleSommeil() {
  return <span className="rpg-card__sommeil" aria-hidden="true">
    <svg viewBox="0 0 100 100" focusable="false">
      <path d={TRACE} fill="none" stroke="#14181d" strokeOpacity=".75" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d={TRACE} fill="none" stroke="#c3c9d0" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </span>;
}
