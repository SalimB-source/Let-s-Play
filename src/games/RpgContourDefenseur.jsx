import { cardFrameColor } from './rpgCards.js';
import './rpg-contour-defenseur.css';

/** Contour continu et immobile commun aux créatures. Le nom historique reste
 * stable ; seule la couleur de carte change, jamais les capacités de l’entité. */
export default function RpgContourDefenseur({ carte } = {}) {
  return <span className="rpg-contour-defenseur" aria-hidden="true" data-contour-defenseur="true" data-contour-creature="true">
    <svg className="rpg-contour-defenseur__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect className="rpg-contour-defenseur__courant" x="1" y="1" width="98" height="98" rx="3"
        vectorEffect="non-scaling-stroke" style={carte ? { stroke: cardFrameColor(carte) } : undefined} />
    </svg>
  </span>;
}
