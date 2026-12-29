import { gardienDeLEnquete } from './rpgEnqueteTours.js';
import { illustrationEcranChargementEtage } from './rpgChargementEtage.js';
import { personnageEtage, portraitHistoire, RPG_STORY_DECORS, poseHistoire } from './rpgStoryCast.js';
import './rpg-visuel-gardien.css';

const BASE_URL = import.meta.env?.BASE_URL ?? '/';

/** La créature d'un étage, plein écran. Les fonds de dialogue reprennent la
 * composition 16:9 du chargement ; sur téléphone debout, les portraits
 * canoniques et les décors/sprites gardent leur mise en scène habituelle. */
export default function RpgVisuelGardien({ tour, etage, situation = null }) {
  const gardien = gardienDeLEnquete(etage.id);
  const miniature = tour?.miniature?.startsWith('sablier-conquete/tours/')
    ? `${BASE_URL}${tour.miniature}?v=monde-sauvage-miniatures-2`
    : `${BASE_URL}sablier-tours/${tour?.miniature ?? 'tour-des-listes.jpg'}`;
  const personnageSauvage = personnageEtage(etage.id);
  const portraitSauvage = tour?.miniature?.startsWith('sablier-conquete/tours/') && personnageSauvage
    ? portraitHistoire(personnageSauvage, BASE_URL) : null;
  // Une image absente revient à la miniature de sa tour, sans changer d'univers.
  const remplacer = (event) => {
    const image = event.currentTarget;
    if (image.dataset.repli) { image.hidden = true; return; }
    image.dataset.repli = 'oui';
    image.src = miniature;
  };
  if (!gardien) {
    const imagePaysage = portraitSauvage ? illustrationEcranChargementEtage(etage) : miniature;
    const imageCarte = portraitSauvage ?? miniature;
    return (
      <div className="rpg-visuel" data-visuel-etage={etage.id} aria-hidden="true">
        <img className="rpg-visuel__paysage" src={imagePaysage} alt="" loading="lazy" draggable="false" onError={remplacer} />
        <img className="rpg-visuel__carte" src={imageCarte} alt="" loading="lazy" draggable="false" onError={remplacer} />
      </div>
    );
  }
  return (
    <div className="rpg-visuel" data-visuel-etage={etage.id} aria-hidden="true">
      <img className="rpg-visuel__paysage" src={illustrationEcranChargementEtage(etage)} alt="" loading="lazy" draggable="false" onError={remplacer} />
      {gardien.personnage ? (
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
