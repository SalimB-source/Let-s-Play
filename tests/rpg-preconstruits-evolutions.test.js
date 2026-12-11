import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_PRECONSTRUITS, cardById, cardColors, carteEstArme, rpgValiderDeck } from '../src/games/rpgCards.js';
import { MOBA_DECKS, rpgMobaCreerPartie, rpgMobaJouerCreature, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { normaliserDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';

const ajouts = [
  ['braise', 'le-ninja-de-la-vengeance'],
  ['sable', 'aksil-le-rempart-des-ergs'],
  ['neige', 'haldor-elu-des-tempetes'],
];
const deckDe = element => RPG_DECKS_PRECONSTRUITS.find(d => d.element === element);
const trier = ids => [...ids].sort();

for (const [element, id] of ajouts) {
  test(`${id} : un exemplaire dans le préconstruit ${element}, liste gratuite et légale`, () => {
    const d = deckDe(element), cartes = d.cardIds.map(cardById);
    assert.equal(MOBA_DECKS, RPG_DECKS_PRECONSTRUITS);
    assert.equal(d.cardIds.filter(c => c === id).length, 1);
    assert.equal(d.cardIds.length, 20);
    assert.ok(Object.isFrozen(d.cardIds));
    assert.ok(cartes.every(c => cardColors(c).every(couleur => d.elements.includes(couleur))));
    assert.ok(rpgValiderDeck(d.cardIds).ok);
    assert.deepEqual(rpgMobaValiderDeck(d), { ok: true });
    assert.deepEqual(validerDeckManaEssai(d), { ok: true });
    const armes = cartes.filter(carteEstArme);
    assert.equal(armes.length, 2); assert.equal(new Set(armes.map(c => c.id)).size, 2);
    assert.equal(cartes.filter(c => c.structure).length, 2);
    assert.equal(cartes.filter(c => c.kind === 'magie').length, 4);
  });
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

test('Premier hiver accueille les deux couleurs de Haldor sans ajouter une troisième couleur', () => {
  const d = deckDe('neige');
  assert.deepEqual(d.elements, ['neige', 'tenebres']);
  assert.ok(d.cardIds.includes('tribut-des-cryptes'));
  assert.ok(d.cardIds.includes('neige-noire'));
  assert.ok(d.cardIds.every(id => !cardColors(cardById(id)).includes('sable')));
  assert.deepEqual(RPG_DECKS_PRECONSTRUITS.map(d => d.id), [
    'preconstruit-depart-braise', 'preconstruit-depart-eau', 'preconstruit-depart-sable',
    'preconstruit-depart-neige', 'preconstruit-depart-tenebres',
  ]);
});

test('une copie personnelle de l’ancien Premier hiver reste Neige/Sable, sans ajout ni reset', () => {
  const anciensIds = deckDe('neige').cardIds.map(id => ({
    'haldor-elu-des-tempetes': 'tislit-des-aures', 'chacal-du-seuil': 'tislit-des-aures',
    'garde-du-voile': 'gardienne-des-portes-de-sable', 'tribut-des-cryptes': 'echoppe-des-dinars',
    'neige-noire': 'tempete-de-sable',
  })[id] ?? id);
  const personnel = { id: 'maison-hiver-personnel', nom: 'Mon hiver', cardIds: anciensIds, decksVersion: 1 };
  const avant = JSON.stringify(personnel), normalise = normaliserDeckMaison(personnel);
  assert.deepEqual(normalise.cardIds, anciensIds);
  assert.deepEqual(trier(normalise.elements), ['neige', 'sable']);
  assert.equal(normalise.cardIds.includes('haldor-elu-des-tempetes'), false);
  assert.equal(JSON.stringify(personnel), avant);
  assert.equal(normalise.decksVersion, 1); assert.equal(RPG_DECKS_VERSION, 1);
});
