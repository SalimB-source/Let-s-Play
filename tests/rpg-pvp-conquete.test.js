import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RPG_DECKS_PRECONSTRUITS } from '../src/games/rpgCards.js';
import { etatInitial } from '../src/server/sablierArbitre.js';
import { rpgPvpVue, rpgPvpZoneArbitre } from '../src/games/rpgPvp.js';

function partie() {
  const d = etatInitial(RPG_DECKS_PRECONSTRUITS[0].cardIds, RPG_DECKS_PRECONSTRUITS[1].cardIds, 123);
  return d;
}

test('l’absence de zone et les annonces restent cohérentes après retournement', () => {
  assert.equal(rpgPvpZoneArbitre(null, 'sorcier'), null);
  const d = partie();
  d.annonce = { cote: 'sorcier', carteId: 'tempete-de-sable', zone: { forme: 'rangee', camp: 'joueur', ligne: 'front' } };
  const avant = structuredClone(d);
  const vue = rpgPvpVue(d, 'sorcier');
  assert.equal(vue.annonce.cote, 'joueur');
  assert.equal(vue.annonce.zone.camp, 'sorcier');
  assert.equal(vue.annonce.zone.ligne, 'front');
  assert.deepEqual(d, avant);
});

test('sorts et capacités envoient tous deux une zone convertie à l’arbitre', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /zone: rpgPvpZoneArbitre\(zone, pvp\?\.siege\)/);
  assert.match(page, /const zoneArbitre = rpgPvpZoneArbitre\(zone, pvp\?\.siege\)/);
});
