import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { iconeTypeDe, entiteIconeType, procElementDistance } from '../src/games/rpgCartesIconeType.js';
import { porteeDe, RPG_PORTEE_MELEE } from '../src/games/rpgPortees.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';

test('Manticore : mêlée sans emblème de tir, Poison et Défenseur conservés', () => {
  const carte = cardById('manticore-des-dunes');
  assert.ok(!carte.distance);
  assert.deepEqual([carte.cost, carte.atk, carte.def], [6, 3, 6]);
  assert.equal(carte.defenseur, true);
  assert.deepEqual(carte.poison, { degats: 1, tours: 2 });
  assert.equal(porteeDe(carte), RPG_PORTEE_MELEE);
  assert.equal(iconeTypeDe(carte), null);
  assert.equal(entiteIconeType({ carteId: carte.id }), null);
  assert.equal(procElementDistance(carte), null);
});

for (const cote of ['joueur', 'sorcier']) test(`${cote} : la Manticore invoquée reste de mêlée`, () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d[cote], { or: 50, main: ['gerboise-des-ruines', 'manticore-des-dunes'], manaChoixEnAttente: false });
  const offrande = rpgJouerCreature(d, cote, 'gerboise-des-ruines');
  assert.ok(offrande.ok, JSON.stringify(offrande));
  const resultat = rpgJouerCreature(d, cote, 'manticore-des-dunes', null, { sacrificeId: offrande.entite.id });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.ok(!resultat.entite.distance);
  assert.equal(porteeDe(resultat.entite), RPG_PORTEE_MELEE);
  assert.equal(resultat.entite.defenseur, true);
  assert.deepEqual(cardById(resultat.entite.carteId).poison, { degats: 1, tours: 2 });
});

test('Tislit et Takouba : nouvelles peintures livrées avec révisions de cache propres', () => {
  for (const [id, revision] of [['tislit-des-aures', 'tislit-tir-fleche-v1'], ['takouba-des-pistes', 'takouba-sabre-brumes-v1']]) {
    assert.ok(cardArt(id).endsWith(`/cards/${id}.jpg?v=${revision}`));
    const image = readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));
    assert.ok(image.length > 10000 && image.length < 260 * 1024);
    assert.equal(image.readUInt16BE(0), 0xffd8);
    let dimensions;
    for (let i = 2; i + 9 < image.length;) {
      if (image[i] !== 0xff) { i++; continue; }
      const marqueur = image[i + 1];
      if (marqueur >= 0xc0 && marqueur <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marqueur)) {
        dimensions = [image.readUInt16BE(i + 7), image.readUInt16BE(i + 5)]; break;
      }
      i += 2 + image.readUInt16BE(i + 2);
    }
    assert.deepEqual(dimensions, [768, 960]);
  }
  const tislit = cardById('tislit-des-aures');
  assert.equal(tislit.distance, true);
  assert.deepEqual([tislit.cost, tislit.atk, tislit.def], [1, 1, 1]);
  const takouba = cardById('takouba-des-pistes');
  assert.equal(takouba.porteeArme, 'melee');
  assert.deepEqual(takouba.bonus, { atk: 2, def: 1 });
  assert.deepEqual(takouba.donne, { infiltration: true });
});
