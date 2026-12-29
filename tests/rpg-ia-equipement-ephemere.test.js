import test from 'node:test';
import assert from 'node:assert/strict';
import * as moteur from '../src/games/rpgDuel.js';
import * as moba from '../src/games/rpgMobaLocal.js';
import { choisirCibleAutoIA, choisirCarteIA, choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirMagieIA, rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { cardById } from '../src/games/rpgCards.js';
import { porteurEquipementPertinentIA } from '../src/games/rpgEquipementIA.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('chercheuse-des-armes-ensevelies');

const ARME = 'lunette-du-guetteur';
function scene(conquete, cote) {
  const duel = (conquete ? moba.rpgMobaNouveauDuel : moteur.rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], pvp: true,
    joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'], rng: () => .99,
  });
  Object.assign(duel, { numeroTour: 10, premierTour: false, tour: cote, phase: 'principale',
    mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const camp of ['joueur', 'sorcier']) Object.assign(duel[camp], { or: 100, manaChoixEnAttente: false });
  moteur.rpgReglerHasard(duel, () => .99);
  let slot = 0;
  function poser(id) {
    duel[cote].main = [id];
    duel[cote].invocationNormaleJouee = false;
    if (conquete) duel.moba.creaturesJouees[cote] = false;
    const resultat = conquete ? moba.rpgMobaJouerCreature(duel, cote, id, 'left', slot++) : moteur.rpgJouerCreature(duel, cote, id);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    return resultat.entite;
  }
  return { duel, poser };
}
for (const cote of ['joueur', 'sorcier']) {
  test(`${cote} : une arme en main attend plutôt que d'équiper un Djinn éphémère`, () => {
    const { duel, poser } = scene(false, cote);
    const djinn = poser('djinn-des-ailes-de-cendre');
    assert.equal(djinn.detruireFinDuTour, true);
    duel[cote].main = [ARME];
    assert.equal(choisirCibleAutoIA(duel, cote, cardById(ARME)), null);
    assert.equal(choisirCarteIA(duel, cote, { rng: () => .99 }), null);
    // Une forte valeur de plateau et Ténacité ne sauvent pas l'équipement.
    Object.assign(djinn, { atk: 50, pv: 50, tenacite: true });
    const durable = poser('chien-du-guet');
    duel[cote].main = [ARME];
    assert.equal(choisirCibleAutoIA(duel, cote, cardById(ARME)), durable.id);
    assert.equal(choisirCarteIA(duel, cote, { rng: () => .99 }), null,
      'les 50 points d’attaque du Djinn gagnent sans dépenser une arme');
    duel[cote === 'joueur' ? 'sorcier' : 'joueur'].pv = 100;
    assert.equal(choisirCarteIA(duel, cote, { rng: () => .99 })?.cibleId, durable.id);
  });
  test(`${cote} : le statut réel compte, pas le nom ou le type Djinn`, () => {
    const { duel, poser } = scene(false, cote);
    const durable = poser('chien-du-guet');
    durable.detruireFinDuTour = true;
    assert.equal(choisirCibleAutoIA(duel, cote, cardById(ARME)), null);
    const djinn = poser('djinn-des-ailes-de-cendre');
    djinn.detruireFinDuTour = false;
    assert.equal(choisirCibleAutoIA(duel, cote, cardById(ARME)), djinn.id);
  });
  for (const type of ['arme', 'equiper-cimetiere']) {
    test(`${cote} : le ciblage des sorts d'équipement (${type}) ignore les éphémères`, () => {
      const { duel, poser } = scene(false, cote);
      const djinn = poser('djinn-des-ailes-de-cendre');
      Object.assign(djinn, { atk: 50, pv: 50 });
      const sort = { kind: 'magie', element: 'sable', effet: { type, cible: 'creature-amie', atk: 2 } };
      assert.equal(choisirCibleAutoIA(duel, cote, sort), null);
      const durable = poser('chien-du-guet');
      assert.equal(choisirCibleAutoIA(duel, cote, sort), durable.id);
    });
  }
  for (const conquete of [false, true]) {
    test(`${conquete ? 'Conquête' : 'Duel'} ${cote} : récupération du cimetière réservée au porteur durable`, () => {
      const { duel, poser } = scene(conquete, cote);
      const source = poser('chercheuse-des-armes-ensevelies');
      const djinn = poser('djinn-des-ailes-de-cendre');
      Object.assign(source, { ready: true, malInvocation: false, interditePremierTour: false });
      Object.assign(djinn, { atk: 50, pv: 50 });
      duel[cote].main = [];
      duel[cote].cimetiere = [ARME];
      const choisir = () => conquete ? rpgMobaChoisirActivationIA(duel, cote) : choisirActivationIA(duel, cote);
      const choix = choisir();
      assert.ok(choix);
      assert.equal(conquete ? choix.choix.cibleId : choix.cibleId, source.id);
      source.detruireFinDuTour = true;
      assert.equal(choisir(), null);
    });
  }
  test(`Conquête ${cote} : ne dépense pas une arme sur un Djinn condamné`, () => {
    const { duel, poser } = scene(true, cote);
    poser('djinn-des-ailes-de-cendre');
    duel[cote].main = ['la-lance-d-ares'];
    assert.equal(rpgMobaChoisirMagieIA(duel, cote), null);
    const durable = poser('chien-du-guet');
    duel[cote].main = ['la-lance-d-ares'];
    const choix = rpgMobaChoisirMagieIA(duel, cote);
    assert.ok(choix);
    assert.equal(choix.cible, durable.id);
  });
}
test('la politique conserve les équipements à récompense de mort et ne change pas les règles du joueur', () => {
  assert.equal(porteurEquipementPertinentIA({ detruireFinDuTour: true }, { porteurMeurt: { pioche: 1 } }), true);
  const { duel, poser } = scene(false, 'joueur');
  const djinn = poser('djinn-des-ailes-de-cendre');
  duel.joueur.main = [ARME];
  assert.ok(moteur.rpgJouerArme(duel, 'joueur', ARME, djinn.id).ok);
});
