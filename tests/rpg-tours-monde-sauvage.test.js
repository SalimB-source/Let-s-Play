import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RPG_DUEL_CARDS,
  RPG_ELEMENTS,
  cardById,
  cardColors,
  cardCopyLimit,
  carteJouableSansTerrain,
  creatureById,
  duelCardById,
  heroById,
  magieById,
  rpgValiderDeck,
} from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { COLLECTION_DEPART, normaliserCollection } from '../src/games/rpgCollection.js';
import { ajouterExemplaireAuPortefeuille, portefeuilleVide } from '../src/games/rpgCredits.js';
import { prixCarteCatalogue } from '../src/games/rpgCatalogueAchat.js';
import { RPG_COULEURS, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { avatarDuel } from '../src/games/rpgDuelAvatars.js';
import { personnageEtage, personnageHistoire, portraitHistoire } from '../src/games/rpgStoryCast.js';
import { REPLIQUE_DEFAITE_GENERIQUE, repliqueDefaite } from '../src/games/rpgRepliquesDefaite.js';
import {
  RPG_COLOSSES_CARTES,
  RPG_MONDE_SAUVAGE_SET_IDS,
  RPG_NATURE_CARTES,
  RPG_PREDATEURS_CARTES,
  RPG_TOUR_SAUVAGE_CARTES,
  RPG_TOUR_SAUVAGE_CREATURES,
  RPG_TOUR_SAUVAGE_DECKS,
  RPG_TOUR_SAUVAGE_TOURS,
  RPG_TOUR_SAUVAGE_JETONS,
  RPG_TOUR_SAUVAGE_MAGIES,
} from '../src/games/rpgToursMondeSauvage.js';

const compteRareties = (cartes) => Object.fromEntries(
  ['commune', 'inhabituelle', 'rare', 'mythique'].map((rarete) => [
    rarete,
    cartes.filter((carte) => carte.rarity === rarete).length,
  ]),
);

test('les trois pools Monde sauvage portent bien 20 fiches IA-only et la répartition approuvée', () => {
  const pools = [RPG_NATURE_CARTES, RPG_PREDATEURS_CARTES, RPG_COLOSSES_CARTES];
  const ids = new Set();

  assert.deepEqual(pools.map((pool) => pool.length), [20, 20, 20]);
  assert.equal(RPG_TOUR_SAUVAGE_CARTES.length, 60);
  assert.equal(RPG_TOUR_SAUVAGE_JETONS.length, 0);
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.length + RPG_TOUR_SAUVAGE_MAGIES.length, 60);

  for (const [index, pool] of pools.entries()) {
    assert.deepEqual(compteRareties(pool), {
      commune: 8,
      inhabituelle: 6,
      rare: 4,
      mythique: 2,
    });

    for (const carte of pool) {
      assert.ok(carte.id && carte.name, 'chaque fiche possède un identifiant et un nom');
      assert.equal(ids.has(carte.id), false, `identifiant dupliqué : ${carte.id}`);
      ids.add(carte.id);
      assert.equal(carte.aiOnly, true, `${carte.id} est réservé à l’IA`);
      assert.equal(carte.set, Object.values(RPG_MONDE_SAUVAGE_SET_IDS)[index]);
      assert.equal(cardById(carte.id), carte, `${carte.id} est résolue par le lookup moteur`);
      assert.equal(RPG_DUEL_CARDS.some(({ id }) => id === carte.id), false, `${carte.id} reste hors catalogue`);
      assert.equal(carteJouableSansTerrain(carte), false, `${carte.id} est interdite aux decks joueurs`);
      assert.equal(carte.art, undefined, `${carte.id} n’impose aucun art non choisi`);

      if (carte.kind === 'magie') {
        assert.equal(magieById(carte.id), carte, `${carte.id} est connue comme magie`);
      } else {
        assert.equal(creatureById(carte.id), carte, `${carte.id} est connue comme créature`);
        assert.equal(duelCardById(carte.id), carte, `${carte.id} est jouable par le lookup duel`);
        if (carte.kind === 'hero') assert.equal(heroById(carte.id), carte);
      }
    }
  }

  assert.equal(ids.size, 60);
});

test('Nature est connue uniquement pour les fiches IA et ne rejoint pas les couleurs globales', () => {
  const nature = cardById('eclaireur-des-racines');
  assert.deepEqual(cardColors(nature), ['nature']);
  assert.deepEqual(cardColors({ element: 'nature' }), [], 'une carte ordinaire ne crée pas la couleur Nature');
  assert.equal(RPG_ELEMENTS.includes('nature'), false);
  assert.equal(RPG_COULEURS.includes('nature'), false);
  assert.equal(RPG_ELEMENTS.length, 5, 'la liste globale conserve ses cinq éléments');
});

