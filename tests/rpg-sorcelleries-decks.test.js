import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
import { cardById, cardColors, cardCopyLimit, rpgValiderDeck, RPG_DECKS_PRECONSTRUITS, RPG_DECKS_ARCHETYPES } from '../src/games/rpgCards.js';
import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { rpgMobaCreerPartie, rpgMobaValiderDeck, MOBA_DECKS } from '../src/games/rpgMobaLocal.js';
import { RPG_MANA_ESSAI_DECKS, validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { RPG_STORY_DECKS } from '../src/games/rpgStoryTours.js';
import { planRenfortAscension } from '../src/games/rpgRenforts.js';
import { combinaisonsAscension } from '../src/games/rpgAscension.js';
import { normaliserDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';

const listes = [...RPG_DECKS_THEMATIQUES, ...RPG_DECKS_DEBUTANTS];
const sortsDe = d => d.cardIds.map(cardById).filter(c => c.kind === 'magie');
const tri = ids => [...ids].sort();
const compte = (ids, id) => ids.filter(c => c === id).length;

for (const deck of listes) {
  const nombreSorts = RPG_DECKS_DEBUTANTS.includes(deck) ? 4 : 2;
  test(`${deck.id} : 20 cartes dont ${nombreSorts} sorcelleries adaptées aux couleurs, sans magies rapides`, () => {
    assert.equal(deck.cardIds.length, 20);
    assert.ok(Object.isFrozen(deck.cardIds));
    assert.equal(sortsDe(deck).length, nombreSorts);
    assert.ok(sortsDe(deck).every(c => !c.instant && c.effet.type !== 'contresort'));
    assert.ok(deck.cardIds.filter(id => ['creature', 'hero'].includes(cardById(id).kind)).length >= 12, 'la liste conserve une armée suffisante');
    for (const id of deck.cardIds) {
      const c = cardById(id);
      assert.ok(cardColors(c).every(couleur => deck.elements.includes(couleur)), id);
      assert.ok(compte(deck.cardIds, id) <= cardCopyLimit(c), id);
    }
    assert.ok(rpgValiderDeck(deck.cardIds).ok);
    assert.deepEqual(validerDeckManaEssai(deck), { ok: true });
    assert.deepEqual(rpgMobaValiderDeck(deck), { ok: true });
  });
  for (const moba of [false, true]) test(`${deck.id} : les sorcelleries sont réellement mélangées pour les deux camps (${moba ? 'Conquête' : 'Duel'})`, () => {
    const source = [...deck.cardIds];
    const partie = moba ? rpgMobaCreerPartie(deck, deck, { rng: () => .5 }).duel
      : rpgNouveauDuel({ joueurDeck: deck.cardIds, sorcierDeck: deck.cardIds, rng: () => .5 });
    assert.ok(partie);
    for (const side of ['joueur', 'sorcier']) {
      const toutes = [...partie[side].main, ...partie[side].deck];
      assert.deepEqual(tri(toutes), tri(source));
      for (const sort of sortsDe(deck)) assert.equal(compte(toutes, sort.id), compte(source, sort.id));
    }
    assert.deepEqual(deck.cardIds, source, 'aucune mutation de la recette au démarrage');
  });
}

for (const deck of RPG_DECKS_DEBUTANTS) test(`${deck.id} : quatre sorts complémentaires pour apprendre leurs effets`, () => {
  const sorts = sortsDe(deck);
  const repartition = [...new Set(sorts.map(c => c.id))].map(id => compte(deck.cardIds, id)).sort();
  assert.deepEqual(repartition, [1, 1, 1, 1]);
});

test('les sites et les matériaux nommés des Ascensions sont conservés', () => {
  for (const deck of RPG_DECKS_THEMATIQUES) assert.equal(deck.cardIds.filter(id => cardById(id).kind === 'site' && !cardById(id).structure).length, 2, deck.id);
  const materiaux = {
    'ascension-eclipse': ['scorpion-du-seuil', 'ureus-du-seuil', 'momie-de-lin'],
    'ascension-verre': ['djinn-de-la-premiere-etincelle', 'djinn-de-la-flamme-mourante', 'dune-marchante'],
    'ascension-dragon': ['ronin-du-soleil-rouge', 'onna-musha-des-cendres'],
    'ascension-rempart': ['berserk-des-trois-hivers', 'jarl-au-marteau-de-guerre', 'guerrier-au-bouclier-rond', 'gardien-viking-du-fjord'],
  };
  for (const [id, cartes] of Object.entries(materiaux)) {
    const deck = RPG_DECKS_THEMATIQUES.find(d => d.id === id);
    for (const carte of cartes) assert.equal(compte(deck.cardIds, carte), 2, `${id} / ${carte}`);
    const creatures = deck.cardIds.map((carteId, i) => ({ id: `${i}`, carteId, pv: cardById(carteId).def })).filter(c => c.pv > 0);
    assert.ok(combinaisonsAscension({ creatures }, deck.boxArt).length >= 4, id);
  }
});

test('les sorts spécialisés ont les cartes nécessaires à leurs effets dans les listes retenues', () => {
  for (const d of listes) {
    if (d.cardIds.includes('confluence-des-etincelles')) assert.equal(planRenfortAscension({ main: d.cardIds }, cardById('confluence-des-etincelles').effet).length, 2, d.id);
    if (d.cardIds.includes('eveil-des-dunes')) assert.equal(planRenfortAscension({ deck: d.cardIds }, cardById('eveil-des-dunes').effet)[0]?.id, 'dune-marchante', d.id);
    if (d.cardIds.includes('memoire-de-l-armurerie')) assert.ok(d.cardIds.includes('sabre-maudit'), d.id);
    if (d.cardIds.includes('le-grand-debarquement')) assert.ok(d.cardIds.some(id => cardById(id).abordage), d.id);
  }
});

test('départ, essais, archétypes et campagne utilisent les nouvelles listes sans changer leurs identifiants', () => {
  assert.equal(RPG_DECKS_THEMATIQUES.length, 12);
  assert.equal(RPG_DECKS_DEBUTANTS.length, 5);
  assert.equal(RPG_DECKS_PRECONSTRUITS, RPG_DECKS_DEBUTANTS);
  assert.equal(MOBA_DECKS, RPG_DECKS_DEBUTANTS);
  const signatures = new Set(RPG_DECKS_THEMATIQUES.map(d => d.cardIds.join('|')));
  for (const deck of [...RPG_DECKS_ARCHETYPES, ...RPG_MANA_ESSAI_DECKS]) assert.ok(signatures.has(deck.cardIds.join('|')), deck.id);
  // Les tours renforcent désormais leur noyau thématique indépendamment des départs.
  for (const [id, ids] of Object.entries(RPG_STORY_DECKS)) assert.ok(rpgValiderDeck(ids).ok, id);
});

test('un deck personnel sauvegardé reste inchangé et aucune nouvelle version de reset n’est introduite', () => {
  assert.equal(RPG_DECKS_VERSION, 1);
  const personnel = { id: 'maison-personnel', nom: 'Personnel', decksVersion: RPG_DECKS_VERSION, cardIds: [...RPG_DECKS_THEMATIQUES[0].cardIds].reverse(), majLe: '2026-01-01T00:00:00.000Z' };
  const avant = JSON.stringify(personnel);
  assert.deepEqual(normaliserDeckMaison(personnel).cardIds, personnel.cardIds);
  assert.equal(JSON.stringify(personnel), avant);
});
