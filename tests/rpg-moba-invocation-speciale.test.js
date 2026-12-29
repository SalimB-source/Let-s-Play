import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPeutPayer } from '../src/games/rpgMobaLocal.js';

function partie() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  return d;
}

for (const side of ['joueur', 'sorcier']) {
  test(`${side} : plusieurs invocations normales au même tour`, () => {
    const d = partie(); if (d.tour !== side) rpgFinDeTour(d);
    d[side].or = 30;
    d[side].main = ['ashigaru-des-braises', 'ashigaru-des-braises', 'gardienne-des-portes-de-sable'];
    assert.ok(rpgMobaJouerCreature(d, side, 'ashigaru-des-braises', 'left', 0).entite);
    assert.equal(rpgMobaPeutPayer(d, side, cardById('ashigaru-des-braises')), true);
    assert.equal(rpgMobaPeutPayer(d, side, cardById('gardienne-des-portes-de-sable')), true);
    assert.ok(rpgMobaJouerCreature(d, side, 'ashigaru-des-braises', 'right', 0).entite);
    assert.equal(d[side].creatures.length, 2);
  });
}

test('le centre commence à 15 PV, les voies latérales restent à 20', () => {
  const d = partie();
  assert.deepEqual(d.moba.lanes.map(l => [l.hp.joueur, l.hp.sorcier]), [[20, 20], [15, 15], [20, 20]]);
});
