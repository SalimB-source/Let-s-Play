import { enqueteDeTour, indicesDeTour, optionDuChoixTour, tourAttendChoix } from './rpgEnqueteTours.js';
import { etageHistoireParId } from './rpgStoryTours.js';
import './rpg-enquete-tours.css';

/** L'énigme d'une tour. Sur la fiche d'un étage : son indice seul. Dans la
 * chronique (`detail`) : tout le dossier. */
export default function RpgEnigmeTour({ tourId, progression, etageId = null, detail = false, onChoisir }) {
  const enquete = enqueteDeTour(tourId);
  if (!enquete) return null;
  const indices = indicesDeTour(tourId, progression?.etagesVaincus);
  const trouves = indices.filter((indice) => indice.trouve).length;
  const choix = optionDuChoixTour(tourId, progression?.recitConquete?.choixTours?.[tourId]);
  const visibles = detail ? indices : indices.filter((indice) => indice.etageId === etageId && indice.trouve);
  return (
    <section className="rpg-enigme" data-enigme={tourId} data-indices={trouves} aria-label="Énigme de la tour">
      <strong>L’énigme · {trouves} / {indices.length} indices</strong>
      <p>{enquete.question}</p>
      {visibles.length > 0 && <ol>
        {visibles.map((indice) => <li key={indice.etageId} className={indice.trouve ? undefined : 'is-cache'}>
          {indice.trouve ? indice.indice : `Indice caché : battez ${etageHistoireParId(indice.etageId).etage.nom}.`}
        </li>)}
      </ol>}
      {detail && choix && <p>Votre choix : {choix.titre}.</p>}
      {tourAttendChoix(tourId, progression) && <button type="button" data-enigme-choisir onClick={onChoisir}>{enquete.choix.question}</button>}
    </section>
  );
}
