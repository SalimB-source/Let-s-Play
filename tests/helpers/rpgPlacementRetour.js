import assert from 'node:assert/strict';
import { rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../../src/games/rpgDuel.js';
import { rpgMobaResoudreRecherche } from '../../src/games/rpgMobaLocal.js';

/** Les tests d'effets d'arrivée choisissent d'abord une case légale.
 * Les tests de placement dédiés vérifient la décision explicite, les refus et
 * les choix non automatiques ; ici on préserve le scénario d'arrivée testé. */
export function placerRetoursEnAttente(duel) {
  for (let i = 0; i < 12; i++) {
    const attente = duel.renfortChoixEnAttente ?? duel.mobaRechercheEnAttente;
    if (!attente?.placementRetour) return;
    const choix = rpgCartesRenfortChoisi(duel, attente.cote)[0];
    const r = duel.moba ? rpgMobaResoudreRecherche(duel, attente.cote, choix?.id ?? null, choix?.index)
      : rpgResoudreRenfortChoisi(duel, attente.cote, choix?.index ?? null);
    assert.ok(r.ok, JSON.stringify(r));
  }
  assert.fail('Trop de placements successifs');
}
