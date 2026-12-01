import './rpg-contour-defenseur.css';

/** Un seul trait décoratif glisse sur le haut de la carte sans capter les clics. */
export default function RpgContourDefenseur() {
  return <span className="rpg-contour-defenseur" aria-hidden="true" data-contour-defenseur="true">
    <span className="rpg-contour-defenseur__courant" />
  </span>;
}
