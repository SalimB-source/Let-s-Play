import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { rpgOrDuNiveau } from '../src/games/rpgStructuresNiveaux.js';

test('le coffre de la Structure suit son niveau et annonce l’or par tour', async () => {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RpgCoffreStructure } = await vite.ssrLoadModule('/src/games/RpgStructureNiveau.jsx');
    const rendu = (entite) => renderToStaticMarkup(React.createElement(RpgCoffreStructure, { entite }));
    ['ferme', 'peu', 'peu', 'plein', 'plein', 'comble'].forEach((etat, index) => {
      const niveau = index + 1;
      const html = rendu({ carteId: 'echoppe-des-dinars', niveauStructure: niveau });
      assert.ok(html.includes(`coffres/coffre-pieces-${etat}.webp`), `niveau ${niveau}`);
      assert.ok(existsSync(new URL(`../public/coffres/coffre-pieces-${etat}.webp`, import.meta.url)));
      if (niveau === 1) assert.ok(!html.includes('<b>'), 'rien à annoncer au niveau 1');
      else assert.ok(html.includes(`<b>+${rpgOrDuNiveau(niveau)}</b>`));
    });
    assert.equal(rendu({ carteId: 'gardienne-des-portes-de-sable' }), '', 'aucune autre carte n’a de coffre');
  } finally { await vite.close(); }
});
