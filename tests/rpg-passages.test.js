import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { approcherTour, cadreApproche, prendreEnMain, sensDuPassage } from '../src/games/rpgPassages.js';

test('passages : le nouvel écran vient du côté de son onglet', () => {
  assert.equal(sensDuPassage('decks', 'catalogue'), 1);
  assert.equal(sensDuPassage('profil', 'souk'), -1);
  assert.equal(sensDuPassage('jouer', 'tours'), 0, 'la carte n’est pas un onglet');
});

test('approche : l’entrée de la tour arrive au milieu de la fenêtre', () => {
  const rect = { left: 100, top: 50, width: 40, height: 48 };
  const { x, y, echelle } = cadreApproche(rect, 844, 390);
  assert.equal(rect.left + rect.width / 2 + x, 422);
  assert.ok(Math.abs(rect.top + rect.height * .78 + y - 390 * .54) < .001);
  assert.ok(echelle >= 2.5 && echelle <= 9);
});

test('sans animation possible, la tour s’ouvre tout de suite ; incliner la carte ne ferme pas sa fiche', (t) => {
  const dom = new JSDOM(`<div id="fiche"><div class="rpg-hover-card-preview"><div class="rpg-hover-card-preview__empile"><div class="rpg-hover-card-preview__face"></div></div></div></div>`);
  const avant = { window: globalThis.window, document: globalThis.document };
  Object.assign(globalThis, { window: dom.window, document: dom.window.document });
  t.after(() => { Object.assign(globalThis, avant); dom.window.close(); });
  let ouvertures = 0;
  approcherTour('tour-des-listes', () => { ouvertures += 1; });
  assert.equal(ouvertures, 1);

  const fiche = dom.window.document.getElementById('fiche');
  const carte = fiche.querySelector('.rpg-hover-card-preview__empile');
  let fermetures = 0;
  fiche.addEventListener('click', () => { fermetures += 1; });
  const poser = prendreEnMain(fiche, 'x', 'mythique');
  assert.equal(carte.querySelector('.rpg-reflet').dataset.rarete, 'mythique');
  const geste = (type, x) => carte.dispatchEvent(new dom.window.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: 0 }));
  geste('pointerdown', 0); geste('pointermove', 30); geste('pointerup', 30); geste('click', 30);
  assert.equal(fermetures, 0, 'le clic qui suit un glissement est avalé');
  geste('pointerdown', 0); geste('pointerup', 0); geste('click', 0);
  assert.equal(fermetures, 1, 'un simple toucher ferme toujours');
  poser();
  assert.equal(fiche.querySelector('.rpg-reflet'), null);
  assert.equal(carte.classList.contains('is-en-main'), false);
});
