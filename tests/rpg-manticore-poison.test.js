import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { cardArt } from '../src/games/rpgCardArt.js';
import { cardById, RPG_CREATURE_CARDS, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { carteAuVivier, carteFavoriseeRayon } from '../src/games/rpgBoosters.js';
import { carteReveleePar } from '../src/games/rpgCollection.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { texteApercuSansDoublons } from '../src/games/rpgCardResume.js';

const ID = 'manticore-des-dunes';

test('la Manticore des dunes est une rare Sable de coût 6 avec Poison et sa propre illustration', () => {
  const carte = cardById(ID);
  assert.ok(carte);
  assert.deepEqual([carte.element, carte.cost, carte.atk, carte.def, carte.rarity],
    ['sable', 6, 3, 6, 'rare']);
  assert.deepEqual(carte.poison, { degats: 1, tours: 2 });
  assert.equal(carte.destruction, undefined);
  assert.equal(carte.art, ID);
  assert.ok(existsSync(new URL(`../public/cards/${ID}.jpg`, import.meta.url)));
  assert.match(cardArt(ID), /cards\/manticore-des-dunes\.jpg\?v=sable-manticore-poison-v1$/u);
  assert.ok(RPG_CREATURE_CARDS.some((candidate) => candidate.id === ID));
  assert.ok(RPG_DUEL_CARDS.some((candidate) => candidate.id === ID && candidate.kind === 'creature'));
  assert.equal(carteAuVivier(ID), true);
  assert.equal(carteFavoriseeRayon('set-sable', carte), true);
  assert.equal(carteReveleePar(ID)?.etageId, 'sables-2', 'la rare se révèle dans la tour des Sables');
  const lecture = effetsDetailles(carte);
  assert.deepEqual(lecture.pastilles.map((pastille) => pastille.cle), ['defenseur', 'poison']);
  assert.match(lecture.pastilles[1].description, /1 PV.*deux prochains tours/u);
  assert.equal(texteApercuSansDoublons(lecture), '', 'la preview ne répète pas la pastille');
});
