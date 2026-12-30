/** Les marques suivent les états du moteur, pas le journal des dégâts : elles
 * disparaissent avec l'affliction et peuvent coexister sur une même carte. */
export function rpgAfflictionsVisuelles(entite) {
  if (!entite) return [];
  return [
    entite.poison?.toursRestants > 0 && 'poison',
    entite.degradation?.toursRestants > 0 && 'degradation',
    entite.brulure && 'brulure',
    entite.etourdissementToursRestants > 0 && 'etourdissement',
    entite.silence && 'silence',
    entite.empecheAttaqueToursRestants > 0 && 'entrave-attaque',
    entite.empecheBlocageToursRestants > 0 && 'entrave-blocage',
  ].filter(Boolean);
}
