import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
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

for (const [couleur, { retirees, ajoutees }] of Object.entries(changements)) {
  const id = `preconstruit-depart-${couleur}`;
  const deck = RPG_DECKS_DEBUTANTS.find(d => d.id === id);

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
