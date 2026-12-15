import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('les cases tactiques ne sont plus visibles hors ciblage d’une zone', () => {
  const css = lire('rpg-mana-essai.css');
  const zone = css.match(/\.rpg-creature-slot--zone-sort\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.match(zone, /pointer-events:\s*auto/);
  assert.match(zone, /background:/);
  assert.match(css, /\.card-table\.is-choix-zone \.rpg-creature-slots\s*\{[^}]*pointer-events:\s*auto/s,
    'la grille n’est interactive que pendant le ciblage de zone');
  const page = lire('RpgDuelPage.jsx');
  assert.doesNotMatch(page, /className="rpg-colonne-repere"/,
    'les repères de colonnes ne sont plus dessinés');
});

test('aucune case de pose ; la Faille choisit une ligne et les zones restent ciblables', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const ancienWindow = globalThis.window, ancienDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { CreatureSlots } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    root = createRoot(document.getElementById('root'));
    const appels = [];
    const base = { camp: { creatures: [] }, cote: 'joueur', maximum: 8, deuxLignes: true };
    const render = (props) => act(async () => root.render(React.createElement('div', { className: 'rpg-battle rpg-battle--touch', 'data-scene': 'duel' },
      React.createElement('div', { className: 'card-table' }, React.createElement('div', { className: 'card-row card-row--equipe', 'data-lignes': 'true' }, React.createElement(CreatureSlots, { ...base, ...props }))))));
    await render({});
    assert.equal(document.querySelectorAll('[data-creature-slot]').length, 0,
      'aucun repère ou emplacement vide sur le champ');
    assert.equal(document.querySelectorAll('button[data-creature-slot]').length, 0);
    await render({ cote: 'ennemi' });
    assert.equal(document.querySelectorAll('.rpg-colonne-repere').length, 0,
      'les repères sont absents des deux camps');
    await render({ choixEmplacement: true, choixLigneAutomatique: true, casesPoseLegales: [0, 4],
      onChoisirEmplacement: (i) => appels.push(['ligne', i]) });
    const ligne = document.querySelector('.rpg-ligne-choix[data-ligne="fond"]');
    assert.ok(ligne, 'la Faille peut demander une ligne, pas une case');
    await act(async () => ligne.click());
    assert.deepEqual(appels.pop(), ['ligne', 4]);
    assert.equal(document.querySelectorAll('.rpg-creature-slot').length, 0,
      'le choix de ligne ne réaffiche aucune case');
    await render({ casesDeplacement: [1], onChoisirDeplacement: (i) => appels.push(['pas', i]) });
    assert.equal(document.querySelectorAll('.rpg-creature-slot').length, 0,
      'aucun déplacement ne dessine de cases');
    await render({ zoneSort: { cases: [2] }, onChoisirZone: (i) => appels.push(['zone', i]) });
    const zone = document.querySelector('[data-zone-sort="ancre"][data-case-index="2"]');
    assert.ok(zone); await act(async () => zone.click()); assert.deepEqual(appels.pop(), ['zone', 2]);
    await render({ deuxLignes: false, maximum: 4 });
    assert.equal(document.querySelectorAll('.rpg-colonne-repere').length, 0, 'pas de fausses colonnes sur les anciens plateaux');
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = ancienWindow; globalThis.document = ancienDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
