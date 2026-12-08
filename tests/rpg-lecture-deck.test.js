import test from 'node:test';
import assert from 'node:assert/strict';
import { lectureDeck } from '../src/games/rpgLectureDeck.js';
import { RPG_DECKS_PRECONSTRUITS } from '../src/games/rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';

for (const deck of [...RPG_DECKS_PRECONSTRUITS, ...RPG_DECKS_THEMATIQUES]) test(`${deck.id} : l’analyse compte chaque exemplaire sans mutation`, () => {
  const avant = JSON.stringify(deck);
  const lecture = lectureDeck(deck);
  assert.equal(lecture.total, 30);
  assert.equal(lecture.inconnues, 0);
  assert.equal(Object.values(lecture.repartition).reduce((a,b) => a+b,0), 30);
  assert.equal(lecture.courbe.reduce((a,b) => a+b,0), 30);
  assert.equal(lecture.repartition.armes, 2, 'armes-sort comprises');
  assert.equal(lecture.repartition.structures, 2);
  for (const { porteur, arme } of lecture.associations) {
    assert.ok(deck.cardIds.includes(porteur.id));
    assert.ok(deck.cardIds.includes(arme.id));
    assert.equal(porteur.equipementInspiration, arme.id);
  }
  assert.equal(new Set(lecture.associations.map(a=>a.porteur.id)).size, lecture.associations.length);
  assert.equal(JSON.stringify(deck), avant);
});

test('structures, Sites, héros et armes-sort sont séparés, les cartes absentes signalées', () => {
  const lecture = lectureDeck({cardIds:['echoppe-des-dinars','temple-des-dunes-sans-fin','sabre-maudit','chien-du-guet','chien-du-guet','inconnue']});
  assert.deepEqual(lecture.repartition,{creatures:2,armes:1,magies:0,structures:1,sites:1,terrains:0});
  assert.equal(lecture.total,5); assert.equal(lecture.inconnues,1);
  assert.equal(lectureDeck(null).total,0);
});
