import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STORY_TOURS, RPG_STORY_DECKS, RPG_STORY_DECK_THEMES, deckHistoire, tousLesEtages } from '../src/games/rpgStoryTours.js';
import { RPG_SOUVERAINS_DECKS } from '../src/games/rpgTourSouverains.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_RENFORTS_TOURS, renforcerDeckHistoire, niveauRenfortEtage } from '../src/games/rpgStoryDeckRenforts.js';
import { RPG_DUEL_CARDS, RPG_DECKS_ARCHETYPES, cardById, cardColors, cardCopyLimit, rpgValiderDeck, convertirDeckSansTerrain } from '../src/games/rpgCards.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { rpgMobaCreerPartie, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';

const themes = new Map(RPG_DECKS_THEMATIQUES.map(t => [t.id, t]));
const score = ids => ids.reduce((s, id) => s + puissanceCarte(cardById(id)), 0);
const compte = ids => ids.reduce((m, id) => m.set(id, (m.get(id) ?? 0) + 1), new Map());
const signatures = ids => [...ids].sort();
const estCorps = c => ['creature', 'hero'].includes(c.kind);
const publics = new Set(RPG_DUEL_CARDS.map(c => c.id));

function verifierListe(ids, themeId, label) {
  const theme = themes.get(themeId);
  assert.equal(ids.length, 30, label);
  assert.equal(rpgValiderDeck(ids).ok, true, label);
  const moba = rpgMobaValiderDeck({ cardIds: ids, elements: theme.elements });
  assert.equal(moba.ok, true, `${label} : ${moba.raison}`);
  assert.deepEqual([...new Set(ids.flatMap(id => cardColors(id)))].sort(), [...theme.elements].sort(), label);
  assert.equal(ids.filter(id => cardById(id).kind === 'site' && !cardById(id).structure).length, 2, label);
  assert.equal(ids.filter(id => cardById(id).structure).length, 0, `${label} : la Structure se choisit à part`);
  assert.ok(ids.filter(id => estCorps(cardById(id))).length >= 10, `${label} : assez de créatures`);
  assert.ok(ids.filter(id => estCorps(cardById(id)) && cardById(id).cost <= 3).length >= 5, `${label} : cinq petits corps au moins`);
  assert.ok(ids.filter(id => cardById(id).cost >= 5).length <= 8, `${label} : les finisseurs ne saturent pas le paquet`);
  for (const [id, n] of compte(ids)) {
    assert.ok(publics.has(id), `${label} : pas de carte secrète/réservée dans les renforts`);
    assert.ok(n <= cardCopyLimit(cardById(id)), `${label} : limite de ${id}`);
    assert.ok(!['terrain', 'ascension'].includes(cardById(id).kind));
  }
  assert.deepEqual(convertirDeckSansTerrain(ids), ids, `${label} : les moteurs ne retirent pas les renforts`);
}

test('chaque palier de renfort est légal et augmente le score du paquet sans le rendre injouable', () => {
  for (const [themeId, renforts] of Object.entries(RPG_RENFORTS_TOURS)) {
    let precedent = themes.get(themeId).cardIds;
    for (let palier = 1; palier <= renforts.length; palier++) {
      const ids = renforcerDeckHistoire(themeId, palier);
      verifierListe(ids, themeId, `${themeId}/${palier}`);
      assert.ok(score(ids) > score(precedent), `${themeId}/${palier} : gain de l’indicateur de puissance existant`);
      assert.notDeepEqual(ids, precedent);
      precedent = ids;
    }
  }
});

test('les 55 étages reçoivent leurs renforts ou leur liste de souverain ; les decks hors étages restent inchangés', () => {
  const etages = tousLesEtages();
  assert.equal(etages.length, 55);
  const joues = new Set(etages.map(({ etage }) => etage.deck));
  for (const { tour, etage, index } of etages) {
    const themeId = RPG_STORY_DECK_THEMES[etage.deck];
    const ids = deckHistoire(etage.deck);
    const base = themes.get(themeId).cardIds;
    verifierListe(ids, themeId, etage.id);
    assert.deepEqual(ids, RPG_SOUVERAINS_DECKS[etage.deck] ?? renforcerDeckHistoire(themeId, niveauRenfortEtage(etage, index, tour.id)));
    assert.ok(score(ids) > score(base), etage.id);
    assert.notDeepEqual(ids, base, etage.id);
    assert.ok(Object.isFrozen(ids), 'impossible de modifier une liste partagée pendant une partie');
  }
  for (const [id, ids] of Object.entries(RPG_STORY_DECKS)) {
    if (!joues.has(id)) assert.equal(ids, themes.get(RPG_STORY_DECK_THEMES[id]).cardIds, id);
  }
  for (const deck of RPG_DECKS_ARCHETYPES) {
    assert.equal(deckHistoire(deck.id), deck.cardIds, `${deck.id} : préconstruit public inchangé`);
  }
  assert.equal(deckHistoire('inconnu'), null);
});

