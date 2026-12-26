import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaPasserCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour } from '../src/games/rpgMobaLocal.js';
import { rpgMobaNouveauDuelAvance as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

function partie() {
  const d = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('ashigaru-des-braises'), sorcierDeck: Array(30).fill('ashigaru-des-braises'), joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['braise', 'eau'], rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok); assert.ok(rpgMulligan(d, 'sorcier', []).ok); assert.ok(rpgDemarrerManaEssai(d).ok);
  return d;
}

test('pas de mana ni de choix de couleur, en début de partie ou aux tours suivants', () => {
  const d = partie();
  assert.equal(d.joueur.manaChoixEnAttente, false);
  for (const side of ['joueur', 'sorcier']) assert.equal(Object.values(d[side].mana).reduce((a,b) => a+b, 0), 0);
  assert.equal(rpgMobaTerminerTour(d, 'joueur').ok, true);
  assert.equal(rpgMobaPasserFinDeTour(d, 'sorcier').ok, true);
  assert.equal(d.sorcier.manaChoixEnAttente, false);
  assert.equal(Object.values(d.sorcier.manaMax).reduce((a,b) => a+b, 0), 0);
});


test('une annonce illégale ne consomme pas le quota, sa résolution reste possible, et les Sites sont distincts', () => {
  const d = partie(); d.joueur.main = ['ashigaru-des-braises', 'source-de-bimini'];
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 8, { ouvrirReponse: true }).raison, 'emplacement');
  assert.equal(JSON.stringify(d), avant);
  assert.equal(rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0, { ouvrirReponse: true }).creatureEnAttente, true);
  assert.ok(rpgMobaPasserCreature(d, 'sorcier').entite);
  assert.ok(rpgMobaJouerCreature(d, 'joueur', 'source-de-bimini', 'right', 0).ok, 'Site non soumis au quota de créatures');
});
