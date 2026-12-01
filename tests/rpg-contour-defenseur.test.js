import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('un trait bronze raccourci fait le tour complet de la carte', async () => {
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
    const trait = contour.querySelector('.rpg-contour-defenseur__courant');
    assert.equal(trait.tagName.toLowerCase(), 'rect');
    assert.equal(trait.getAttribute('pathLength'), '100');
    assert.equal(trait.getAttribute('vector-effect'), 'non-scaling-stroke');
    const css = await readFile(new URL('../src/games/rpg-contour-defenseur.css', import.meta.url), 'utf8');
    assert.match(css, /stroke:\s*#d7ac68/);
    assert.match(css, /stroke-dasharray:\s*68 32/);
    assert.match(css, /animation:\s*rpg-contour-defenseur-tour\s+5s\s+linear\s+infinite/);
    assert.match(css, /to\s*\{\s*stroke-dashoffset:\s*-100;/);
    assert.match(css, /pointer-events:\s*none/);
    assert.match(css, /\.is-reduced\s+\.rpg-contour-defenseur__courant[\s\S]*?animation:\s*none/);
    assert.match(css, /prefers-reduced-motion:\s*reduce/);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
