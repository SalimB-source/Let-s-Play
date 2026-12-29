import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { cardArt, cardArtEntite, cardArtSurTable, CARD_ART_LARGEUR, CARD_ART_HAUTEUR } from '../src/games/rpgCardArt.js';

const id = 'professeure-du-temps';
const image = new URL(`../public/cards/${id}.jpg`, import.meta.url);
const chemin = `/cards/${id}.jpg?v=professeure-sorciere-v1`;

test('la Professeure possède une illustration locale dédiée et versionnée', () => {
  const c = cardById(id);
  assert.equal(c.art, id);
  assert.equal(cardArt(id), chemin);
  assert.equal(cardArt(c), chemin);
  assert.ok(statSync(image).size > 10_000);
  assert.ok(statSync(image).size < 260 * 1024);
});

test('la même illustration est utilisée sur la table classique et en Conquête', () => {
  const e = { id: 'professeure-test', carteId: id, pv: 3, pvMax: 3, atk: 2 };
  assert.equal(cardArtEntite(e), chemin);
  assert.equal(cardArtSurTable(e, 1).src, chemin);
  assert.equal(cardArtSurTable(e, 2).src, chemin);
});

test('le JPEG livré respecte les dimensions de carte 768 × 960', () => {
  const b = readFileSync(image);
  assert.equal(b.readUInt16BE(0), 0xffd8);
  let dimensions;
  for (let offset = 2; offset + 9 < b.length;) {
    assert.equal(b[offset], 0xff);
    const balise = b[offset + 1];
    if (balise >= 0xc0 && balise <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(balise)) {
      dimensions = [b.readUInt16BE(offset + 7), b.readUInt16BE(offset + 5)];
      break;
    }
    offset += 2 + b.readUInt16BE(offset + 2);
  }
  assert.deepEqual(dimensions, [CARD_ART_LARGEUR, CARD_ART_HAUTEUR]);
});

test('le catalogue et les cartes des deux plateaux rendent le nouveau portrait', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById: carteSSR } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const entite = { id: 'professeure-test', carteId: id, name: 'Professeure du Temps', pv: 3, pvMax: 3, atk: 2, ready: true };
    const vues = [
      React.createElement(HoverCardPreview, { carte: carteSSR(id), variante: 'catalogue' }),
      React.createElement(TableCard, { entite, cote: 'joueur' }),
      React.createElement(TableCard, { entite, cote: 'joueur', moba: { className: 'moba__slot' } }),
    ];
    for (const vue of vues) {
      const dom = new JSDOM(renderToStaticMarkup(vue));
      try {
        assert.ok([...dom.window.document.images].some(img => img.getAttribute('src')?.endsWith(chemin)));
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
