import './rpg-contour-defenseur.css';

/** Un contour marron continu et immobile souligne le cadre sans capter les clics. */
export default function RpgContourDefenseur() {
  return <span className="rpg-contour-defenseur" aria-hidden="true" data-contour-defenseur="true">
    <svg className="rpg-contour-defenseur__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect className="rpg-contour-defenseur__courant" x="1" y="1" width="98" height="98" rx="3"
        vectorEffect="non-scaling-stroke" />
    </svg>
  </span>;
}
