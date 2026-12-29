import { cardArt } from './rpgCardArt.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';
import { personnageEtage, portraitHistoire } from './rpgStoryCast.js';

/** Miniature décorative : le bouton voisin nomme déjà le gardien. */
export default function RpgEtageMiniature({ etage, tour, children }) {
  // Sans portrait validé, l’expédition reprend sa couverture de tour dédiée.
  const tourSauvage = tour?.miniature?.startsWith('sablier-conquete/tours/');
  const personnageSauvage = tourSauvage ? personnageEtage(etage?.id) : null;
  const portraitSauvage = personnageSauvage
    ? portraitHistoire(personnageSauvage, import.meta.env.BASE_URL) : null;
  const couvertureTour = etage?.avatar == null && tourSauvage
    ? `${import.meta.env.BASE_URL}${tour.miniature}?v=monde-sauvage-miniatures-2`
    : null;
  const source = portraitSauvage ?? couvertureTour ?? cardArt(illustrationEtageTour(etage));
  return <span className="rpg-etage__image" aria-hidden="true" data-etage-miniature={etage.id}>
    <img key={source} src={source} alt="" width="96" height="120" loading="lazy" decoding="async" draggable="false"
      onError={event => {
        const image = event.currentTarget;
        if (image.dataset.repli) { image.hidden = true; return; }
        if (portraitSauvage && couvertureTour) {
          image.dataset.repli = 'oui';
          image.src = couvertureTour;
          return;
        }
        if (tour?.miniature && !tourSauvage) {
          image.dataset.repli = 'oui';
          image.src = `${import.meta.env.BASE_URL}sablier-tours/${tour.miniature}`;
          return;
        }
        image.hidden = true;
      }} />
    {children}
  </span>;
}
