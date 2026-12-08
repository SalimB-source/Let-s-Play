/** Raccourci mobile : consulter une tour ne l’ouvre ni ne la débloque. */
export default function RpgConqueteAccesRapide({ bilan, selection, onSelect, onVoir }) {
  const tours = bilan?.tours ?? [];
  if (!tours.length) return null;
  return <div className="rpg-conquete-acces" role="group" aria-label="Accès rapide aux tours">
    <label htmlFor="rpg-conquete-tour-rapide">Choisir une tour</label>
    <div className="rpg-conquete-acces__controles">
      <select id="rpg-conquete-tour-rapide" value={selection ?? tours[0].tour.id}
        onChange={event => onSelect(event.target.value)}>
        {tours.map(({ tour, ouverte, terminee }, index) => <option key={tour.id} value={tour.id}>
          {index + 1}. {tour.nom} — {terminee ? 'Conquise' : ouverte ? 'Disponible' : 'Verrouillée'}
        </option>)}
      </select>
      <button type="button" onClick={onVoir} aria-label="Voir la tour sélectionnée">Voir <span aria-hidden="true">↓</span></button>
    </div>
  </div>;
}
