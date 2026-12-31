import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const camp of ['joueur', 'ennemi']) test(`coup final sur ${camp} : zoom conservé, aucune charge de la créature`, async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<div id="table"><div id="creature" class="rpg-card" data-entity-id="attaquant"></div><div id="hote"></div></div>', { url: 'https://example.test' });
  const anciens = Object.fromEntries(['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'].map(cle => [cle, globalThis[cle]]));
  let root;
  try {
    globalThis.window = dom.window;
    globalThis.document = dom.window.document;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const { default: CoupFinal } = await vite.ssrLoadModule('/src/games/RpgCoupFinal.jsx');
    const table = document.querySelector('#table');
    const creature = document.querySelector('#creature');
    const avatar = document.createElement('span');
    const cadre = { left: 0, top: 0, width: 500, height: 600 };
    table.getBoundingClientRect = () => cadre;
    avatar.getBoundingClientRect = () => ({ left: 200, top: 20, width: 80, height: 80 });
    const selectionner = table.querySelector.bind(table);
    table.querySelector = selecteur => selecteur.includes(`.rpg-wizard-plate--${camp}`) ? avatar : selectionner(selecteur);
    table.style.transformOrigin = '50% 50%';
    const animations = [];
    let annulee = false;
    table.getAnimations = () => [];
    table.animate = (pas, options) => { animations.push({ pas, options }); return { cancel() { annulee = true; } }; };
    creature.animate = () => assert.fail('la créature ne doit plus charger l’avatar');
    root = createRoot(document.querySelector('#hote'));
    // Même un ancien appel contenant sourceId ne doit plus déplacer la carte.
    await act(async () => root.render(React.createElement(CoupFinal, {
      coup: { token: `final-${camp}`, camp, sourceId: 'attaquant' }, surfaceRef: { current: table },
    })));
    assert.equal(animations.length, 1, 'seul le zoom de la table est lancé');
    assert.equal(animations[0].pas[0].scale, 1);
    assert.ok(animations[0].pas.some(pas => pas.scale > 1));
    assert.equal(animations[0].pas.at(-1).scale, 1);
    assert.equal(creature.style.zIndex, '');
    assert.equal(table.style.zIndex, '');
    assert.ok(table.querySelector(`canvas.rpg-coup-final[data-camp="${camp}"]`));
    await act(async () => root.unmount());
    root = null;
    assert.equal(annulee, true);
    assert.equal(table.style.transformOrigin, '50% 50%');
  } finally {
    if (root) await act(async () => root.unmount());
    for (const [cle, valeur] of Object.entries(anciens)) {
      if (valeur === undefined) delete globalThis[cle];
      else globalThis[cle] = valeur;
    }
    dom.window.close();
    await vite.close();
  }
});
