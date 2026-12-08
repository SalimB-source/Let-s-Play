import { useState } from 'react';
import { tourCorrespondFiltre } from './rpgConqueteAccueil.js';

const FILTRES = [
  ['toutes', 'Toutes'],
  ['disponibles', 'Disponibles'],
  ['terminees', 'Conquises'],
];

/** Navigation de présentation : consulter une tour ne la débloque jamais. */
export default function RpgConqueteNavigation({ bilan, selection, onSelect, onOpen }) {
  const [filtre, setFiltre] = useState('toutes');
  const tours = bilan?.tours ?? [];
  const prochaine =
    tours.find((t) => t.tour.id === selection && t.ouverte && !t.terminee) ??
    tours.find((t) => t.ouverte && !t.terminee);
  const visibles = tours.filter((t) => tourCorrespondFiltre(t, filtre));
  return (
    <aside className="rpg-conquete-navigation" aria-label="Parcours de Conquête">
      <section className="rpg-conquete-reprise" aria-labelledby="rpg-conquete-reprise-titre">
        <span className="rpg-dashboard-kicker">VOTRE ASCENSION</span>
        <h3 id="rpg-conquete-reprise-titre">{prochaine ? prochaine.tour.nom : 'Toutes les tours conquises'}</h3>
        <p>
          {prochaine
            ? `${prochaine.resume.vaincus} / ${prochaine.resume.total} étages déblayés. Le prochain défi vous attend.`
            : 'Revisitez les tours pour affronter à nouveau leurs gardiens.'}
        </p>
        {prochaine && (
          <button type="button" className="rpg-conquete-reprise__action" onClick={() => onOpen(prochaine.tour.id)}>
            {prochaine.resume.vaincus > 0 ? 'Continuer l’ascension' : 'Commencer l’ascension'}{' '}
            <span aria-hidden="true">→</span>
          </button>
        )}
      </section>
      <div className="rpg-conquete-navigation__heading">
        <h3>Les tours de Bab El</h3>
        <span>{tours.length} tours</span>
      </div>
      <div className="rpg-conquete-filtres" role="group" aria-label="Filtrer les tours">
        {FILTRES.map(([id, label]) => (
          <button type="button" key={id} aria-pressed={filtre === id} onClick={() => setFiltre(id)}>
            {label}
          </button>
        ))}
      </div>
      <ul className="rpg-conquete-navigation__liste">
        {visibles.map(({ tour, ouverte, terminee, resume }) => {
          const numero = tours.findIndex((t) => t.tour.id === tour.id) + 1;
          return (
            <li key={tour.id}>
              <button
                type="button"
                aria-current={tour.id === selection ? 'true' : undefined}
                onClick={() => onSelect(tour.id)}
                data-conquete-selection={tour.id}
              >
                <span className="rpg-conquete-navigation__numero" aria-hidden="true">
                  {String(numero).padStart(2, '0')}
                </span>
                <span>
                  <strong>{tour.nom}</strong>
                  <small>
                    {terminee ? 'Conquise' : ouverte ? 'Disponible' : 'Verrouillée'} · {resume.vaincus}/{resume.total}{' '}
                    étages
                  </small>
                </span>
                <span aria-hidden="true">→</span>
              </button>
            </li>
          );
        })}
      </ul>
      {visibles.length === 0 && (
        <p className="rpg-conquete-navigation__vide" role="status">
          Aucune tour dans cette catégorie pour le moment.
        </p>
      )}
    </aside>
  );
}
