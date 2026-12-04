import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MAGIE_CARDS, RPG_DUEL_CARDS, cardById, magieFamille, rpgValiderDeck } from '../src/games/rpgCards.js';
import { RPG_SORTS_TRANSFERES, sortTransfere } from '../src/games/rpgSortsTransferes.js';
import { rpgNouveauDuel, rpgLancerMagie, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaLancerMagie, rpgMobaPasserSort, rpgMobaJouerCreature, rpgMobaValiderDeck, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
import { mobaVoie } from '../src/games/rpgMoba.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { peutAjouterCarte, remplacerSortsDansDeck, reparerCasierHorsStock } from '../src/games/rpgDeckBuilder.js';
import { validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { normaliserCollection } from '../src/games/rpgCollection.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['eau', 'neige'], sorcierCouleurs: ['eau', 'neige'], pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 50, manaChoixEnAttente: false, main: [], deck: [] });
  return d;
}
function lancer(d, mode, side, id, lane = null, cible = null, ouvrirReponse = false) {
  return mode === 'conquete' ? rpgMobaLancerMagie(d, side, id, cible, lane, null, { ouvrirReponse })
    : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id, cibleId: cible })
      : rpgLancerMagie(d, side, id, cible);
}
function poser(d, mode, side, id, slot = 0) {
  const tour = d.tour; d.tour = side; d[side].main.push(id);
  const r = mode === 'conquete' ? rpgMobaJouerCreature(d, side, id, 'left', slot) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); d.tour = tour;
  return r.entite;
}

test('les 38 sorts réintroduits sont exclusivement des sorcelleries, dans tous les viviers', () => {
  assert.equal(RPG_MAGIE_CARDS.length, 38);
  for (const c of RPG_MAGIE_CARDS) {
    assert.equal(magieFamille(c), 'sorcellerie', c.id);
    assert.ok(!c.instant && c.effet.type !== 'contresort', c.id);
    assert.equal(sortTransfere(c.id), false);
    assert.ok(MOBA_CARTES_AUTORISEES.includes(c.id), c.id);
    assert.ok(carteAuVivier(c.id), c.id);
    assert.ok(peutAjouterCarte(c.id, [], [c.id]).ok, c.id);
    assert.ok(rpgMobaNotesCarte(c).includes('Sorcellerie : se joue uniquement pendant votre tour.'));
  }
  for (const id of RPG_SORTS_TRANSFERES) {
    assert.ok(cardById(id).instant, id);
    assert.ok(!RPG_DUEL_CARDS.some(c => c.id === id));
    assert.equal(peutAjouterCarte(id, []).ok, false);
  }
});

test('les capacités de créature ne sont pas remplacées par les sorcelleries réintroduites', () => {
  assert.equal(cardById('guetteur-du-beffroi').activation, undefined, 'le Guetteur ne possède plus d’effet activé');
  assert.deepEqual(cardById('scalde-des-runes').activation.effet, { type: 'soin-creatures', amount: 2, etJoueur: 2 });
  assert.deepEqual(cardById('drakkar-a-tete-de-dragon').activation.effet, { type: 'buff', atk: 2, def: 0, overkill: true, tours: 1 });
});

