import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('structures : règle courte et peinture visibles, sans prix, PV, attaque ni cercles d’éveil', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { default: Board } = await vite.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_STRUCTURES } = await vite.ssrLoadModule('/src/games/rpgStructures.js');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await vite.ssrLoadModule('/src/games/rpgMobaLocal.js');
    for (const fiche of RPG_STRUCTURES) {
      const carte = cardById(fiche.id);
      const deck = Array(30).fill('gardienne-des-portes-de-sable');
      const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
      Object.assign(duel, { tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      duel.joueur.or = 10; duel.joueur.main = [carte.id];
      const pose = rpgMobaJouerCreature(duel, 'joueur', carte.id, 'right', 0);
      assert.ok(pose.ok, JSON.stringify(pose));
      const table = renderToStaticMarkup(React.createElement(TableCard, { entite: pose.entite, cote: 'joueur' }));
      const preview = renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite: pose.entite, variante: 'catalogue' }));
      const board = renderToStaticMarkup(React.createElement(Board, { initialiser: () => duel, rendu: null, onQuitter() {} }));
      const dom = new JSDOM(`<main id="table">${table}</main><main id="preview">${preview}</main><main id="board">${board}</main>`);
      try {
        const doc = dom.window.document;
        const face = doc.querySelector('#table .rpg-card');
        assert.match(face.getAttribute('aria-label'), /Structure.*ne peut être ni attaquée ni détruite/);
        assert.doesNotMatch(face.getAttribute('aria-label'), /coût|PV/);
        assert.doesNotMatch(face.getAttribute('aria-label'), /site protégé|site éveillé/);
        assert.equal(face.querySelector('.rpg-card__foot .rpg-stat-value'), null);
        assert.equal(face.querySelector('.rpg-site-cube__energie'), null);
        assert.equal(face.querySelector('.rpg-card__stat--atk'), null);
        assert.equal(face.querySelector('.rpg-card__compteurs-creature'), null);
        assert.match(face.querySelector('img').src, new RegExp(`${carte.id}\\.jpg`));
        const ficheVisible = doc.querySelector('#preview');
        assert.equal(ficheVisible.querySelector('.rpg-hover-card-preview__type')?.textContent, 'Structure');
        assert.match(ficheVisible.textContent, /Améliorez-la pour gagner plus d’or/);
        assert.doesNotMatch(ficheVisible.textContent, /5 PV/);
        assert.doesNotMatch(ficheVisible.textContent, /prochain tour|réserve commune|sans compteurs/);
        assert.ok(ficheVisible.querySelector('.rpg-regle-details button[aria-expanded="false"]'));
        const repli = doc.querySelector(`#board [data-moba-entity="${pose.entite.id}"] .moba__slot`);
        assert.ok(repli);
        assert.match(repli.getAttribute('aria-label'), /structure, 5 PV/);
        assert.doesNotMatch(repli.getAttribute('aria-label'), /protégé|éveillé/);
        assert.equal(repli.querySelector('.rpg-card__compteurs-creature'), null);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});

test('le bonus NIV.6 reste lisible dans le choix de deck, les niveaux et l’aperçu', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RpgChoixStructure, RpgNiveauxStructure } = await vite.ssrLoadModule('/src/games/RpgStructureNiveau.jsx');
    const { HoverCardPreview, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_STRUCTURES } = await vite.ssrLoadModule('/src/games/rpgStructures.js');
    for (const carte of RPG_STRUCTURES) for (const niveau of [1, 5, 6]) {
      const entite = { id: 'structure', carteId: carte.id, name: carte.name, pv: 5, pvMax: 5, def: 5, niveauStructure: niveau };
      const html = renderToStaticMarkup(React.createElement('main', null,
        React.createElement(RpgChoixStructure, { choisie: carte.id, onChoisir() {}, artUrl: id => `${id}.jpg` }),
        React.createElement(RpgNiveauxStructure, { carte, entite }),
        React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' }),
        React.createElement(TableCard, { entite, cote: 'joueur' })));
      const dom = new JSDOM(html);
      try {
        const doc = dom.window.document;
        assert.match(doc.querySelector('.rpg-choix-structure__bonus').textContent, /NIV.6/);
        assert.ok(doc.querySelector('.rpg-choix-structure__bonus').textContent.includes(carte.bonusNiveau6.texte));
        assert.ok(doc.querySelector(`[data-structure="${carte.id}"]`).getAttribute('aria-label').includes(carte.bonusNiveau6.texte));
        const bonus = doc.querySelector('[data-structure-bonus-niveau="6"]');
        assert.ok(bonus.textContent.includes(carte.bonusNiveau6.texte));
        assert.match(bonus.textContent, /Toutes couleurs, toutes voies/);
        assert.equal(bonus.textContent.includes('continu actif'), niveau === 6);
        assert.ok(doc.querySelector('.rpg-hover-card-preview').textContent.includes(carte.bonusNiveau6.texte));
        assert.equal(doc.querySelector('button.rpg-card').getAttribute('aria-label').includes('bonus continu actif'), niveau === 6);
        assert.doesNotMatch(bonus.textContent, /…/);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});

test('Nature IA : dix niveaux lisibles, revenu plafonné et faveur active uniquement au NIV.10', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RpgChoixStructure, RpgNiveauxStructure, RpgNiveauStructure, RpgCoffreStructure } = await vite.ssrLoadModule('/src/games/RpgStructureNiveau.jsx');
    const { HoverCardPreview, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_STRUCTURE_NATURE: carte, RPG_STRUCTURES } = await vite.ssrLoadModule('/src/games/rpgStructures.js');
    for (const niveau of [1, 6, 9, 10]) {
      const entite = { id: 'structure-nature', carteId: carte.id, name: carte.name, pv: 5, pvMax: 5, def: 5, niveauStructure: niveau };
      const html = renderToStaticMarkup(React.createElement('main', null,
        React.createElement(RpgChoixStructure, { choisie: RPG_STRUCTURES[0].id, onChoisir() {}, artUrl: id => `${id}.jpg` }),
        React.createElement(RpgNiveauxStructure, { carte, entite }),
        React.createElement(RpgNiveauStructure, { entite }),
        React.createElement(RpgCoffreStructure, { entite }),
        React.createElement(HoverCardPreview, { carte, entite, variante: 'catalogue' }),
        React.createElement(TableCard, { entite, cote: 'ennemi' })));
      const dom = new JSDOM(html);
      try {
        const doc = dom.window.document;
        assert.equal(doc.querySelectorAll('.rpg-choix-structure [data-structure]').length, 5);
        assert.equal(doc.querySelector(`[data-structure="${carte.id}"]`), null);
        const niveaux = doc.querySelectorAll('.rpg-structure-niveaux ul');
        for (const liste of niveaux) {
          assert.equal(liste.children.length, 10);
          assert.equal(liste.children[9].querySelector('span').textContent, '10 or');
        }
        const bonus = doc.querySelector('[data-structure-bonus-niveau="10"]');
        assert.match(bonus.textContent, /Vos créatures gagnent \+2\/\+2/);
        assert.equal(bonus.textContent.includes('continu actif'), niveau === 10);
        assert.equal(doc.querySelector('button.rpg-card').getAttribute('aria-label').includes('bonus continu actif'), niveau === 10);
        assert.match(doc.querySelector('.rpg-structure-niveau').getAttribute('title'), new RegExp(`${niveau === 1 ? 1 : 10} or par tour`));
        if (niveau > 1) assert.equal(doc.querySelector('.rpg-structure-coffre b').textContent, '+10');
        assert.doesNotMatch(doc.body.textContent, /undefined|NaN/);
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
