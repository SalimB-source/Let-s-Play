/** Zones des sorts transférés sur les cinq cases alignées de Conquête.
 * Chaque camp n'y a qu'une rangée : « une rangée » et « les deux rangées »
 * couvrent donc le camp entier. Le carré classique (quatre cases d'un camp)
 * devient quatre cases voisines, sans changer de camp ni englober une
 * cinquième cible. */
export function zonesSortMoba(forme, cote, campImpose = null) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const camps = [adv, cote].filter(camp => !campImpose || camp === campImpose);
  if (forme === 'rangee' || forme === 'deux-rangees') return camps.map(camp => ({ forme: 'rangee-moba', camp }));
  return forme === 'carre' ? camps.flatMap(camp => [0, 1].map(colonne => ({ forme: 'carre-moba', camp, colonne }))) : [];
}

export function entiteDansZoneMoba(zone, camp, entite) {
  if (!zone || !Number.isInteger(entite?.emplacement) || camp !== zone.camp) return false;
  const index = entite.emplacement;
  if (zone.forme === 'rangee-moba') return index >= 0 && index < 5;
  return zone.forme === 'carre-moba' && index >= zone.colonne && index < zone.colonne + 4;
}

export function libelleZoneMoba(zone) {
  if (zone.forme === 'rangee-moba') return `Toute la rangée ${zone.camp === 'joueur' ? 'alliée' : 'adverse'}`;
  return `Cases ${zone.colonne + 1} à ${zone.colonne + 4} ${zone.camp === 'joueur' ? 'alliées' : 'adverses'}`;
}
