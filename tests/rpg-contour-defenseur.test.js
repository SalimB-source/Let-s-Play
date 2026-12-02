import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('un contour marron continu et fixe entoure toute la carte sans bloquer les clics', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const keys = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  let clics = 0;
  try {
    const { default: Contour } = await server.ssrLoadModule('/src/games/RpgContourDefenseur.jsx');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('button', { onClick: () => clics++ }, React.createElement(Contour))));
    const contour = document.querySelector('[data-contour-defenseur]');
    assert.equal(contour.getAttribute('aria-hidden'), 'true');
    assert.equal(contour.children.length, 1);
    const trait = contour.querySelector('.rpg-contour-defenseur__courant');
    assert.equal(trait.tagName.toLowerCase(), 'rect');
    for (const [attribut, valeur] of Object.entries({ x: '1', y: '1', width: '98', height: '98' })) {
      assert.equal(trait.getAttribute(attribut), valeur, 'le rectangle couvre les quatre côtés');
    }
    assert.equal(trait.getAttribute('vector-effect'), 'non-scaling-stroke');
    const css = await readFile(new URL('../src/games/rpg-contour-defenseur.css', import.meta.url), 'utf8');
    assert.match(css, /stroke:\s*#8b5a2b/);
    assert.match(css, /stroke-dasharray:\s*none/);
    assert.match(css, /animation:\s*none/);
    assert.doesNotMatch(css, /@keyframes|stroke-dashoffset|drop-shadow|infinite/);
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    for (const classe of ['', 'is-reduced']) {
      document.body.className = classe;
      const rendu = dom.window.getComputedStyle(trait);
      assert.equal(rendu.stroke, 'rgb(139, 90, 43)');
      assert.equal(rendu.strokeDasharray, 'none');
      assert.equal(rendu.animation, 'none');
      assert.equal(dom.window.getComputedStyle(contour).pointerEvents, 'none');
    }
    await act(async () => document.querySelector('button').click());
    assert.equal(clics, 1, 'la carte reste cliquable');
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
