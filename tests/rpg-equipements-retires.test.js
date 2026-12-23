import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_EQUIPEMENTS_RETIRES } from '../src/games/rpgEquipementsRetires.js';
import { RPG_ARME_CARDS, RPG_DUEL_CARDS, RPG_DECKS_PRECONSTRUITS, cardById, armeById, carteJouableSansTerrain, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_RECETTES_DECKS, RPG_RECETTES_HISTOIRE } from '../src/games/rpgDeckRecipes.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { COLLECTION_DEPART, cartesReveleesParEtage, collectionJoueur, figerAcquisitions, normaliserCollection } from '../src/games/rpgCollection.js';
import { normaliserDeckMaison, reparerCasierHorsStock, rpgValiderDeckMaison, peutAjouterCarte } from '../src/games/rpgDeckBuilder.js';
import { validerDeckManaEssai, RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { MOBA_ARMES, MOBA_CARTES_AUTORISEES, rpgMobaValiderDeck, rpgMobaJouerCreature, rpgMobaJouerArme } from '../src/games/rpgMobaLocal.js';
import { rpgJouerCreature, rpgJouerArme, rpgMulligan, rpgDemarrerManaEssai, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { RAYONS, carteAuVivier, vivierRayon } from '../src/games/rpgBoosters.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { composerDeck } from '../src/games/rpgDeckComposer.js';
import { CATALOGUE_DU_COMPOSEUR } from '../src/games/rpgCards.js';
import { prixCarteDirecte } from '../src/games/rpgSoukDirect.js';
import { prixCarteCatalogue } from '../src/games/rpgCatalogueAchat.js';
import { ALTERNATIVES_DE_BOUTIQUE, alternativeDeCarte } from '../src/games/rpgCardArtAlternatives.js';
import { acheterIllustration, portefeuilleVide } from '../src/games/rpgCredits.js';
import { rpgMobaNouveauDuel, rpgNouveauDuel } from './helpers/rpg-duel-or.js';

const ids = RPG_EQUIPEMENTS_RETIRES;

test('retrait du catalogue, des boosters, de la boutique et de Conquête ; archives lisibles', () => {
  for (const id of ids) {
    assert.equal(cardById(id)?.id, id); assert.equal(armeById(id)?.id, id);
    assert.equal(carteJouableSansTerrain(cardById(id)), false);
    assert.ok(!RPG_ARME_CARDS.some(c => c.id === id) && !RPG_DUEL_CARDS.some(c => c.id === id));
    assert.ok(!MOBA_ARMES.includes(id) && !MOBA_CARTES_AUTORISEES.includes(id));
    assert.equal(carteAuVivier(id), false);
    for (const rayon of RAYONS) assert.ok(!vivierRayon(rayon.id).some(c => (c.id ?? c) === id));
    assert.equal(prixCarteCatalogue(id), null); assert.equal(prixCarteDirecte(id), null);
    assert.ok(alternativeDeCarte(id)); assert.ok(!ALTERNATIVES_DE_BOUTIQUE.some(a => a.carteId === id));
    assert.equal(acheterIllustration({ ...portefeuilleVide(), credits: 1000 }, { carteId: id, prix: 100 }).raison, 'equipement-retire');
    assert.equal(peutAjouterCarte(id, []).ok, false);
  }
  for (const id of ['sandales-de-tislit', 'cuirasse-de-sel', 'armure-de-cendres']) assert.ok(RPG_ARME_CARDS.some(c => c.id === id));
});

test('tous les decks prédéfinis et recettes ne contiennent plus les équipements retirés', () => {
  for (const deck of [...RPG_DECKS_THEMATIQUES, ...RPG_DECKS_PRECONSTRUITS]) {
    assert.ok(!deck.cardIds.some(id => ids.includes(id)), deck.id);
    assert.ok(rpgValiderDeck(deck.cardIds).ok, deck.id);
  }
  for (const nom of ['veilleurs-du-desert', 'sentiers-de-cendre']) {
    const recette = RPG_RECETTES_DECKS[nom];
    assert.equal(new Set(recette.signature.map(([id]) => id)).size, recette.signature.length);
    const deck = composerDeck(recette, CATALOGUE_DU_COMPOSEUR);
    assert.ok(rpgValiderDeck(deck).ok, nom);
    assert.ok(!deck.some(id => ids.includes(id)), nom);
  }
  for (const recette of [...Object.values(RPG_RECETTES_DECKS), ...Object.values(RPG_RECETTES_HISTOIRE)]) {
    assert.ok(!(recette.signature ?? []).some(([id]) => ids.includes(id)));
  }
});

test('les collections et anciens decks sont préservés sans remplacement automatique', () => {
  assert.deepEqual(normaliserCollection(ids), ids);
  assert.ok(COLLECTION_DEPART.includes('licou-du-chien-de-sable') && COLLECTION_DEPART.includes('harnais-du-mehari'));
  assert.ok(collectionJoueur({ acquis: { gel: true, cartes: ['masque-du-guetteur'] }, coffret: null }).includes('masque-du-guetteur'));
  assert.ok(!cartesReveleesParEtage('listes-3').includes('masque-du-guetteur'));
  assert.ok(figerAcquisitions({ acquis: { gel: false, cartes: [] }, progression: { etagesVaincus: ['listes-3'] } }).cartes.includes('masque-du-guetteur'));
  for (const id of ids) {
    const cartes = [...RPG_DECKS_THEMATIQUES[0].cardIds]; cartes[0] = id;
    const deck = { id: 'maison-test', nom: 'Ancien deck', cardIds: cartes, creeLe: '2026-01-01T00:00:00.000Z', majLe: '2026-01-01T00:00:00.000Z' };
    assert.deepEqual(normaliserDeckMaison(deck).cardIds, cartes);
    const resultat = reparerCasierHorsStock({ decks: [deck], supprimes: [] }, RPG_DUEL_CARDS.map(c => c.id));
    assert.equal(resultat.modifie, false); assert.deepEqual(resultat.casier.decks[0].cardIds, cartes);
    assert.match(rpgValiderDeck(cartes).raison, /retiré du jeu/);
    assert.equal(rpgValiderDeckMaison(cartes).ok, false);
    assert.match(validerDeckManaEssai({ cardIds: cartes, elements: RPG_DECKS_THEMATIQUES[0].elements }).raison, /retiré du jeu/);
    assert.equal(rpgMobaValiderDeck({ cardIds: cartes, elements: RPG_DECKS_THEMATIQUES[0].elements }).ok, false);
  }
});

test('Duel et Conquête refusent de jouer les anciens équipements sans mutation', () => {
  for (const moba of [false, true]) {
    const deck = Array(30).fill('chien-du-guet');
    const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI });
    rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.numeroTour = 10;
    d.joueur.main = ['chien-du-guet']; const pose = moba ? rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0) : rpgJouerCreature(d, 'joueur', 'chien-du-guet');
    assert.ok(pose.ok);
    for (const id of ids) {
      d.joueur.main = [id]; const before = JSON.stringify(d);
      const result = moba ? rpgMobaJouerArme(d, 'joueur', id, pose.entite.id) : rpgJouerArme(d, 'joueur', id, pose.entite.id);
      assert.equal(result.ok, false); assert.equal(JSON.stringify(d), before);
      if (!moba) {
        assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: id, cibleId: pose.entite.id }).raison, 'equipement-retire');
        assert.equal(JSON.stringify(d), before);
      }
    }
  }
});

test('un équipement retiré au cimetière ne peut pas être récupéré par la Chercheuse', () => {
  const deck = Array(30).fill('chien-du-guet'); const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.numeroTour = 10;
  d.joueur.main = ['chercheuse-des-armes-ensevelies']; d.joueur.deck = [];
  const source = rpgJouerCreature(d, 'joueur', 'chercheuse-des-armes-ensevelies').entite; assert.ok(source);
  d.premierTour = false; source.interditePremierTour = false; d.joueur.cimetiere = ['masque-du-guetteur', 'jitte-d-amayas'];
  const before = JSON.stringify(d);
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, source.id, { armeCarteId: 'masque-du-guetteur' }).raison, 'arme-cimetiere');
  assert.equal(JSON.stringify(d), before);
});