test('un deck possédé contenant des sorcelleries est valide et ne subit plus la migration des sorts retirés', () => {
  const base = RPG_DECKS_THEMATIQUES[0];
  const cardIds = ['rapport-du-greffier', ...base.cardIds.slice(1)];
  const collection = [...new Set(cardIds)];
  const exemplaires = Object.fromEntries(collection.map(id => [id, 2]));
  assert.ok(rpgValiderDeck(cardIds).ok);
  assert.ok(validerDeckManaEssai({ cardIds, elements: base.elements }).ok);
  assert.ok(rpgMobaValiderDeck({ cardIds, elements: base.elements }).ok);
  assert.deepEqual(normaliserCollection(collection), collection);
  assert.deepEqual(remplacerSortsDansDeck(cardIds, collection).cardIds, cardIds);
  const deck = { id: 'maison-sorcelleries', nom: 'Sorcelleries', cardIds, majLe: '2026-01-01T00:00:00.000Z' };
  const r = reparerCasierHorsStock({ decks: [deck], supprimes: [] }, collection, exemplaires);
  assert.equal(r.modifie, false);
  assert.deepEqual(r.casier.decks[0].cardIds, cardIds);
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : aucune des 38 sorcelleries ne part pendant le tour adverse, même en réponse`, () => {
    for (const carte of RPG_MAGIE_CARDS) for (const phase of ['principale', 'blocage', 'fin']) {
      const d = partie(mode, autre(side));
      d[side].main = [carte.id]; d.phase = phase;
      if (phase === 'blocage') d.combatDeclare = { cote: autre(side), attaquants: [], ciblesAttaque: {} };
      if (phase === 'fin') d.finDeTour = { cote: autre(side) };
      d.fenetreReponse = phase !== 'principale';
      d.magieGratuite = { cote: side };
      const avant = JSON.stringify(d);
      const r = lancer(d, mode, side, carte.id);
      assert.equal(r.ok, false, `${carte.id} / ${phase}`);
      assert.equal(JSON.stringify(d), avant, `${carte.id} : refus sans perte de carte, or, PV ni effet`);
    }
  });
  test(`${mode} ${side} : la pioche fonctionne pendant son tour puis le sort va au cimetière`, () => {
    const d = partie(mode, side);
    d[side].main = ['rapport-du-greffier']; d[side].deck = ['chien-du-guet', 'loup-des-neiges'];
    const r = lancer(d, mode, side, 'rapport-du-greffier');
    assert.ok(r.ok, JSON.stringify(r));
    assert.deepEqual([...d[side].main].sort(), ['chien-du-guet', 'loup-des-neiges']);
    assert.equal(d[side].deck.length, 0);
    assert.equal(d[side].cimetiere.filter(id => id === 'rapport-du-greffier').length, 1);
    assert.deepEqual(d[autre(side)].main, []);
  });
  test(`${mode} ${side} : le soin restaure le contrôleur ou la voie choisie`, () => {
    const d = partie(mode, side); d[side].pv = 15; d[side].main = ['eau-de-la-source'];
    if (d.moba) { mobaVoie(d.moba, 'left').hp[side] = 10; mobaVoie(d.moba, 'right').hp[side] = 8; }
    const r = lancer(d, mode, side, 'eau-de-la-source', d.moba ? 'left' : null);
    assert.ok(r.ok, JSON.stringify(r));
    if (d.moba) {
      assert.equal(d[side].pv, 15);
      assert.equal(mobaVoie(d.moba, 'left').hp[side], 14);
      assert.equal(mobaVoie(d.moba, 'right').hp[side], 8);
    } else assert.equal(d[side].pv, 19);
    assert.equal(d[autre(side)].pv, 25);
    assert.ok(d[side].cimetiere.includes('eau-de-la-source'));
  });
  test(`${mode} ${side} : le renfort de combat ne change ni les alliés adverses ni les autres voies`, () => {
    const d = partie(mode, side);
    const allie = poser(d, mode, side, 'chien-du-guet');
    const ennemi = poser(d, mode, autre(side), 'chien-du-guet');
    d[side].main = ['mur-de-boucliers'];
    assert.ok(lancer(d, mode, side, 'mur-de-boucliers', d.moba ? 'left' : null).ok);
    assert.equal(allie.atk, 4);
    assert.equal(allie.overkill, true);
    assert.equal(ennemi.atk, 2);
  });
  test(`${mode} ${side} : les dégâts de sorcellerie touchent les ennemis sans blesser les alliés`, () => {
    const d = partie(mode, side);
    const allie = poser(d, mode, side, 'chien-du-guet');
    const ennemi = poser(d, mode, autre(side), 'chien-du-guet');
    d[side].main = ['brume-du-fjord'];
    assert.ok(lancer(d, mode, side, 'brume-du-fjord', d.moba ? 'left' : null).ok);
    assert.equal(ennemi.pv, 1);
    assert.equal(allie.pv, 2);
  });
}

for (const side of ['joueur', 'sorcier']) test(`Conquête ${side} : une sorcellerie annoncée se résout après passage et sérialisation`, () => {
  let d = partie('conquete', side);
  d[side].main = ['rapport-du-greffier']; d[side].deck = ['chien-du-guet', 'loup-des-neiges'];
  const r = lancer(d, 'conquete', side, 'rapport-du-greffier', null, null, true);
  assert.ok(r.ok && r.sortEnAttente, JSON.stringify(r));
  assert.equal(d[side].main.length, 0);
  assert.equal(d[side].deck.length, 2);
  d = JSON.parse(JSON.stringify(d));
  assert.ok(rpgMobaPasserSort(d, autre(side)).ok);
  assert.equal(d[side].main.length, 2);
  assert.equal(d[side].cimetiere.filter(id => id === 'rapport-du-greffier').length, 1);
  assert.equal(d.mobaSortEnAttente, null);
});
