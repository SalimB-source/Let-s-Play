import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { cardById } from '../src/games/rpgCards.js';

test('survol textuel pour toutes les cartes, fiches toujours illustrées', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const render = (props) => new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, props))).window.document;
    for (const id of ['jarl-au-marteau-de-guerre', 'scalde-des-runes', 'trait-de-braise', 'sabre-maudit', 'source-de-bimini']) {
      const carte = cardById(id);
      const rapide = render({ carte });
      assert.ok(rapide.querySelector('.rpg-hover-card-preview--texte-seul'), id);
      assert.equal(rapide.querySelector('.rpg-hover-card-preview__face'), null, id);
      assert.equal(rapide.querySelector('.rpg-hover-card-preview__name').textContent, carte.name);
      assert.ok(rapide.querySelector('.rpg-hover-card-preview__color').textContent.trim(), id);
      if (carte.cost != null) assert.match(rapide.querySelector('.rpg-hover-card-preview__chiffres').textContent, new RegExp(`Coût ${carte.cost}`));
      for (const variante of ['catalogue', 'appui-long', 'annonce', 'graveyard']) {
        const fiche = render({ carte, variante });
        assert.ok(fiche.querySelector('.rpg-hover-card-preview__face > img'), `${id} ${variante}`);
        assert.equal(fiche.querySelector('.rpg-hover-card-preview--texte-seul'), null);
      }
    }
    const carte = cardById('jarl-au-marteau-de-guerre');
    const normal = render({ carte });
    assert.match(normal.querySelector('.rpg-hover-card-preview__chiffres').textContent, /Coût 5.*ATQ 3.*DÉF 5/);
    const furie = render({ carte, furieDeclenchee: true, entite: { atk: 8, pv: 2 }, armes: [cardById('sabre-maudit')], prisonniere: cardById('scalde-des-runes') });
    assert.equal(furie.querySelector('.rpg-hover-card-preview__face'), null);
    assert.match(furie.querySelector('.rpg-hover-card-preview__chiffres').textContent, /Coût 5.*ATQ 8.*DÉF 2/);
    assert.match(furie.querySelector('.rpg-hover-card-preview__furie').textContent, /Furie déclenchée — 8\/2/);
    assert.ok(furie.querySelector('[data-arme-equipee="sabre-maudit"] img'));
    assert.ok(furie.querySelector('[data-creature-en-cale="scalde-des-runes"] img'));
    const activation = render({ carte: cardById('scalde-des-runes'), entite: { malInvocation: true } });
    assert.ok(activation.querySelector('.rpg-hover-card-preview__activation'));
    assert.match(activation.querySelector('.rpg-activation-description__etat').textContent, /prochain tour/);
  } finally { await vite.close(); }
});
