import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const id of ['bab-el', 'monde-sauvage']) {
  test(`miniature ${id} : diorama WebP dédié, léger et au format 16:10`, () => {
    const image = readFileSync(new URL(`../public/sablier-conquete/destinations/${id}.webp`, import.meta.url));
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 16), 'WEBPVP8 ');
    assert.deepEqual([image.readUInt16LE(26) & 0x3fff, image.readUInt16LE(28) & 0x3fff], [960, 600]);
    assert.ok(image.length > 10000 && image.length < 120000, 'moins de 120 ko par miniature');
    const fond = readFileSync(new URL(`../public/sablier-conquete/${id === 'bab-el' ? 'carte-bab-el.webp' : 'carte-monde-sauvage-4k.webp'}`, import.meta.url));
    assert.equal(image.equals(fond), false, 'ce n’est pas une copie du fond de l’atlas');
  });
}

test('les miniatures affichent la progression réelle et les trois états de destination', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Choix } = await vite.ssrLoadModule('/src/games/RpgConqueteChoixCarte.jsx');
    const bilan = { terminees: 1, etages: 3, totalEtages: 12, tours: Array.from({ length: 4 }, (_, i) => ({ tour: { id: `tour-${i}` }, terminee: i === 2 })) };
    for (const [terminees, etages, etat] of [[0, 0, 'À explorer'], [1, 3, 'En cours'], [4, 12, 'Conquis']]) {
      const html = renderToStaticMarkup(React.createElement(Choix, {
        bilanBabEl: bilan, bilanMondeSauvage: { ...bilan, terminees, etages }, onChoisir() {}, onRetour() {},
      }));
      const dom = new JSDOM(html);
      try {
        const bab = dom.window.document.querySelector('[data-choisir-carte="bab-el"]');
        const sauvage = dom.window.document.querySelector('[data-choisir-carte="monde-sauvage"]');
        assert.match(bab.querySelector('img').src, /destinations\/bab-el.webp\?v=dioramas-v1$/);
        assert.match(sauvage.querySelector('img').src, /destinations\/monde-sauvage.webp\?v=dioramas-v1$/);
        assert.equal(bab.querySelector('img').alt, '', 'décor : le bouton porte déjà le nom du monde');
        assert.equal(bab.querySelector('.rpg-conquete-choix__numero').textContent, 'MONDE 01');
        assert.equal(sauvage.querySelector('.rpg-conquete-choix__numero').textContent, 'MONDE 02');
        assert.equal(sauvage.querySelector('.rpg-conquete-choix__statut').textContent, etat);
        assert.equal(bab.querySelectorAll('.rpg-conquete-choix__jalons > i').length, 4);
        assert.deepEqual([...bab.querySelectorAll('.rpg-conquete-choix__jalons > i')].map(el => el.classList.contains('is-conquis')), [false, false, true, false], 'chaque jalon suit sa tour, pas seulement le total');
        assert.match(bab.querySelector('.rpg-conquete-choix__progression').textContent, /1 \/ 4 tours conquises · 3 \/ 12 étages/);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
