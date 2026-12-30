import { cardById } from './rpgCards.js';
import { plafondSoinCreature } from './rpgArmure.js';

/** Conserve l'identité de la carte consultée, mais relit ses statistiques sur
 * le champ : une mise à jour PvP ou un effet peut survenir pendant l'aperçu. */
export function actualiserStatsApercu(visuel, duel) {
  if (!visuel?.id || !duel) return visuel;
  const entite = ['joueur', 'sorcier'].flatMap((cote) => duel[cote]?.creatures ?? [])
    .find((item) => item.id === visuel.id && item.carteId === visuel.carteId);
  if (!entite) return visuel;
  const carte = cardById(entite.carteId);
  return { ...visuel, name: entite.name ?? visuel.name, atk: entite.atk, pv: entite.pv,
    niveauEvolution: entite.niveauEvolution, coutBonusArme: entite.coutBonusArme, furieDeclenchee: entite.furieDeclenchee,
    infiltration: entite.infiltration, fauchage: entite.fauchage, envol: entite.envol,
    contreAttaque: entite.contreAttaque, overkill: entite.overkill,
    volDeVie: entite.volDeVie, coupCritique: entite.coupCritique,
    defensePreparee: entite.defensePreparee, esquiveChanceSite: entite.esquiveChanceSite, arme: entite.arme, armes: entite.armes,
    defenseur: entite.defenseur, defenseurAccorde: entite.defenseurAccorde, prioriteAttaqueRapide: entite.prioriteAttaqueRapide,
    poison: entite.poison, degradation: entite.degradation, brulure: entite.brulure, gelToursRestants: entite.gelToursRestants, etourdissementToursRestants: entite.etourdissementToursRestants,
    empecheAttaqueToursRestants: entite.empecheAttaqueToursRestants,
    empecheBlocageToursRestants: entite.empecheBlocageToursRestants,
    blessee: carte?.kind !== 'site' && entite.pv < plafondSoinCreature(entite, entite.pvMax ?? carte?.def ?? entite.pv) };
}
