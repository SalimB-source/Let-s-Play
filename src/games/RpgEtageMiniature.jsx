import { cardArt } from './rpgCardArt.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';

/** Miniature décorative : le bouton voisin nomme déjà le gardien.
 * Le numéro ou la coche reste superposé, y compris sur un étage verrouillé.
 */
export default function RpgEtageMiniature({ etage, tour, children }) {
  const source = cardArt(illustrationEtageTour(etage));
  return <span className="rpg-story-floor__miniature" aria-hidden="true" data-etage-miniature={etage.id}>
    <img key={source} src={source} alt="" width="96" height="120" loading="lazy" decoding="async" draggable="false"
      onError={event => {
        const image = event.currentTarget;
        if (image.dataset.repli || !tour?.miniature) { image.hidden = true; return; }
        image.dataset.repli = 'oui';
        image.src = `${import.meta.env.BASE_URL}sablier-tours/${tour.miniature}`;
      }} />
    {children}
  </span>;
}
