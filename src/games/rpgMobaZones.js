/** Zones des sorts transférés sur les cinq cases alignées de Conquête.
 * Une colonne traverse les deux camps ; une rangée couvre un camp entier.
 * Le carré classique (quatre cases d'un camp) devient quatre cases voisines,
 * sans changer de camp ni englober une cinquième cible. */
export function zonesSortMoba(forme, cote) {
  const camps = [cote === 'joueur' ? 'sorcier' : 'joueur', cote];
  if (forme === 'colonne') return Array.from({ length: 5 }, (_, colonne) => ({ forme: 'colonne-moba', colonne }));
  if (forme === 'rangee') return camps.map(camp => ({ forme: 'rangee-moba', camp }));
  const taille = forme === 'rangee3' ? 3 : forme === 'carre' ? 4 : 0;
  return taille ? camps.flatMap(camp => Array.from({ length: 6 - taille }, (_, colonne) => ({ forme: `${forme}-moba`, camp, colonne }))) : [];
}

export function entiteDansZoneMoba(zone, camp, entite, cote) {
  if (!zone || !Number.isInteger(entite?.emplacement)) return false;
  const index = entite.emplacement;
  if (zone.forme === 'colonne-moba') return index === zone.colonne;
  // Les anciennes salves ne sérialisaient pas le camp : elles visent l'adversaire.
  const cibleCamp = zone.camp ?? (cote === 'joueur' ? 'sorcier' : 'joueur');
  if (camp !== cibleCamp) return false;
  if (zone.forme === 'rangee-moba') return index >= 0 && index < 5;
  const taille = zone.forme === 'rangee3-moba' ? 3 : zone.forme === 'carre-moba' ? 4 : 0;
  return taille > 0 && index >= zone.colonne && index < zone.colonne + taille;
}

export function libelleZoneMoba(zone) {
  if (zone.forme === 'colonne-moba') return `Colonne ${zone.colonne + 1}, alliés compris`;
  const camp = zone.camp === 'joueur' ? 'alliées' : 'adverses';
  if (zone.forme === 'rangee-moba') return `Toute la rangée ${camp === 'alliées' ? 'alliée' : 'adverse'}`;
  const taille = zone.forme === 'carre-moba' ? 4 : 3;
  return `Cases ${zone.colonne + 1} à ${zone.colonne + taille} ${camp}`;
}
