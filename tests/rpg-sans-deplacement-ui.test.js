import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';
import { RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { partie, ancien } from './helpers/rpg-sans-deplacement.js';

test('cartes : aucune capacité de déplacement imprimée', () => {
  for (const carte of RPG_DUEL_CARDS) assert.equal(carte.deplacement, undefined, carte.id);
});

test('page et styles : aucun contrôle ou appel IA de déplacement', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(page, /rpgMouvement|rpgDeplacementLateralIA|rpgDeplacerCreature|deplacerSorcier|onChoisirDeplacement|onDeplacerLateralement|casesDeplacement|casesSurvol|moveFx/);
  assert.doesNotMatch(page, /peut encore avancer|il reculera d’une case|ni avancer ni frapper/);
  for (const fichier of ['rpg-battle.css', 'rpg-mana-essai.css']) {
    const css = readFileSync(new URL(`../src/games/${fichier}`, import.meta.url), 'utf8');
    assert.doesNotMatch(css, /rpg-card__move-btn|rpg-move-arrow|rpg-card-move|rpg-creature-slot--(?:survol-)?deplacement/);
  }
  assert.match(page, /declarerAttaqueSorcier\(\);/, 'l’IA passe encore à ses attaques');
});

test('rendu réel : anciennes props ignorées, pose et ciblage des sorts préservés', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { CreatureSlots, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const d = partie(), entite = ancien(d, 'joueur', { carteId: 'loup-des-neiges' });
    const rendre = (composant, props) => new JSDOM(renderToStaticMarkup(React.createElement(composant, props)));
    const base = { duel: d, camp: d.joueur, cote: 'joueur', maximum: 8, deuxLignes: true };
    let dom = rendre(CreatureSlots, { ...base, casesDeplacement: [1, 2], casesSurvol: [1], onChoisirDeplacement: () => {} });
    assert.equal(dom.window.document.querySelectorAll('button').length, 0, 'aucune destination, même fournie par un ancien client'); dom.window.close();
    dom = rendre(CreatureSlots, { ...base, choixEmplacement: true, casesPoseLegales: [1, 2], onChoisirEmplacement: () => {} });
    assert.equal(dom.window.document.querySelectorAll('.rpg-creature-slot').length, 0,
      'la pose ne présente plus de cases ni de boutons de choix'); dom.window.close();
    dom = rendre(CreatureSlots, { ...base, zoneSort: { cases: [1] }, onChoisirZone: () => {} });
    assert.equal(dom.window.document.querySelectorAll('button[data-zone-sort="ancre"]').length, 8); dom.window.close();
    dom = rendre(TableCard, { entite, cote: 'joueur', playerTurn: true, active: true,
      peutDeplacerGauche: true, peutDeplacerDroite: true, onDeplacerLateralement: () => {}, moveFx: 1 });
    assert.equal(dom.window.document.querySelector('.rpg-card__move-btn, .rpg-move-arrow, .is-moving-left, .is-moving-right'), null);
    assert.ok(dom.window.document.querySelector('[data-entity-id]')); dom.window.close();
  } finally { await vite.close(); }
});
