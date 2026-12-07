import './rpg-sort-zone-fx.css';

/** Anticipation, front élémentaire puis dissipation ; aucun geste intercepté. */
export default function RpgSortZoneFx({ effet }) {
  return <span className={`rpg-sort-zone-fx rpg-sort-zone-fx--${effet.element}`} aria-hidden="true"
    data-sort-zone-fx={effet.forme} data-sort-zone-camp={effet.camp}
    style={{ left: effet.x, top: effet.y, width: effet.width, height: effet.height }}>
    <i className="rpg-sort-zone-fx__sceau" />
    <i className="rpg-sort-zone-fx__vague" />
    <i className="rpg-sort-zone-fx__impact" />
    {Array.from({ length: 12 }, (_, i) => <i key={i} className="rpg-sort-zone-fx__particule"
      style={{ '--x': `${8 + (i * 37 % 84)}%`, '--y': `${12 + (i * 23 % 72)}%`, '--angle': `${i * 30}deg`, '--delai': `${i * 13}ms` }} />)}
  </span>;
}
