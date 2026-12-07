import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('les fiches montrent les petites arrivées et le Javelot sans effet activé', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RpgActivationDescription } = await vite.ssrLoadModule('/src/games/RpgActivationDescription.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { cardArt } = await vite.ssrLoadModule('/src/games/rpgCardArt.js');
    for (const variante of ['catalogue', 'appui-long', 'graveyard']) {
      for (const [id, regle] of [
        ['cuirasse-de-sel', /À l’arrivée.*soigne son porteur de 1 PV/],
        ['takouba-de-tin-hinan', /À la mort du porteur.*gagnez 1 or/],
        ['lunette-du-guetteur', /À l’arrivée.*piochez puis défaussez une carte/],
        ['javelot-du-beffroi', /Le porteur gagne \+2\/\+0/],
      ]) {
        const carte = cardById(id);
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, variante })));
        try {
          const doc = dom.window.document;
          assert.match(doc.body.textContent, regle, `${id} (${variante})`);
          if (id === 'javelot-du-beffroi') {
            assert.equal(doc.querySelector('.rpg-activation-description'), null);
            assert.doesNotMatch(doc.body.textContent, /Lancer du beffroi|Une fois par créature|inflige 1 dégât/);
            assert.match(doc.querySelector('img').src, /javelot-du-beffroi\.jpg\?v=javelot-beffroi-abstrait-v3/);
          }
        } finally { dom.window.close(); }
      }
    }
    assert.equal(renderToStaticMarkup(React.createElement(RpgActivationDescription, { carte: cardById('javelot-du-beffroi') })), '');
    assert.match(cardArt('javelot-du-beffroi'), /javelot-beffroi-abstrait-v3/);
  } finally { await vite.close(); }
});
