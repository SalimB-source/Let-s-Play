import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

function partie(moba, victime, cout) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['braise', 'sable'], sorcierCouleurs: ['braise', 'sable'], rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  rpgReglerHasard(d, () => .99);
  const tireur = victime === 'joueur' ? 'sorcier' : 'joueur';
  function poser(side, id) {
    d.tour = side; d[side].or = 100; d[side].main = [id]; d[side].manaChoixEnAttente = false;
    const r = moba ? rpgMobaJouerCreature(d, side, id, 'left', 0) : rpgJouerCreature(d, side, id);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false, bouclier: 0 });
    return r.entite;
  }
  const cible = poser(victime, 'chien-du-guet');
  // Garder une présence neutre et lire un vrai coût imprimé du catalogue.
  const carte = RPG_DUEL_CARDS.find(c => ['creature', 'hero'].includes(c.kind) && c.id !== 'polypheme-le-cyclope' && c.cost === cout && !c.ascension && !c.destruction && !c.honneur);
  assert.ok(carte, `carte de coût ${cout}`);
  cible.carteId = carte.id;
  cible.cost = 99; cible.cout = 99; // Ces valeurs en jeu ne font pas autorité.
  Object.assign(cible, { pv: 1, def: 1, atk: 0 });
  const source = poser(tireur, 'djinn-de-foudre');
  source.atk = 99;
  d.tour = tireur; d.phase = 'principale';
  return { d, victime, tireur, cible, source };
}

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  for (const cout of [1, 2, 3, 4, 5, 6, 7, 8]) test(`${moba ? 'Conquête' : 'Duel'} : victime ${side}, coût ${cout}`, () => {
    const { d, victime, tireur, cible, source } = partie(moba, side, cout);
    const avant = d[victime].or, avantTireur = d[tireur].or;
    const declarer = moba ? rpgMobaDeclarerAttaqueIndividuelle : rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? rpgMobaResoudreAttaqueIndividuelle : rpgResoudreAttaqueIndividuelleClassique;
    const annonce = declarer(d, tireur, source.id, cible.id, 'left');
    assert.ok(annonce.ok, JSON.stringify(annonce));
    assert.ok(resoudre(d, tireur).ok);
    const attendu = cout <= 4 ? 1 : cout <= 6 ? 2 : 3;
    assert.equal(d[victime].or, avant + attendu);
    assert.equal(d[tireur].or, avantTireur + (cout <= 3 ? 1 : cout <= 6 ? 2 : 3), 'prime du tueur inchangée');
    const gains = d.animationsOr.filter(e => e.cote === victime && e.cause === 'destruction');
    assert.equal(gains.length, 1, 'une seule compensation');
    assert.equal(gains[0].montant, attendu, 'animation au bon montant');
    rpgBlesserCreature(d, victime, cible.id, 999, null, null, 'attaque', null, { cote: tireur, id: source.id }, tireur);
    assert.equal(d[victime].or, avant + attendu, 'pas de double paiement');
  });
}

for (const type of ['distance', 'melee', 'sort', 'allie', 'non-mortel']) test(`blessure directe : ${type}`, () => {
  const { d, cible, source } = partie(false, 'joueur', 6);
  const avant = d.joueur.or;
  const sourceCote = type === 'allie' ? 'joueur' : 'sorcier';
  if (type === 'melee') source.distance = false;
  rpgBlesserCreature(d, 'joueur', cible.id, type === 'non-mortel' ? 0 : 999, null, null,
    type === 'sort' ? 'sort' : 'attaque', null, type === 'sort' ? null : { cote: sourceCote, id: source.id }, sourceCote);
  assert.equal(d.joueur.or, avant + (type === 'distance' ? 2 : 0));
});
