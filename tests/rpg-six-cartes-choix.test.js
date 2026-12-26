import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreature, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgBlesserCreature, rpgReglerHasard, arriveeConsulteDeck } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaJouerCreature, rpgMobaResoudreRecherche, rpgMobaCandidatsRecherche, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirRechercheIA } from '../src/games/rpgMobaAI.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgNouveauDuelAvance as rpgNouveauDuel, rpgMobaNouveauDuelAvance as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('guetteuse-des-marees', 'susanoo', 'momie-de-lin', 'ibis-des-comptes', 'porteur-de-la-plume', 'dune-marchante');

function partie(moba = false, side = 'joueur', pvp = true) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), modeMana: 'essai', pvp, rng: () => .5 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true; d.tour = side;
  for (const s of ['joueur', 'sorcier']) { d[s].main = []; d[s].deck = []; d[s].manaChoixEnAttente = null; d[s].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40])); }
  return d;
}
function poser(d, side, id, slot = 0) {
  d[side].main.push(id); d[side].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[side] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function choisir(d, side, id, index = undefined) {
  const choix = rpgCartesRenfortChoisi(d, side).find(c => c.id === id && (index === undefined || c.index === index));
  assert.ok(choix, `${id} pas admissible`);
  return d.moba ? rpgMobaResoudreRecherche(d, side, id, choix.index) : rpgResoudreRenfortChoisi(d, side, choix.index);
}

for (const moba of [false, true]) for (const side of ['joueur','sorcier']) {
  const mode = `${moba ? 'MOBA' : 'classique'}, ${side}`;
  const enemy = side === 'joueur' ? 'sorcier' : 'joueur';
  test(`Porteur : choix des seules créatures coût 2 ou 3 dans son deck (${mode})`, () => {
    const d = partie(moba, side); d[side].deck = ['chien-du-guet', 'ureus-du-seuil', 'papyrus', 'dune-marchante', 'chacal-du-seuil', 'ureus-du-seuil'];
    poser(d, side, 'porteur-de-la-plume');
    const candidats = rpgCartesRenfortChoisi(d, side); assert.deepEqual(candidats.map(c => c.index), [0, 1, 5]);
    assert.deepEqual(rpgCartesRenfortChoisi(d, enemy), []);
    const etat = JSON.stringify(d);
    assert.equal((moba ? rpgMobaResoudreRecherche(d, side, 'papyrus') : rpgResoudreRenfortChoisi(d, side, 2)).ok, false);
    assert.equal(JSON.stringify(d), etat);
    assert.ok(choisir(d, side, 'ureus-du-seuil', 5).ok);
    assert.deepEqual(d[side].cimetiere, ['ureus-du-seuil']);
    assert.deepEqual(d[side].deck, ['chien-du-guet', 'ureus-du-seuil', 'papyrus', 'dune-marchante', 'chacal-du-seuil']);
    assert.deepEqual(d[side].main, []); assert.ok(!d.renfortChoixEnAttente && !d.mobaRechercheEnAttente);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`Convoi : choix des couleurs et coûts sans limite (${mode})`, () => {
    const d = partie(moba, side);
    d[side].cimetiere = ['chien-du-guet', 'ureus-du-seuil', 'dune-marchante', 'guetteuse-des-marees', 'viking-des-neiges', 'papyrus', 'ashigaru-des-braises'];
    poser(d, side, 'convoi-des-dunes');
    assert.deepEqual(rpgCartesRenfortChoisi(d, side).map(c => c.id), ['chien-du-guet', 'ureus-du-seuil', 'dune-marchante', 'ashigaru-des-braises']);
    assert.equal((moba ? rpgMobaResoudreRecherche(d, side, 'guetteuse-des-marees') : rpgResoudreRenfortChoisi(d, side, 3)).ok, false);
    assert.ok(choisir(d, side, 'dune-marchante').ok);
    assert.deepEqual(d[side].main, ['dune-marchante']); assert.equal(d[side].cimetiere.includes('dune-marchante'), false);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  for (const id of ['porteur-de-la-plume', 'convoi-des-dunes']) test(`${id} ne bloque pas sans candidat (${mode})`, () => {
    const d = partie(moba, side); d[side].deck = ['papyrus']; d[side].cimetiere = ['guetteuse-des-marees'];
    poser(d, side, id); assert.ok(!d.renfortChoixEnAttente && !d.mobaRechercheEnAttente);
  });
}

test('PvP masque les candidats du Porteur et n’accepte que son contrôleur', () => {
  const d = partie(false, 'sorcier'); d.sorcier.deck = ['chien-du-guet', 'ureus-du-seuil']; poser(d, 'sorcier', 'porteur-de-la-plume');
  const vue = rpgPvpVue(d, 'joueur'); assert.deepEqual(vue.sorcier.deck, []); assert.deepEqual(rpgCartesRenfortChoisi(vue, 'joueur'), []);
  assert.equal(rpgPvpAppliquer(d, 'joueur', {type: 'choisir-renfort', index: 0}).ok, false);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', {type: 'choisir-renfort', index: 10}).ok, false);
  assert.ok(rpgPvpAppliquer(d, 'sorcier', {type: 'choisir-renfort', index: 1}).ok);
  assert.deepEqual(d.sorcier.cimetiere, ['ureus-du-seuil']);
});

test('le Porteur conserve son soin de mort, et son arrivée consulte le deck', () => {
  const d = partie(); d.joueur.pv = 10; const e = poser(d, 'joueur', 'porteur-de-la-plume');
  assert.ok(arriveeConsulteDeck(cardById('porteur-de-la-plume')));
  rpgBlesserCreature(d, 'joueur', e.id, 99); assert.equal(d.joueur.pv, 11);
});
test('IA : choisit sans consommer le hasard réel en duel et MOBA', () => {
  const d = partie(false, 'sorcier', false); d.sorcier.deck = ['chien-du-guet', 'ureus-du-seuil']; poser(d, 'sorcier', 'porteur-de-la-plume');
  assert.ok(!d.renfortChoixEnAttente); assert.equal(d.sorcier.cimetiere.length, 1);
  const m = partie(true, 'sorcier'); m.sorcier.deck = ['chien-du-guet', 'ureus-du-seuil']; poser(m, 'sorcier', 'porteur-de-la-plume');
  let jets = 0; rpgReglerHasard(m, () => { jets++; return 0; });
  const avant = JSON.stringify(m), choix = rpgMobaChoisirRechercheIA(m, 'sorcier');
  assert.ok(rpgMobaCandidatsRecherche(m, 'sorcier').includes(choix)); assert.equal(jets, 0); assert.equal(JSON.stringify(m), avant);
  assert.ok(rpgMobaResoudreRecherche(m, 'sorcier', choix).ok);
});
