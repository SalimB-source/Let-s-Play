import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { rpgEtatVisuelPile, rpgSignaturePile } from '../src/games/rpgCardStacks.js';

const creature = { id: 'defense', carteId: 'chien-du-guet', name: 'Chien du guet', atk: 2, def: 2, pv: 2, pvMax: 2, ready: true, malInvocation: false };
test('les créatures en défense ne sont pas empilées avec celles encore disponibles', () => {
  const defense = { ...creature, defensePreparee: true };
  assert.equal(rpgEtatVisuelPile(creature), 'degagee');
  assert.equal(rpgEtatVisuelPile(defense), 'engagee');
  assert.notEqual(rpgSignaturePile(creature), rpgSignaturePile(defense));
});
test('la carte partagée Duel, PvP et Conquête est grisée en défense, pour les deux camps', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    for (const cote of ['joueur', 'ennemi']) for (const defensePreparee of [false, true]) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite: { ...creature, defensePreparee }, cote, pretAAgir: true })));
      try {
        const carte = dom.window.document.querySelector('.rpg-card');
        assert.equal(carte.classList.contains('is-attacked'), defensePreparee);
        assert.equal(carte.classList.contains('is-pret'), !defensePreparee);
        assert.equal(carte.disabled, false, 'le grisé ne doit pas empêcher de consulter ou cibler la créature');
      } finally { dom.window.close(); }
    }
  } finally { await vite.close(); }
});
