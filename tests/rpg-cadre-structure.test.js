import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_STRUCTURE_NIVEAU_BRILLANT, cadreStructure } from '../src/games/rpgCadreStructure.js';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';

const NIVEAUX = [1, 2, 3, 4, 5, 6];
const css = readFileSync(new URL('../src/games/rpg-structures-niveaux.css', import.meta.url), 'utf8');

test('chaque niveau a son cadre, dans la couleur de la Structure', () => {
  for (const carte of RPG_STRUCTURES) {
    assert.equal(new Set(NIVEAUX.map((niveau) => cadreStructure(carte, niveau).cadre)).size, 6, carte.id);
  }
  assert.equal(new Set(RPG_STRUCTURES.map((carte) => cadreStructure(carte, 6).cadre)).size, new Set(RPG_STRUCTURES.map(({ element }) => element)).size);
  assert.equal(cadreStructure(RPG_STRUCTURES[0], 3), cadreStructure({ ...RPG_STRUCTURES[0] }, 3), 'un même dessin est partagé');
  const xml = new new JSDOM().window.DOMParser();
  for (const niveau of NIVEAUX) for (const dessin of Object.values(cadreStructure(RPG_STRUCTURES[0], niveau)).filter(Boolean)) {
    const doc = xml.parseFromString(decodeURIComponent(dessin.slice(dessin.indexOf(',') + 1, -2)), 'image/svg+xml');
    assert.equal(doc.querySelector('parsererror'), null, `NIV.${niveau}`);
    assert.doesNotMatch(dessin, /NaN|undefined/);
  }
});

test('le reflet des mythiques passe sur la Structure posée et agrandie dès le NIV.4', async () => {
  assert.equal(RPG_STRUCTURE_NIVEAU_BRILLANT, 4);
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { HoverCardPreview, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const carte = RPG_STRUCTURES[0];
    const rendu = (composant, props) => new JSDOM(renderToStaticMarkup(React.createElement(composant, props))).window.document;
    for (const niveau of NIVEAUX) {
      const entite = { id: 's', carteId: carte.id, name: carte.name, atk: 0, pv: 5, pvMax: 5, armes: [], niveauStructure: niveau };
      const cadre = rendu(TableCard, { cote: 'joueur', entite }).querySelector('.rpg-site-cube > .rpg-structure-cadre');
      assert.equal(cadre.dataset.niveau, String(niveau));
      assert.equal(Boolean(cadre.querySelector('.rpg-face-moderne__reflet')), niveau >= 4, `table NIV.${niveau}`);
      const face = rendu(HoverCardPreview, { carte, entite, variante: 'catalogue' }).querySelector('.rpg-hover-card-preview__face > .rpg-face-moderne');
      assert.equal(face.dataset.chrome === 'true', niveau >= 4, `aperçu NIV.${niveau}`);
    }
    assert.equal(rendu(HoverCardPreview, { carte, variante: 'catalogue' }).querySelector('.rpg-face-moderne').dataset.chrome, undefined);
  } finally { await vite.close(); }
});

test('en mouvement réduit, le cadre apparaît sans animation', () => {
  assert.match(css, /\.rpg-battle\.is-reduced \.rpg-structure-cadre \{ animation: none; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*[^{]*\.rpg-structure-cadre \{ animation: none; \}/);
});
