import test from 'node:test';
import assert from 'node:assert/strict';
import { animationsSortsZone } from '../src/games/rpgSortZoneAnimation.js';
import { rpgNouveauDuel, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
const positions = ['joueur', 'sorcier'].flatMap((camp, ci) => Array.from({ length: 8 }, (_, index) => ({ camp, index,
  left: index % 4 * 100, top: ci * 300 + Math.floor(index / 4) * 100, width: 90, height: 90 })));
const event = (zone, carteId = 'tempete-de-sable') => ({ id: 1, type: 'sort-zone', carteId, zone });
test('la vague suit les trois cases de la rangée, y compris les cases vides', () => {
  const vagues = animationsSortsZone([event({ forme: 'rangee3', camp: 'sorcier', ligne: 'front', colonne: 1 })], positions);
  assert.equal(vagues.length, 1);
  assert.deepEqual([vagues[0].x, vagues[0].width, vagues[0].height], [100, 290, 90]);
});
test('la colonne traverse les deux camps sans recouvrir les colonnes voisines', () => {
  const vagues = animationsSortsZone([event({ forme: 'colonne', colonne: 2 }, 'tempete-de-foudre-et-de-givre')], positions);
  assert.equal(vagues.length, 2);
  for (const vague of vagues) { assert.equal(vague.element, 'foudre'); assert.equal(vague.x, 200); assert.equal(vague.width, 90); assert.equal(vague.height, 190); }
});
test('le carré occupe quatre cases et utilise la couleur du sort', () => {
  const [vague] = animationsSortsZone([event({ forme: 'carre', camp: 'joueur', colonne: 1 }, 'nuage-de-cendres')], positions);
  assert.equal(vague.element, 'braise'); assert.equal(vague.width, 190); assert.equal(vague.height, 190);
});
test('pas de vague sans mesure, pour un événement étranger ou en animation réduite', () => {
  const a = event({ forme: 'colonne', colonne: 0 });
  assert.deepEqual(animationsSortsZone([a], []), []);
  assert.deepEqual(animationsSortsZone([a], positions, true), []);
  assert.deepEqual(animationsSortsZone([{ ...a, type: 'attaque-ratee' }], positions), []);
});
for (const cote of ['joueur', 'sorcier']) test(`${cote} : un sort résolu émet une seule zone sérialisable, correctement inversée en PvP`, () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, modeMana: 'essai', pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d[cote], { or: 100, main: ['tempete-de-sable'], manaChoixEnAttente: false });
  const zone = { forme: 'rangee3', camp: cote, ligne: 'front', colonne: 1 };
  assert.ok(rpgLancerMagie(d, cote, 'tempete-de-sable', null, null, { zone }).ok);
  const evenements = d.combatAnimations.filter(a => a.type === 'sort-zone');
  assert.equal(evenements.length, 1); assert.deepEqual(evenements[0].zone, zone);
  const vue = rpgPvpVue(JSON.parse(JSON.stringify(d)), cote);
  assert.equal(vue.combatAnimations.find(a => a.type === 'sort-zone').zone.camp, 'joueur');
});
