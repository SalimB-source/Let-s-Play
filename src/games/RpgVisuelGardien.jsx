import { gardienDeLEnquete } from './rpgEnqueteTours.js';
import { illustrationChargementEtage } from './rpgChargementEtage.js';
import { RPG_STORY_DECORS, poseHistoire } from './rpgStoryCast.js';
import './rpg-visuel-gardien.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** La créature d'un étage, plein écran. Sur PC et téléphone couché, son
 * illustration 16:9. Sur téléphone debout, sa figure devant le décor de la
 * tour ou, à défaut, sa carte. Une image masquée n'est jamais téléchargée. */
export default function RpgVisuelGardien({ tour, etage, situation = null }) {
  const gardien = gardienDeLEnquete(etage.id);
  // Une image absente laisse la place à celle de la tour.
  const remplacer = (event) => {
    const secours = `${BASE_URL}sablier-tours/${tour.miniature}`;
    if (event.currentTarget.getAttribute('src') !== secours) event.currentTarget.src = secours;
  };
  return (
    <div className="rpg-visuel" data-visuel-etage={etage.id} aria-hidden="true">
      <img className="rpg-visuel__paysage" src={illustrationChargementEtage(etage)} alt="" loading="lazy" draggable="false" onError={remplacer} />
      {gardien?.personnage ? (
        <>
          <img className="rpg-visuel__decor" src={`${BASE_URL}${RPG_STORY_DECORS[gardien.decor].fichier}`} alt="" loading="lazy" draggable="false" />
          <img className="rpg-visuel__figure" src={poseHistoire(gardien.personnage, situation, BASE_URL)} alt="" loading="lazy" draggable="false" />
        </>
      ) : (
        <img className="rpg-visuel__carte" src={`${BASE_URL}${gardien.peinture}`} alt="" loading="lazy" draggable="false" onError={remplacer} />
      )}
    </div>
  );
}
