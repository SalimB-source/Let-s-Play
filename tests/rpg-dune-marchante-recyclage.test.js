import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, carteAdmissibleRechercheDeck, RPG_MAGIE_CARDS, magieFamille } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaCandidatsRecherche, rpgMobaResoudreRecherche } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue, rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaChoisirCreatureIA, rpgMobaChoisirRechercheIA } from '../src/games/rpgMobaAI.js';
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
  test(`Dune choisit seulement un sort de son deck (${mode}, ${cote})`, () => {
    const d = partie(moba, cote, ['sabre-maudit', 'scalde-des-runes', ...candidats, 'javelot-du-beffroi', 'trait-de-braise', 'ressac']);
    const or = d[cote].or, gains = d.gainsOr;
    const cs = moba ? rpgMobaCandidatsRecherche(d, cote) : rpgCartesRenfortChoisi(d, cote).map(c => c.id);
    assert.deepEqual(cs, candidats);
    const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
    assert.deepEqual(moba ? rpgMobaCandidatsRecherche(d, adverse) : rpgCartesRenfortChoisi(d, adverse), []);
    const invalid = moba ? rpgMobaResoudreRecherche(d, cote, 'sabre-maudit') : rpgResoudreRenfortChoisi(d, cote, 0);
    assert.equal(invalid.ok, false);
    const ok = moba ? rpgMobaResoudreRecherche(d, cote, candidats[1]) : rpgResoudreRenfortChoisi(d, cote, 3);
    assert.ok(ok.ok); assert.equal(d[cote].or, or); assert.equal(d.gainsOr, gains); assert.deepEqual(d[cote].main, [candidats[1]]);
    assert.deepEqual(d[cote].deck, ['sabre-maudit', 'scalde-des-runes', candidats[0], 'javelot-du-beffroi', 'trait-de-braise', 'ressac']);
    assert.ok(!d.log.some(line => line.includes('Rapport du greffier')));
  });
  test(`Dune ne bloque pas sans sort admissible (${mode}, ${cote})`, () => {
    const d = partie(moba, cote, ['scalde-des-runes', 'sabre-maudit', 'trait-de-braise', 'ressac']);
    assert.equal(d.renfortChoixEnAttente ?? d.mobaRechercheEnAttente, undefined);
  });
}
test('Dune : IA du duel résout sa recherche', () => {
  const d = partie(false, 'sorcier', candidats, false);
  assert.equal(d.renfortChoixEnAttente, null); assert.equal(d.sorcier.main.length, 1);
});
test('Dune : vue PvP masque le deck et le choix adverses', () => {
  const d = partie(false, 'sorcier', candidats);
  const vue = rpgPvpVue(d, 'joueur');
  assert.deepEqual(vue.sorcier.deck, []); assert.deepEqual(rpgCartesRenfortChoisi(vue, 'joueur'), []);
});

test('Dune : le protocole PvP vérifie le camp, l’indice et masque la carte choisie', () => {
  const d = partie(false, 'sorcier', candidats);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'choisir-renfort', index: 0 }).ok, false);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'choisir-renfort', index: 8 }).ok, false);
  assert.ok(rpgPvpAppliquer(d, 'sorcier', { type: 'choisir-renfort', index: 1 }).ok);
  assert.deepEqual(rpgPvpVue(d, 'joueur').sorcier.main, []);
  assert.ok(!d.log.some(line => line.includes('Rapport du greffier')));
});

test('La mort de Dune ne recycle plus de sort', () => {
  const d = partie(false, 'joueur', ['chien-du-guet']);
  d.joueur.cimetiere = ['trait-de-braise'];
  rpgBlesserCreature(d, 'joueur', d.joueur.creatures[0].id, 99);
  assert.deepEqual(d.joueur.main, []);
  assert.ok(d.joueur.cimetiere.includes('trait-de-braise'));
});
test('L’IA MOBA prévoit la recherche de Dune et la résout', () => {
  const d = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .5 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.sorcier.or = 100; d.tour = 'sorcier'; d.sorcier.manaChoixEnAttente = null; d.sorcier.main = ['dune-marchante']; d.sorcier.deck = [...candidats]; d.sorcier.reserveAscension = [];
  const decision = rpgMobaChoisirCreatureIA(d, 'sorcier'); assert.equal(decision?.id, 'dune-marchante');
  assert.ok(rpgMobaJouerCreature(d, 'sorcier', decision.id, decision.lane, decision.slot, { sacrificeIds: decision.sacrificeIds }).ok);
  const choix = rpgMobaChoisirRechercheIA(d); assert.ok(candidats.includes(choix));
  assert.ok(rpgMobaResoudreRecherche(d, 'sorcier', choix).ok);
});

for (const moba of [false, true]) test(`Tiziri cherche un sort de coût 3 ou moins (${moba ? 'Conquête' : 'Duel'})`, () => {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp: true, modeMana: 'essai', rng: () => .5 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.joueur.or = 100; d.joueur.manaChoixEnAttente = null;
  d.joueur.main = ['tiziri-du-djurdjura']; d.joueur.deck = ['rapport-du-greffier', 'scalde-des-runes', 'chien-du-guet'];
  assert.ok((moba ? rpgMobaJouerCreature(d, 'joueur', 'tiziri-du-djurdjura', 'left', 0) : rpgJouerCreature(d, 'joueur', 'tiziri-du-djurdjura')).ok);
  const candidats = moba ? rpgMobaCandidatsRecherche(d, 'joueur') : rpgCartesRenfortChoisi(d, 'joueur').map(c => c.id);
  assert.deepEqual(candidats, ['rapport-du-greffier']);
  assert.ok((moba ? rpgMobaResoudreRecherche(d, 'joueur', 'rapport-du-greffier') : rpgResoudreRenfortChoisi(d, 'joueur', 0)).ok);
  assert.deepEqual(d.joueur.main, ['rapport-du-greffier']);
});
