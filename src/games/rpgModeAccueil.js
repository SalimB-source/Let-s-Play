import { tourEstTerminee } from './rpgStory.js';
import { RPG_CONQUETE_TOURS } from './rpgStoryTours.js';
import { resumeRecitConquete } from './rpgConqueteRecit.js';

/** L'accueil ne propose qu'un seul parcours solo : la chronique intégrée à la Conquête. */
export function rpgIndicationsModes(progression) {
  const toursTerminees = RPG_CONQUETE_TOURS.filter((tour) => tourEstTerminee(tour.id, progression)).length;
  const chronique = resumeRecitConquete(progression);
  return {
    conquete: `${toursTerminees} / ${RPG_CONQUETE_TOURS.length} tours · ${chronique.lues} / ${chronique.total} fragments`,
  };
}
