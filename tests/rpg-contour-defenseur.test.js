import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('un seul trait suit le pourtour, y compris lorsque la carte change de largeur', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const keys = ['window', 'document', 'ResizeObserver', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  let notification, observer;
  class ResizeMock { constructor(cb) { notification = cb; observer = this; } observe(element) { this.element = element; } disconnect() { this.disconnected = true; } }
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, ResizeObserver: ResizeMock, IS_REACT_ACT_ENVIRONMENT: true });
  let largeur = 100, hauteur = 125;
  Object.defineProperty(dom.window.HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => largeur });
  Object.defineProperty(dom.window.HTMLElement.prototype, 'clientHeight', { configurable: true, get: () => hauteur });
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Contour } = await server.ssrLoadModule('/src/games/RpgContourDefenseur.jsx');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('button', null, React.createElement(Contour))));
    const svg = document.querySelector('[data-contour-defenseur]');
    assert.equal(svg.querySelectorAll('rect').length, 1);
    assert.equal(svg.querySelector('rect').getAttribute('pathLength'), '100');
    assert.equal(svg.getAttribute('viewBox'), '0 0 100 125');
    largeur = 245; hauteur = 120; await act(async () => notification());
    assert.equal(svg.getAttribute('viewBox'), '0 0 245 120');
    assert.equal(Number(svg.querySelector('rect').getAttribute('width')), 241.4);
    const css = await readFile(new URL('../src/games/rpg-contour-defenseur.css', import.meta.url), 'utf8');
    assert.match(css, /stroke-dasharray:\s*18\s+82/);
    assert.match(css, /prefers-reduced-motion: reduce/);
    await act(async () => root.unmount()); root = null;
    assert.equal(observer.disconnected, true);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