test('les neuf decks d’adversaires font 20 cartes, restent dans leur pool et respectent les quotas', () => {
  const setParPrefixe = [
    ['sylve-', RPG_MONDE_SAUVAGE_SET_IDS.nature, RPG_NATURE_CARTES],
    ['canopee-', RPG_MONDE_SAUVAGE_SET_IDS.predatory, RPG_PREDATEURS_CARTES],
    ['sous-bois-', RPG_MONDE_SAUVAGE_SET_IDS.colosses, RPG_COLOSSES_CARTES],
  ];

  assert.equal(Object.keys(RPG_TOUR_SAUVAGE_DECKS).length, 9);
  for (const [deckId, deck] of Object.entries(RPG_TOUR_SAUVAGE_DECKS)) {
    const [, setId, pool] = setParPrefixe.find(([prefixe]) => deckId.startsWith(prefixe)) ?? [];
    assert.ok(setId, `${deckId} est rattaché à un pool connu`);
    assert.equal(deck.length, 20, `${deckId} contient 20 cartes`);
    assert.equal(rpgValiderDeck(deck).ok, false, `${deckId} n’est pas un deck joueur valide`);

    const idsPool = new Set(pool.map(({ id }) => id));
    const comptes = new Map();
    const couleurs = new Set();
    for (const id of deck) {
      const carte = cardById(id);
      assert.ok(idsPool.has(id), `${deckId} utilise seulement son set ${setId}`);
      assert.equal(carte.set, setId);
      comptes.set(id, (comptes.get(id) ?? 0) + 1);
      cardColors(carte).forEach((couleur) => couleurs.add(couleur));
    }
    assert.ok(couleurs.size >= 1 && couleurs.size <= 2, `${deckId} reste mono ou bicolore`);
    const expectedColors = deckId.startsWith('sylve-')
      ? ['nature']
      : deckId.startsWith('canopee-') ? ['braise', 'tenebres'] : ['eau', 'sable'];
    assert.deepEqual([...couleurs].sort(), expectedColors, `${deckId} garde l’identité de son tour`);
    for (const [id, nombre] of comptes) {
      assert.ok(nombre <= cardCopyLimit(cardById(id)), `${deckId} respecte la limite de ${id}`);
    }
  }
});

test('un deck Monde sauvage peut être chargé comme deck de sorcier IA dans un duel', () => {
  const themeJoueur = RPG_DECKS_THEMATIQUES.find(({ id }) => id === 'sable');
  const deckIA = RPG_TOUR_SAUVAGE_DECKS['sylve-eclaireuse'];
  const duel = rpgNouveauDuel({
    joueurDeck: themeJoueur.cardIds,
    sorcierDeck: deckIA,
    rng: () => 0.5,
  });

  assert.equal(duel.sorcier.main.length, 3);
  assert.equal(duel.sorcier.deck.length + duel.sorcier.main.length, 20);
  assert.ok([...duel.sorcier.main, ...duel.sorcier.deck]
    .every((id) => cardById(id)?.aiOnly === true));
});

test('les adversaires ont un cast et des répliques, mais attendent leurs références visuelles', () => {
  const idsAdversaires = RPG_TOUR_SAUVAGE_TOURS.flatMap(({ etages }) => etages.map(({ id }) => id));
  assert.equal(idsAdversaires.length, 9);
  for (const etageId of idsAdversaires) {
    const personnageId = personnageEtage(etageId);
    assert.ok(personnageId, `${etageId} a une identité narrative`);
    assert.equal(personnageHistoire(personnageId).portrait, null, `${personnageId} n’invente pas de portrait`);
    assert.equal(portraitHistoire(personnageId), null);
    assert.equal(avatarDuel(personnageId), null, `${personnageId} n’invente pas de visage de duel`);
    assert.notEqual(repliqueDefaite(personnageId), REPLIQUE_DEFAITE_GENERIQUE,
      `${personnageId} garde une réplique de défaite liée à son lieu`);
  }
});

test('les fiches IA-only ne peuvent être acquises dans la collection ou au Souk', () => {
  const id = 'eclaireur-des-racines';
  assert.equal(COLLECTION_DEPART.includes(id), false);
  assert.deepEqual(normaliserCollection([id]), []);
  assert.equal(prixCarteCatalogue(id), null);
  assert.equal(ajouterExemplaireAuPortefeuille(portefeuilleVide(), id).ajoute, false);
});
