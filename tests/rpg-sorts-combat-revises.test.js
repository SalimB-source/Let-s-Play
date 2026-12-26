import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';


test('les cartes ne mentionnent plus de blocage forcé et gardent leurs identités', () => {
  const appat=cardById('appat-de-la-meute'), embuscade=cardById('embuscade');
  assert.equal(appat.instant,true);assert.equal(appat.effet.type,'debuff');assert.equal(appat.effet.atk,-2);
  assert.equal(embuscade.effet.blocageForce,undefined);assert.equal(embuscade.effet.minimum,1);
  assert.doesNotMatch(appat.text,/bloqu/i); assert.doesNotMatch(embuscade.text,/bloqu/i);
});
