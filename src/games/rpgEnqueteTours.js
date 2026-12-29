import { RPG_ENQUETES_TEXTES } from './rpgEnquetesTextes.js';

/**
 * Les enquêtes des tours : une énigme posée à l'entrée, un indice arraché à
 * chaque gardien battu, et un choix au sommet dont l'histoire se souvient.
 *
 * Du récit seulement : rien ici ne change un duel, un deck, un gain ou un
 * verrou. Une tour absente de ce registre garde sa chronique habituelle.
 */
const geler = (valeur) => {
  if (valeur && typeof valeur === 'object') { Object.values(valeur).forEach(geler); Object.freeze(valeur); }
  return valeur;
};

export const RPG_ENQUETES_TOURS = geler(RPG_ENQUETES_TEXTES);

export function enqueteDeTour(tourId) {
  return Object.hasOwn(RPG_ENQUETES_TOURS, tourId) ? RPG_ENQUETES_TOURS[tourId] : null;
}

const GARDIENS = new Map(Object.values(RPG_ENQUETES_TOURS)
  .flatMap((enquete) => Object.entries(enquete.gardiens).map(([etageId, gardien]) => [etageId, { ...gardien, decor: enquete.decor }])));

export function gardienDeLEnquete(etageId) {
  return GARDIENS.get(etageId) ?? null;
}

/** Les indices de la tour, dans l'ordre ; `trouve` suit les étages vaincus. */
export function indicesDeTour(tourId, etagesVaincus = []) {
  const enquete = enqueteDeTour(tourId);
  if (!enquete) return [];
  return Object.entries(enquete.gardiens).map(([etageId, { indice }]) => ({ etageId, indice, trouve: etagesVaincus.includes(etageId) }));
}

/** Tous les gardiens sont battus et la question du sommet est sans réponse. */
export function tourAttendChoix(tourId, progression) {
  if (!enqueteDeTour(tourId)?.choix) return false;
  const indices = indicesDeTour(tourId, progression?.etagesVaincus);
  return indices.every((indice) => indice.trouve) && !progression?.recitConquete?.choixTours?.[tourId];
}

export function optionDuChoixTour(tourId, optionId) {
  return enqueteDeTour(tourId)?.choix?.options.find((option) => option.id === optionId) ?? null;
}

/** Les répliques que les choix passés ajoutent à cette scène. */
export function echosDeScene(sceneId, choixTours = {}) {
  return Object.entries(RPG_ENQUETES_TOURS)
    .map(([tourId, enquete]) => enquete.echos?.[sceneId]?.[choixTours?.[tourId]])
    .filter(Boolean);
}

/** L'épilogue de Conquête, prolongé par les choix faits dans les tours. */
export function epilogueAvecChoix(epilogue, choixTours = {}) {
  return [epilogue, ...Object.entries(RPG_ENQUETES_TOURS)
    .map(([tourId, enquete]) => enquete.epilogueFinal?.[choixTours?.[tourId]])
    .filter(Boolean)].join('\n\n');
}
