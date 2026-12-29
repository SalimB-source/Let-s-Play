import { cardArt } from './rpgCardArt.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';

/** Miniature décorative : le bouton voisin nomme déjà le gardien. */
export default function RpgEtageMiniature({ etage, tour, children }) {
  // Sans portrait validé, l’expédition reprend sa couverture de tour dédiée.
  const couvertureTour = etage?.avatar == null && tour?.miniature?.startsWith('sablier-conquete/tours/')
    ? `${import.meta.env.BASE_URL}${tour.miniature}?v=monde-sauvage-tours-1`
    : null;
  const source = couvertureTour ?? cardArt(illustrationEtageTour(etage));
  return <span className="rpg-etage__image" aria-hidden="true" data-etage-miniature={etage.id}>
    <img key={source} src={source} alt="" width="96" height="120" loading="lazy" decoding="async" draggable="false"
      onError={event => {
        const image = event.currentTarget;
        if (image.dataset.repli || couvertureTour || !tour?.miniature) { image.hidden = true; return; }
        image.dataset.repli = 'oui';
        image.src = `${import.meta.env.BASE_URL}sablier-tours/${tour.miniature}`;
      }} />
    {children}
  </span>;
}
