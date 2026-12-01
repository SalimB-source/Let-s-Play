import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('un seul trait bronze fait un aller-retour sur le haut de la carte', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const keys = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Contour } = await server.ssrLoadModule('/src/games/RpgContourDefenseur.jsx');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('button', null, React.createElement(Contour))));
    const contour = document.querySelector('[data-contour-defenseur]');
    assert.equal(contour.getAttribute('aria-hidden'), 'true');
    assert.equal(contour.children.length, 1);
    assert.ok(contour.firstElementChild.classList.contains('rpg-contour-defenseur__courant'));
    const css = await readFile(new URL('../src/games/rpg-contour-defenseur.css', import.meta.url), 'utf8');
    assert.match(css, /background:\s*#93662f/); // bronze de la pierre Défenseur
    assert.match(css, /animation:\s*rpg-contour-defenseur-aller-retour\s+5s\s+ease-in-out\s+infinite\s+alternate/);
    assert.match(css, /from\s*\{\s*left:\s*0;\s*\}\s*to\s*\{\s*left:\s*72%;/);
    assert.match(css, /pointer-events:\s*none/);
    assert.match(css, /\.is-reduced\s+\.rpg-contour-defenseur__courant\s*\{\s*animation:\s*none/);
    assert.match(css, /prefers-reduced-motion:\s*reduce/);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
