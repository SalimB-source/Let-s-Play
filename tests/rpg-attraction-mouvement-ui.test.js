import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('la carte entière oscille vers le Défenseur, se met en pause et respecte les préférences', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const keys = ['window', 'document', 'MutationObserver', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, MutationObserver: dom.window.MutationObserver, IS_REACT_ACT_ENVIRONMENT: true });
  let mediaListener;
  const media = { matches: false, addEventListener: (_, cb) => { mediaListener = cb; }, removeEventListener: () => { mediaListener = null; } };
  dom.window.matchMedia = () => media;
  const creations = [];
  dom.window.HTMLElement.prototype.animate = function (frames, options) {
    const result = { target: this, frames, options, currentTime: 0, state: 'running',
      pause() { this.state = 'paused'; }, play() { this.state = 'running'; }, cancel() { this.state = 'cancelled'; } };
    creations.push(result); return result;
  };
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { RpgAttractionDefenseur } = await vite.ssrLoadModule('/src/games/RpgAttractionDefenseur.jsx');
    root = createRoot(document.getElementById('root'));
    const rendre = (attraction, pause = false) => act(async () => root.render(
      React.createElement('div', { className: 'rpg-battle' }, React.createElement('button', { className: 'rpg-card' },
        React.createElement(RpgAttractionDefenseur, { attraction, pause })))));
    const attraction = { defenseurId: 'garde', nom: 'Garde', angle: -45 };
    await rendre(attraction);
    const mouvement = creations[0];
    assert.equal(mouvement.target, document.querySelector('button'), 'le bouton entier bouge, pas une flèche');
    assert.deepEqual(mouvement.frames.map(f => f.translate), ['0px 0px', '2.12px -2.12px', '0px 0px']);
    assert.equal(mouvement.options.duration, 3000);
    assert.equal(mouvement.options.iterations, Infinity);
    assert.equal(mouvement.options.composite, 'add');
    await rendre(attraction, true);
    assert.equal(mouvement.state, 'paused', 'flash et effets de combat peuvent mettre en pause');
    await rendre(attraction, false);
    assert.equal(mouvement.state, 'running');
    media.matches = true;
    await act(async () => mediaListener());
    assert.equal(mouvement.state, 'paused'); assert.equal(mouvement.currentTime, 0);
    media.matches = false;
    await act(async () => mediaListener());
    assert.equal(mouvement.state, 'running');
    await act(async () => document.querySelector('.rpg-battle').classList.add('is-reduced'));
    assert.equal(mouvement.state, 'paused', 'le réglage du jeu est également respecté');
    await act(async () => document.querySelector('.rpg-battle').classList.remove('is-reduced'));
    assert.equal(mouvement.state, 'running');
    await rendre({ ...attraction, angle: 90 });
    assert.equal(mouvement.state, 'cancelled');
    assert.equal(creations[1].frames[1].translate, '0px 3px');
    await rendre(null);
    assert.equal(creations[1].state, 'cancelled');
    assert.equal(document.querySelector('[data-attraction-defenseur]'), null);
    assert.equal(mediaListener, null);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
