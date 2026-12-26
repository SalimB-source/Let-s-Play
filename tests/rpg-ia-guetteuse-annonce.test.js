import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { deckHistoire, tousLesEtages } from '../src/games/rpgStoryTours.js';

const etage = tousLesEtages().find(({ etage }) => etage.id === 'sablier-3').etage;
function partie(cote = 'sorcier', caseAllie = null) {
  const duel = rpgNouveauDuel({
    joueurDeck: Array(30).fill('viking-des-neiges'), sorcierDeck: deckHistoire(etage.deck),
    sorcierPuissance: etage.puissance, sorcierIA: etage.ia, sorcierAtouts: etage.atouts,
    joueurCouleurs: ['eau', 'neige'], sorcierCouleurs: ['eau', 'neige'],
    modeMana: 'essai', lignes: true, rng: () => .5,
  });
  Object.assign(duel, { tour: cote, phase: 'principale', numeroTour: 6, premierTour: false,
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  let allie = null;
  if (caseAllie !== null) {
    duel[cote].or = 12; duel[cote].main = ['viking-des-neiges'];
    const pose = rpgJouerCreature(duel, cote, 'viking-des-neiges', null, { emplacement: caseAllie });
    assert.equal(pose.ok, true);
    allie = pose.entite;
  }
  Object.assign(duel[cote], { or: 12, invocationNormaleJouee: false, main: ['guetteuse-des-marees'] });
  return { duel, allie };
}

for (const cote of ['joueur', 'sorcier']) {
  test(`${cote} : aucune cible imposée hors portée, mais une cible proche reste obligatoire`, () => {
    const { duel, allie } = partie(cote, 3);
    const avant = JSON.stringify(duel);
    const horsPortee = rpgJouerCreature(duel, cote, 'guetteuse-des-marees', allie.id, { emplacement: 4 });
    assert.equal(horsPortee.ok, false);
    assert.equal(horsPortee.raison, 'portee');
    assert.equal(JSON.stringify(duel), avant, 'pas de paiement pour une cible illégale');
    assert.equal(rpgJouerCreature(duel, cote, 'guetteuse-des-marees', null, { emplacement: 4 }).ok, true);
    assert.equal(duel[cote].creatures.some(e => e.id === allie.id), true, 'aucun exil à distance illégale');

    const proche = partie(cote, 0);
    const avantProche = JSON.stringify(proche.duel);
    const sansCible = rpgJouerCreature(proche.duel, cote, 'guetteuse-des-marees', null, { emplacement: 4 });
    assert.equal(sansCible.ok, false);
    assert.equal(sansCible.raison, 'cible');
    assert.equal(JSON.stringify(proche.duel), avantProche);
    const avecCible = rpgJouerCreature(proche.duel, cote, 'guetteuse-des-marees', proche.allie.id, { emplacement: 4 });
    assert.equal(avecCible.ok, true);
    assert.equal(proche.duel[cote].creatures.some(e => e.id === proche.allie.id), false);
  });
}
