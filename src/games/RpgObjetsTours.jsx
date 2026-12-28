import { effetObjet, imageObjetTour, objetDeTour } from './rpgObjetsTours.js';
import { tourHistoireParId } from './rpgStoryTours.js';
import './rpg-objets-tours.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** L'objet peint ; pas encore gagné, il n'en reste que la silhouette. */
export function ImageObjet({ objet, gagne = objet.gagne }) {
  return <img className={`rpg-objet__image${gagne ? '' : ' is-manquant'}`} src={imageObjetTour(objet, BASE_URL)}
    width="256" height="256" alt="" aria-hidden="true" draggable="false" decoding="async" />;
}

/** La page de l'Atlas : douze emplacements, vides ou remplis. */
export default function RpgObjetsTours({ objets }) {
  const gagnes = objets.filter((objet) => objet.gagne).length;
  return (
    <section className="rpg-objets" aria-label="Les objets des tours" data-objets-gagnes={gagnes}>
      <h3>Les objets des tours <span>{gagnes} / {objets.length}</span></h3>
      <ol>
        {objets.map((objet) => (
          <li key={objet.id} className={objet.gagne ? undefined : 'is-manquant'} data-objet={objet.id}>
            <ImageObjet objet={objet} />
            <div>
              <strong>{objet.nom}</strong>
              <small>{objet.gagne ? objet.texte : `À gagner dans ${tourHistoireParId(objet.tourId).nom}`}</small>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Sur la fiche de victoire : le maître de la tour remet son objet. */
export function ObjetGagne({ tourId, etagesVaincus }) {
  const objet = objetDeTour(tourId);
  if (!objet) return null;
  return (
    <section className="rpg-objet-gagne" role="status" data-objet-gagne={objet.id}>
      <ImageObjet objet={objet} gagne />
      <div>
        <small>Objet gagné</small>
        <strong>{objet.nom}</strong>
        <p>{objet.texte}</p>
        <p><b>{effetObjet(tourId, etagesVaincus)}</b></p>
      </div>
    </section>
  );
}
