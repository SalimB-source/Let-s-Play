import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_PRECONSTRUITS, cardById } from '../src/games/rpgCards.js';
import { rpgMobaCreerPartie, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';

const ajouts = [
  ['braise', 'le-ninja-de-la-vengeance'],
  ['sable', 'aksil-le-rempart-des-ergs'],
  ['neige', 'haldor-elu-des-tempetes'],
];
const deckDe = element => RPG_DECKS_PRECONSTRUITS.find(d => d.element === element);
const trier = ids => [...ids].sort();

for (const [element, id] of ajouts) {
  for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
    test(`${id} : mélangé puis réellement invoqué par ${side} (${moba ? 'Conquête' : 'Duel'})`, () => {
      const d = deckDe(element), original = [...d.cardIds];
      const options = { modeMana: 'essai', pvp: true, rng: () => .99 };
      const partie = moba ? rpgMobaCreerPartie(d, d, options).duel : rpgNouveauDuel({
        ...options, joueurDeck: d.cardIds, sorcierDeck: d.cardIds,
        joueurCouleurs: d.elements, sorcierCouleurs: d.elements,
      });
      assert.ok(partie);
      for (const camp of ['joueur', 'sorcier']) {
        assert.deepEqual(trier([...partie[camp].main, ...partie[camp].deck]), trier(original));
      }
      Object.assign(partie, { tour: side, phase: 'principale', premierTour: false, numeroTour: 10,
        manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      // Amener l'exemplaire distribué en main, sans créer de carte supplémentaire.
      const camp = partie[side];
      if (!camp.main.includes(id)) camp.main.push(...camp.deck.splice(camp.deck.indexOf(id), 1));
      Object.assign(camp, { or: 20, manaChoixEnAttente: false, invocationNormaleJouee: false });
      const r = moba ? rpgMobaJouerCreature(partie, side, id, 'left', 0)
        : rpgJouerCreature(partie, side, id, null, { emplacement: 0 });
      assert.ok(r.ok, JSON.stringify(r));
      assert.equal(r.entite.carteId, id); assert.equal(r.entite.niveauEvolution, 1);
      assert.equal(camp.or, 20 - cardById(id).cost);
      assert.deepEqual(d.cardIds, original, 'la recette partagée n’est pas mutée');
    });
  }
}
