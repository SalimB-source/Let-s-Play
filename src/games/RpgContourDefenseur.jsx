import './rpg-contour-defenseur.css';

/** Deux traits suivent le bord de la carte, sans intercepter ses interactions. */
export default function RpgContourDefenseur() {
  return <svg className="rpg-contour-defenseur" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true" focusable="false" data-contour-defenseur="true">
    <rect className="rpg-contour-defenseur__base" x="1.8" y="1.8" width="96.4" height="121.4" rx="4" vectorEffect="non-scaling-stroke" />
    <rect className="rpg-contour-defenseur__courant" x="1.8" y="1.8" width="96.4" height="121.4" rx="4" vectorEffect="non-scaling-stroke" />
  </svg>;
}
