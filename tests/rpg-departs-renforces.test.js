import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
import { cardById } from '../src/games/rpgCards.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { deckSeJoue, normaliserDeckChoisi } from '../src/games/rpgDeckChoice.js';
import { normaliserDeckMaison } from '../src/games/rpgDeckBuilder.js';
import { RPG_DECKS_VERSION } from '../src/games/rpgDecksVersion.js';

// Les quatre copies retirées et les quatre renforts de chaque ancien départ.
// Permet de comparer la courbe et le score sans conserver deux catalogues.
const changements = {
  braise: {
    retirees: ['ghul-des-cendres', 'chasseuse-de-braise', 'sentinelle-du-brasier', 'fennec-des-decombres'],
    ajoutees: ['oni-de-la-fournaise', 'tarek', 'feux-de-kitsune', 'vent-rouge'],
  },
  eau: {
    retirees: ['ombre-des-hauts-fonds', 'pilote-de-la-carreira', 'veilleuse-des-citernes', 'loup-des-neiges'],
    ajoutees: ['geant-des-banquises', 'jarl-au-marteau-de-guerre', 'verglas', 'appel-des-marees'],
  },
  sable: {
    retirees: ['gerboise-des-ruines', 'fennec-des-decombres', 'faiseur-de-passage', 'gardien-de-la-porte-ardente'],
    ajoutees: ['tarek', 'salem', 'vent-rouge', 'feux-de-kitsune'],
  },
  neige: {
    retirees: ['viking-des-neiges', 'loup-des-neiges', 'chien-du-guet', 'guetteur-du-beffroi'],
    ajoutees: ['geant-des-banquises', 'jarl-au-marteau-de-guerre', 'verglas', 'tempete-de-sable'],
  },
  tenebres: {
    retirees: ['scarabee-du-natron', 'ouvrier-du-natron', 'momie-de-lin', 'ibis-des-comptes'],
    ajoutees: ['passeur-au-masque-de-chacal', 'la-devoreuse', 'retour-des-ensevelis', 'nom-efface'],
  },
};
const corps = c => ['creature', 'hero'].includes(c.kind);
const score = ids => ids.map(id => puissanceCarte(cardById(id))).reduce((a, b) => a + b, 0);

for (const [couleur, { retirees, ajoutees }] of Object.entries(changements)) {
  const id = `preconstruit-depart-${couleur}`;
  const deck = RPG_DECKS_DEBUTANTS.find(d => d.id === id);
  test(`${id} : deux menaces, deux sorts supplémentaires et un début de partie toujours jouable`, () => {
    assert.ok(deck);
    assert.equal(deck.element, couleur);
    const cartes = deck.cardIds.map(cardById);
    assert.equal(cartes.filter(corps).length >= 18, true);
    assert.ok(cartes.filter(c => corps(c) && c.cost <= 3).length >= 16);
    assert.ok(cartes.filter(c => c.cost >= 5).length <= 4, 'pas de main saturée de finisseurs');
    assert.equal(cartes.filter(c => c.kind === 'magie').length, 6);
    for (const ajout of ajoutees) assert.equal(deck.cardIds.filter(id => id === ajout).length, 1, ajout);
    for (const retiree of retirees) assert.ok(deck.cardIds.includes(retiree), 'la première copie reste disponible');
    assert.ok(ajoutees.slice(0, 2).map(cardById).every(c => corps(c) && c.cost >= 4));
    assert.ok(ajoutees.slice(2).map(cardById).every(c => c.kind === 'magie'));
    assert.ok(score(ajoutees) > score(retirees), 'indicateur de composition amélioré, pas une garantie de victoire');
    assert.ok(Object.isFrozen(deck) && Object.isFrozen(deck.cardIds) && Object.isFrozen(deck.elements));
    assert.ok(deckSeJoue(deck, [], {}), 'préconstruit gratuit même sans collection');
    assert.equal(normaliserDeckChoisi({ deckId: id }, [], [], {}), id, 'choix sauvegardé toujours reconnu');
  });

  test(`${id} : une ancienne copie personnelle n’est pas réécrite`, () => {
    const ancien = [...deck.cardIds];
    ajoutees.forEach((ajoutee, i) => ancien.splice(ancien.indexOf(ajoutee), 1, retirees[i]));
    const personnel = { id: `maison-${couleur}`, nom: 'Mon départ personnalisé', decksVersion: 1, cardIds: ancien };
    const avant = JSON.stringify(personnel);
    assert.deepEqual(normaliserDeckMaison(personnel).cardIds, ancien);
    assert.equal(JSON.stringify(personnel), avant);
    assert.equal(RPG_DECKS_VERSION, 1);
  });
}
