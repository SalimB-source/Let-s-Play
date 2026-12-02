import './rpg-fauchage-arc.css';

/** Balayage de lame horizontal, sans trait de ciblage ni pointe de flèche. */
export default function RpgFauchageArc({ effet }) {
  return <span className={`rpg-fauchage-arc${effet.inverse ? ' is-inverse' : ''}`} aria-hidden="true"
    data-fauchage-id={effet.id} style={{ left: effet.x, top: effet.y, width: effet.width, height: effet.height }}>
    <svg viewBox="0 0 300 100" preserveAspectRatio="none" focusable="false">
      <path className="rpg-fauchage-arc__traine" d="M 8 82 Q 150 -16 292 82" pathLength="1" />
      <path className="rpg-fauchage-arc__halo" d="M 8 70 Q 150 -24 292 70" pathLength="1" />
      <path className="rpg-fauchage-arc__lame" d="M 8 70 Q 150 -24 292 70" pathLength="1" />
      <path className="rpg-fauchage-arc__fil" d="M 14 66 Q 150 -20 286 66" pathLength="1" />
    </svg>
  </span>;
}
