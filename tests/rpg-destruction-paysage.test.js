import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { readFile } from 'node:fs/promises';

test('le fantôme garde la face exacte de la créature : deux ou trois cases, Furie, alternative et repli', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { TableCard, FantomeCarteDetruite } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardArtSurTable, definirIllustrationsAffichees } = await server.ssrLoadModule('/src/games/rpgCardArt.js');
    const cas = [
      { carteId: 'jarl-au-marteau-de-guerre', largeur: 2, chemin: /landscape\/plein\/jarl-au-marteau-de-guerre\.jpg/, prolonge: true },
      { carteId: 'orochi', largeur: 3, chemin: /landscape\/plein\/orochi\.jpg/, prolonge: true },
      { carteId: 'jarl-au-marteau-de-guerre', largeur: 2, furieDeclenchee: true, chemin: /landscape\/plein\/jarl-au-marteau-de-guerre-furie\.jpg/, prolonge: true },
      { carteId: 'susanoo', largeur: 2, furieDeclenchee: true, chemin: /cards\/susanoo-furie\.jpg/, prolonge: false },
      { carteId: 'chien-du-guet', largeur: 1, chemin: /cards\/chien-du-guet\.jpg/, prolonge: false },
      { carteId: 'orochi', largeur: 3, alternative: true, chemin: /landscape\/plein\/alt\/orochi\.jpg/, prolonge: true },
    ];
    for (const c of cas) {
      definirIllustrationsAffichees(c.alternative ? [c.carteId] : []);
      const entite = { id: 'test', carteId: c.carteId, name: 'Test', atk: 3, def: 5, pv: 5, pvMax: 5, emplacement: 0, largeurCases: c.largeur, ready: true, furieDeclenchee: c.furieDeclenchee };
      const faceTable = cardArtSurTable(entite, c.largeur);
      assert.match(faceTable.src, c.chemin);
      assert.equal(faceTable.prolonge, c.prolonge);
      const carte = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote: 'joueur', caseEssai: 1, onClick() {} }))).window.document;
      const source = carte.querySelector('.rpg-card__img:not(.rpg-card__img--paysage-fond)').getAttribute('src');
      assert.equal(source, faceTable.src, 'la face du relevé est bien celle de la carte vivante');
      // Changer la sélection après le relevé ne change pas l'image du fantôme.
      definirIllustrationsAffichees([]);
      for (const special of [{}, { bruleeParBraise: true }, { capteurId: 'capteur', abordage: { dx: 50, dy: 20 } }, { impactCombat: true }]) {
        const html = renderToStaticMarkup(React.createElement(FantomeCarteDetruite, { effet: { entityId: 'test', cardId: c.carteId, name: 'Test', width: 200, height: 120, left: 0, top: 0, faceTable, ...special } }));
        const fantome = new JSDOM(html).window.document;
        const art = fantome.querySelector('.rpg-card-destruction-fx__art');
        assert.equal(art.getAttribute('src'), source);
        assert.equal(art.classList.contains('is-paysage'), c.largeur > 1);
        assert.equal(art.classList.contains('is-prolonge'), c.prolonge);
        assert.equal(Boolean(fantome.querySelector('.rpg-card-destruction-fx__fond')), c.largeur > 1);
      }
    }
    const css = await readFile(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
    assert.match(css, /\.rpg-card-destruction-fx > \.rpg-card-destruction-fx__art\.is-paysage \{ object-fit: contain; \}/);
    assert.match(css, /\.rpg-card-destruction-fx > \.rpg-card-destruction-fx__art\.is-prolonge \{ object-fit: cover; \}/);
    assert.doesNotMatch(css, /rpg-card-destruction-fx__(?:art|fond)[^}]*object-fit: fill/);
  } finally { await server.close(); }
});
