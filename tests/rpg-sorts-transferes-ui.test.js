import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('Conquête : les sorcelleries peuvent être retirées puis réajoutées, contrairement aux magies rapides', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  dom.window.HTMLElement.prototype.attachEvent = () => {};
  dom.window.HTMLElement.prototype.detachEvent = () => {};
  const oldWindow = globalThis.window, oldDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Editor } = await server.ssrLoadModule('/src/games/RpgMobaDeckEditor.jsx');
    const { RPG_DECKS_THEMATIQUES } = await server.ssrLoadModule('/src/games/rpgDecksThematiques.js');
    const { RPG_MAGIE_CARDS, RPG_SORTS_TRANSFERES } = {
      ...await server.ssrLoadModule('/src/games/rpgCards.js'),
      ...await server.ssrLoadModule('/src/games/rpgSortsTransferes.js'),
    };
    const { cardById } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const deck = { ...RPG_DECKS_THEMATIQUES[0], cardIds: [...RPG_DECKS_THEMATIQUES[0].cardIds] };
    deck.cardIds[0] = 'rapport-du-greffier';
    let sauvegarde;
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Editor, { deck, joueur: 'Vous', onCancel() {}, onSave(d) { sauvegarde = d; } })));
    const summary = () => document.querySelector('.moba__editor-summary').textContent;
    const bouton = (action, nom) => document.querySelector(`[aria-label="${action} ${nom}"]`);
    assert.match(summary(), /Deck valide/);
    assert.doesNotMatch(summary(), /remplacez/i);
    const ligne = bouton('Retirer', 'Rapport du greffier').closest('.moba__editor-card');
    assert.match(ligne.textContent, /Sorcellerie : se joue uniquement pendant votre tour/);
    await act(async () => bouton('Retirer', 'Rapport du greffier').click());
    assert.match(summary(), /29 \/ 30/);
    for (const carte of RPG_MAGIE_CARDS) assert.ok(bouton('Ajouter', carte.name) && !bouton('Ajouter', carte.name).disabled, carte.id);
    for (const id of RPG_SORTS_TRANSFERES) assert.equal(bouton('Ajouter', cardById(id).name), null, id);
    await act(async () => bouton('Ajouter', 'Rapport du greffier').click());
    assert.match(summary(), /Deck valide/);
    const utiliser = [...document.querySelectorAll('button')].find(b => b.textContent.startsWith('Utiliser ce deck'));
    assert.equal(utiliser.disabled, false);
    await act(async () => utiliser.click());
    assert.deepEqual([...sauvegarde.cardIds].sort(), [...deck.cardIds].sort());

    // Une magie rapide présente dans une sauvegarde reste retirable, mais pas réintroduite.
    const ancien = { ...deck, cardIds: ['rempart-de-dunes', ...deck.cardIds.slice(1)] };
    await act(async () => root.render(React.createElement(Editor, { key: 'ancien', deck: ancien, joueur: 'Vous', onCancel() {}, onSave() {} })));
    assert.ok(bouton('Ajouter', 'Rempart de dunes').disabled);
    assert.ok(!bouton('Retirer', 'Rempart de dunes').disabled);
    assert.match(summary(), /capacité de créature.*remplacez/i);
    await act(async () => bouton('Retirer', 'Rempart de dunes').click());
    assert.equal(bouton('Ajouter', 'Rempart de dunes'), null);
    assert.match(summary(), /29 \/ 30/);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = oldWindow; globalThis.document = oldDocument;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
