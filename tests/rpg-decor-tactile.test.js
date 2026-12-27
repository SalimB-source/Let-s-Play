import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dureeTouche, matiereTouchee, pointPeinture, preparerTouche } from '../src/games/rpgDecorTactile.js';
import { RPG_PLATEAUX } from '../src/games/rpgPlateaux.js';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('la couleur peinte sous le doigt décide de la matière', () => {
  assert.equal(matiereTouchee('desert-de-verre', [250, 140, 30]), 'feu');
  assert.equal(matiereTouchee('erg-du-sahara', [196, 146, 92]), 'sable');
  assert.equal(matiereTouchee('erg-du-sahara', [60, 92, 40]), 'feuilles');
  assert.equal(matiereTouchee('ruines-de-tipaza', [30, 110, 140]), 'eau');
  assert.equal(matiereTouchee('village-viking', [205, 214, 228]), 'neige');
  assert.equal(matiereTouchee('galaxie-des-heures', [20, 16, 60]), 'etoiles');
});

test('un filet de lave voisin suffit, mais une teinte étrangère au plateau ne compte pas', () => {
  assert.equal(matiereTouchee('cour-du-fleau', [60, 58, 62]), 'pierre');
  assert.equal(matiereTouchee('cour-du-fleau', [60, 58, 62], [[190, 40, 28]]), 'feu');
  assert.equal(matiereTouchee('fosse-de-l-oubliee', [250, 140, 30]), 'pierre');
  assert.equal(matiereTouchee('plateau-inconnu', [10, 200, 30]), 'pierre');
});

test('chaque plateau du catalogue a sa matière', () => {
  const source = lire('rpgDecorTactile.js');
  for (const { id } of RPG_PLATEAUX) assert.ok(source.includes(`'${id}': [`), id);
});

test('le point touché suit le recadrage « cover » de la peinture', () => {
  const image = { width: 300, height: 200 };
  assert.deepEqual(pointPeinture({ x: 300, y: 100 }, { width: 600, height: 200 }, image), { x: .5, y: .5 });
  assert.equal(pointPeinture({ x: 0, y: 0 }, { width: 600, height: 200 }, image).y, .25);
});

test('une touche est rejouable, et sa traînée plus légère', () => {
  const touche = { id: 4, x: 10, y: 10, matiere: 'sable', couleur: [190, 150, 90] };
  assert.deepEqual(preparerTouche(touche), preparerTouche(touche));
  assert.ok(preparerTouche({ ...touche, trainee: true }).grains.length < preparerTouche(touche).grains.length);
  assert.ok(dureeTouche(preparerTouche(touche)) > 0);
});

test('le calque ne prend aucun geste et se tait en mouvement réduit', () => {
  assert.match(lire('rpg-decor-tactile.css'), /pointer-events: none/);
  const source = lire('RpgDecorTactile.jsx');
  assert.doesNotMatch(source, /preventDefault|stopPropagation|setPointerCapture/);
  assert.match(source, /passive: true/);
  assert.match(lire('RpgDuelPage.jsx'), /<RpgDecorTactile [^>]*actif=\{!rpgAnimationsReduites\(animReduite\)\}/);
});
