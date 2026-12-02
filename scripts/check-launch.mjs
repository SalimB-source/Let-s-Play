import { tousLesEtages, RPG_STORY_DECKS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { convertirDeckSansTerrain } from '../src/games/rpgCards.js';
import { resoudrePlateauxDuDuel } from '../src/games/rpgPlateaux.js';

const etages = tousLesEtages();
let erreurs = 0;
for (const { tour, etage } of etages) {
  try {
    const etageCourant = etage;
    const sorcierDeck = deckHistoire(etageCourant.deck);
    if (!sorcierDeck) throw new Error('deckHistoire(' + etageCourant.deck + ') -> null');
    const resolution = resoudrePlateauxDuDuel({
      deckJoueur: null,
      deckAdverse: { id: etageCourant.deck, cardIds: sorcierDeck },
      rng: Math.random,
      variantesFantaisistes: false,
      plateauChoisi: null,
    });
    const duel = rpgNouveauDuel({
      joueurDeck: convertirDeckSansTerrain(RPG_STORY_DECKS['le-sablier'] ?? []),
      sorcierDeck: convertirDeckSansTerrain(sorcierDeck),
      sorcierPuissance: etageCourant.puissance,
      sorcierIA: etageCourant.ia,
      sorcierAtouts: etageCourant.atouts ?? null,
      modeMana: 'essai',
      lignes: true,
      rng: Math.random,
    });
    if (!duel) throw new Error('rpgNouveauDuel -> null');
  } catch (err) {
    erreurs++;
    console.log('ERREUR étage', etage.id, '(tour', tour.id, ') :', err?.message || err);
  }
}
console.log(erreurs === 0 ? 'OK : tous les étages se lancent sans erreur' : erreurs + ' étage(s) en erreur');
