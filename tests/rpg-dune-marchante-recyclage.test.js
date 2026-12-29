import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, carteAdmissibleRechercheDeck, RPG_MAGIE_CARDS, magieFamille } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCartesRenfortChoisi, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('dune-marchante', 'scalde-des-runes');

const candidats = ['eau-de-la-source', 'rapport-du-greffier'];
function partie(moba, cote, deck, pvp = true) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp, modeMana: 'essai', rng: () => .5 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const camp of ['joueur', 'sorcier']) { d[camp].main = []; d[camp].or = 100; d[camp].manaChoixEnAttente = null; }
  d.tour = cote; d[cote].main = ['dune-marchante']; d[cote].deck = deck.slice();
  const r = moba ? rpgMobaJouerCreature(d, cote, 'dune-marchante', 'left', 0) : rpgJouerCreature(d, cote, 'dune-marchante');
  assert.ok(r.ok, JSON.stringify(r));
  return d;
}

test('Dune conserve son coût, ses statistiques, Défenseur et son activation sacrificielle, seul effet restant', () => {
  const c = cardById('dune-marchante');
  assert.equal(c.cost, 4); assert.equal(c.atk, 2); assert.equal(c.def, 4);
  assert.equal(c.defenseur, true); assert.equal(c.activation.nom, 'Effondrement des dunes');
  assert.equal(c.activation.sacrificeSoi, true);
  assert.deepEqual(c.activation.effet, { type: 'degats', cible: 'toutes-creatures', amount: 1, toutesVoies: true, exclutSites: true });
  assert.equal(c.destruction, undefined);
  assert.match(c.text, /^Défenseur\.$/);
});

test('le filtre partagé admet les sorcelleries jouables et exclut armes, sorts retirés et créatures à effet', () => {
  const effet = cardById('dune-marchante').arrivee;
  for (const c of RPG_MAGIE_CARDS) {
    assert.equal(carteAdmissibleRechercheDeck(c.id, effet), magieFamille(c) === 'sorcellerie', c.id);
  }
  for (const id of ['sabre-maudit', 'trait-de-braise', 'ressac', 'scalde-des-runes', 'chien-du-guet', 'javelot-du-beffroi', 'introuvable']) {
    assert.equal(carteAdmissibleRechercheDeck(id, effet), false, id);
  }
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = moba ? 'MOBA' : 'Duel PvP';
  test(`Dune ne bloque pas sans sort admissible (${mode}, ${cote})`, () => {
    const d = partie(moba, cote, ['scalde-des-runes', 'sabre-maudit', 'trait-de-braise', 'ressac']);
    assert.equal(d.renfortChoixEnAttente ?? d.mobaRechercheEnAttente, undefined);
  });
}
test('Dune : vue PvP masque le deck et le choix adverses', () => {
  const d = partie(false, 'sorcier', candidats);
  const vue = rpgPvpVue(d, 'joueur');
  assert.deepEqual(vue.sorcier.deck, []); assert.deepEqual(rpgCartesRenfortChoisi(vue, 'joueur'), []);
});

test('La mort de Dune ne recycle plus de sort', () => {
  const d = partie(false, 'joueur', ['chien-du-guet']);
  d.joueur.cimetiere = ['trait-de-braise'];
  rpgBlesserCreature(d, 'joueur', d.joueur.creatures[0].id, 99);
  assert.deepEqual(d.joueur.main, []);
  assert.ok(d.joueur.cimetiere.includes('trait-de-braise'));
});
