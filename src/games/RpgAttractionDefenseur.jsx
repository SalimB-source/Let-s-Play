import './rpg-attraction-defenseur.css';

/** Signal sans interaction : les déplacements et les règles ne changent pas. */
export function RpgAttractionDefenseur({ attraction }) {
  if (!attraction) return null;
  return <span className="rpg-attraction-defenseur" data-attraction-defenseur={attraction.defenseurId} style={{ '--rpg-attraction-angle': `${attraction.angle}deg` }} aria-hidden="true">
    <span className="rpg-attraction-defenseur__flux"><i /><i /><i /></span>
  </span>;
}

export function descriptionAttractionDefenseur(attraction) {
  return attraction ? `Attirée vers ${attraction.nom} : ce Défenseur est prioritaire si cette créature attaque.` : undefined;
}
