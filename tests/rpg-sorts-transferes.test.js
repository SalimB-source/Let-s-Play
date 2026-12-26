import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, cardById, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_SORTS_TRANSFERES } from '../src/games/rpgSortsTransferes.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { MOBA_CARTES_AUTORISEES, MOBA_DECK_ESSAI, rpgMobaValiderDeck, rpgMobaNouveauDuel, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';
import { rpgNouveauDuel, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { remplacerSortsDansDeck, rpgValiderDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_CARD_LESSONS } from '../src/games/rpgCardLessons.js';

const ids = new Set(RPG_SORTS_TRANSFERES);

test('les douze préconstruits restent jouables en classique, essai et Conquête', () => {
  assert.ok(validerDeckManaEssai({ cardIds: MOBA_DECK_ESSAI, elements: ['braise', 'sable'] }).ok);
  for (const deck of RPG_DECKS_THEMATIQUES) {
    assert.equal(deck.cardIds.length, 20, deck.id);
    assert.ok(deck.cardIds.every(id => !ids.has(id)), deck.id);
    assert.ok(rpgValiderDeck(deck.cardIds).ok, deck.id);
    assert.ok(validerDeckManaEssai(deck).ok, deck.id);
    assert.ok(rpgMobaValiderDeck(deck).ok, deck.id);
  }
});

test('les cartes retirées ne peuvent pas être lancées, même présentes en main', () => {
  const classique = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
  const moba = rpgMobaNouveauDuel({ joueurDeck: Array(20).fill('chien-du-guet'), sorcierDeck: Array(20).fill('chien-du-guet'), rng: () => .5 });
  for (const id of ids) {
    classique.joueur.main = [id]; moba.joueur.main = [id];
    const avant = JSON.stringify(classique);
    assert.equal(rpgLancerMagie(classique, 'joueur', id).raison, 'sort-transfere', id);
    assert.equal(JSON.stringify(classique), avant, id);
    const avantMoba = JSON.stringify(moba);
    assert.equal(rpgMobaLancerMagie(moba, 'joueur', id).raison, 'sort-transfere', id);
    assert.equal(JSON.stringify(moba), avantMoba, id);
  }
});

test('PvP : les intentions de jouer un sort transféré sont rejetées sans mutation', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
  duel.mulliganFait = { joueur: true, sorcier: true };
  for (const id of ids) {
    duel.joueur.main = [id]; const avant = JSON.stringify(duel);
    const res = rpgPvpAppliquer(duel, 'joueur', { type: 'jouer-carte', carteId: id });
    assert.equal(res.raison, 'sort-transfere', id); assert.equal(JSON.stringify(duel), avant, id);
  }
});

test('la migration couvre tous les sorts, respecte les couleurs et les copies possédées', () => {
  const collection = RPG_DUEL_CARDS.map(c => c.id);
  for (const id of ids) {
    const ancienne = cardById(id);
    const r = remplacerSortsDansDeck([id, id], collection);
    assert.equal(r.retires, 2, id); assert.equal(r.ajoutes, 2, id);
    assert.ok(r.cardIds.every(c => !ids.has(c) && collection.includes(c)), id);
    assert.ok(r.cardIds.every(c => MOBA_CARTES_AUTORISEES.includes(c)), `${id} : les cartes communes sont compatibles Conquête`);
    assert.ok(r.cardIds.every(c => cardColors(c).every(couleur => cardColors(ancienne).includes(couleur))), id);
    assert.ok(rpgValiderDeckMaison(r.cardIds, collection).raisons.every(raison => !raison.includes('non possédés')), id);
  }
});
