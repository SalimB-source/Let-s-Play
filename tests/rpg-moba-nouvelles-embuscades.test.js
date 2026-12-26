import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan } from '../src/games/rpgDuel.js';
import { rpgMobaChoisirEmbuscadeIA, rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaJouerCreature, rpgMobaPasserCreature, rpgMobaPeutEmbuscade, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';

function partie() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side].mana, { sable: 30, braise: 30, eau: 30, neige: 30, tenebres: 30 });
  return d;
}
function poser(d, side, id, slot = 0, lane = 'left') {
  d.moba.creaturesJouees[side] = false; // Préparer plusieurs alliés en raccourcissant les tours du fixture.
  d[side].main.push(id);
  const pose = rpgMobaJouerCreature(d, side, id, lane, slot);
  assert.ok(pose.entite, `${id}: ${JSON.stringify(pose)}`);
  return pose.entite;
}

test('hors tour, le Pilote ne répond pas à une annonce, qui reprend normalement', () => {
  const d = partie();
  d.joueur.main = ['ashigaru-des-braises'];
  d.sorcier.main = ['pilote-de-la-carreira'];
  assert.ok(rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0, { ouvrirReponse: true }).creatureEnAttente);
  assert.equal(rpgMobaPeutEmbuscade(d, 'sorcier', 'pilote-de-la-carreira'), false);
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaChoisirEmbuscadeIA(d, 'sorcier'), null);
  assert.equal(rpgMobaJouerCreature(d, 'sorcier', 'pilote-de-la-carreira', 'left', 1).raison, 'pas-votre-tour');
  assert.equal(JSON.stringify(d), avant);
  assert.equal(d.mobaCreatureEnAttente?.carteId, 'ashigaru-des-braises');
  assert.ok(rpgMobaPasserCreature(d, 'sorcier').entite);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('l’IA peut préférer une invocation spéciale à la pose normale déjà utilisée', () => {
  const d = partie();
  rpgFinDeTour(d);
  // La Garde du trône givré exige un Viking au cimetière : elle profite alors
  // d'une Invocation spéciale alors que la pose normale est déjà utilisée.
  d.sorcier.cimetiere.push('viking-des-neiges');
  d.sorcier.main = ['gardienne-des-portes-de-sable', 'garde-du-trone-givre'];
  poser(d, 'sorcier', 'gardienne-des-portes-de-sable');
  const avant = JSON.stringify(d);
  const choix = rpgMobaChoisirCreatureIA(d, 'sorcier');
  assert.equal(choix?.id, 'garde-du-trone-givre');
  assert.deepEqual(choix.sacrificeIds, []);
  assert.equal(JSON.stringify(d), avant);
});
