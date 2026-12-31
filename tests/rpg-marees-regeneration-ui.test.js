import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('Régénération et Furie mutante restent lisibles sur la table et dans l’aperçu', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { TableCard } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { PastillesCarte } = await server.ssrLoadModule('/src/games/effetIcons.jsx');
    const { cardById } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const carte = cardById('serpent-des-tempetes');
    const entite = { id: 'serpent', carteId: carte.id, name: carte.name, atk: 5, def: 6, pv: 6, pvMax: 6,
      furieDeclenchee: false, overkill: true };
    root = createRoot(document.getElementById('root'));
    const render = () => act(async () => root.render(React.createElement('div', { className: 'rpg-battle is-reduced' },
      React.createElement(TableCard, { entite, cote: 'joueur', onClick() {} }),
      React.createElement('section', { id: 'apercu' }, React.createElement(PastillesCarte, { carte })))));
    await render();
    let table = document.querySelector('button.rpg-card');
    assert.match(table.getAttribute('aria-label'), /Régénération.*1 PV.*début de son tour.*sans dépasser/);
    assert.ok(table.querySelector('[data-symbole="i-soin"]'), 'pierre de soin sur la table');
    assert.ok(document.querySelector('#apercu [data-symbole="i-soin"]'), 'même pierre dans l’aperçu');
    assert.match(document.querySelector('#apercu').textContent, /Régénération/);
    assert.match(table.querySelector('.rpg-card__img').src, /serpent-des-tempetes\.jpg\?v=/);

    Object.assign(entite, { pv: 5, def: 5, atk: 7, furieDeclenchee: true });
    await render();
    table = document.querySelector('button.rpg-card');
    assert.match(table.querySelector('.rpg-card__img').src, /serpent-des-tempetes-furie\.jpg\?v=marees-furie-mutante-v1$/);

    Object.assign(entite, { pv: 6, def: 6, atk: 5, furieDeclenchee: false });
    await render();
    table = document.querySelector('button.rpg-card');
    assert.match(table.querySelector('.rpg-card__img').src, /serpent-des-tempetes\.jpg\?v=/);
    entite.silence = true;
    await render();
    table = document.querySelector('button.rpg-card');
    assert.doesNotMatch(table.getAttribute('aria-label'), /Régénération/);
    assert.equal(table.querySelector('[data-symbole="i-soin"]'), null);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    globalThis.window = oldWindow; globalThis.document = oldDocument;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