test('chaque tour gagne des renforts en montant et les six étages de l’Oubliée ont des listes différentes', () => {
  for (const tour of RPG_STORY_TOURS) {
    const niveaux = tour.etages.map((e, i) => niveauRenfortEtage(e, i, tour.id));
    for (let i = 1; i < niveaux.length; i++) assert.ok(niveaux[i] > niveaux[i - 1], tour.id);
    assert.equal(new Set(tour.etages.map(e => signatures(deckHistoire(e.deck)).join('|'))).size, tour.etages.length, tour.id);
  }
  assert.equal(niveauRenfortEtage(RPG_STORY_TOURS[0].etages[0], 0, 'tour-des-listes'), 1, 'initiation : un seul renfort, pas une avalanche de mythiques');
});

test('les moteurs classique et MOBA reçoivent les trente cartes renforcées sans perte ni mutation', () => {
  for (const tour of RPG_STORY_TOURS) {
    const e = tour.etages.at(-1);
    const ids = deckHistoire(e.deck);
    const avant = [...ids];
    const classique = rpgNouveauDuel({ joueurDeck: ids, sorcierDeck: ids, rng: () => .5 });
    const paquetMoba = { id: e.deck, cardIds: ids, elements: themes.get(RPG_STORY_DECK_THEMES[e.deck]).elements };
    const moba = rpgMobaCreerPartie(paquetMoba, paquetMoba, { rng: () => .5 });
    assert.equal(moba.ok, true, `${tour.id} : ${moba.raison}`);
    for (const duel of [classique, moba.duel]) for (const cote of ['joueur', 'sorcier']) {
      assert.deepEqual(signatures([...duel[cote].main, ...duel[cote].deck]), signatures(ids), `${tour.id}/${cote}`);
    }
    assert.deepEqual(ids, avant);
  }
});

test('les noyaux de synergie, les deux sites et les matériaux d’Ascension restent présents', () => {
  const noyaux = {
    sahir: ['djinn-de-la-premiere-etincelle', 'djinn-de-la-flamme-mourante', 'dune-marchante', 'confluence-des-etincelles'],
    lionne: ['ronin-du-soleil-rouge', 'onna-musha-des-cendres', 'samourai-du-torii', 'kenshi-de-la-forge'],
    vikings: ['eirik-du-premier-serment', 'guerrier-au-bouclier-rond', 'gardien-viking-du-fjord', 'berserk-des-trois-hivers', 'jarl-au-marteau-de-guerre', 'valkyrie-au-corbeau'],
    corsaires: ['rais-de-la-galiote', 'cotre-de-course', 'negociant-des-ranscons', 'la-vengeance-de-la-reine-anne', 'la-barbe-rousse'],
    papyrus: ['momie-de-lin', 'veuve-des-urnes', 'maitre-des-hieroglyphes'],
    vampires: ['general-du-croissant-noir', 'archonte-du-sablier-noir', 'gardienne-du-croissant'],
  };
  for (const [themeId, renforts] of Object.entries(RPG_RENFORTS_TOURS)) {
    const base = themes.get(themeId).cardIds;
    const ids = renforcerDeckHistoire(themeId, renforts.length);
    for (const id of noyaux[themeId] ?? []) assert.equal(compte(ids).get(id), compte(base).get(id), `${themeId} : ${id}`);
    assert.deepEqual(ids.filter(id => cardById(id).kind === 'site'), base.filter(id => cardById(id).kind === 'site'));
  }
});

test('construire plusieurs listes ne mute ni les préconstruits ni les autres paliers', () => {
  const avant = JSON.stringify(RPG_DECKS_THEMATIQUES);
  const a = renforcerDeckHistoire('sahir', 2);
  const copie = [...a];
  const b = renforcerDeckHistoire('sahir', 9);
  assert.notEqual(a, b);
  assert.deepEqual(a, copie);
  assert.equal(JSON.stringify(RPG_DECKS_THEMATIQUES), avant);
  assert.deepEqual(renforcerDeckHistoire('sahir', -4), themes.get('sahir').cardIds);
  assert.throws(() => renforcerDeckHistoire('inconnu', 2), /inconnu/i);
});
