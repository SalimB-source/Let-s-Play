import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { CARD_FRAME_COLORS } from '../src/games/rpgCards.js';

test('chaque face porte le liseré de ses couleurs, avec ou sans cadre d’équipement', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Cadre } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    const html = (carte) => renderToStaticMarkup(React.createElement(Cadre, { carte }));
    const couleur = (element) => CARD_FRAME_COLORS[element].color;

    const creature = html({ kind: 'creature', element: 'neige' });
    assert.match(creature, /class="rpg-face-moderne"/);
    assert.doesNotMatch(creature, /rpg-cadre-carte/, 'une créature n’a pas de cadre');
    assert.ok(creature.includes(`--face-teinte:${couleur('neige')};--face-teinte-2:${couleur('neige')}`));

    const hybride = html({ kind: 'creature', colors: ['sable', 'braise'] });
    assert.ok(hybride.includes(`--face-teinte:${couleur('braise')};--face-teinte-2:${couleur('sable')}`), 'ordre canonique');

    const arme = html({ kind: 'arme', element: 'sable', rarity: 'mythique' });
    assert.match(arme, /rpg-cadre-carte--sablier.*rpg-face-moderne/);
    assert.match(arme, /data-rarete="mythique"/);
  } finally { await vite.close(); }
});

test('une vignette montre la face entière : coût, effets, attaque et défense', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Face } = await vite.ssrLoadModule('/src/games/RpgFaceCarte.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const html = (carte) => renderToStaticMarkup(React.createElement(Face, { carte }));
    const valeurs = (rendu) => [...rendu.matchAll(/rpg-stat-value">([^<]*)</g)].map((m) => m[1]);

    const ronin = cardById('ronin-du-soleil-rouge');
    const creature = html(ronin);
    assert.match(creature, /data-face="complete"/);
    assert.match(creature, new RegExp(`<b>${ronin.cost}</b>`));
    assert.match(creature, /rpg-card-icones--colonne/);
    assert.deepEqual(valeurs(creature), [String(ronin.atk), String(ronin.def)]);

    assert.deepEqual(valeurs(html(cardById('la-lance-d-ares'))), ['+4', '+0'], 'une arme écrit son bonus signé');
    assert.equal(html(null), '');
  } finally { await vite.close(); }
});

test('la face moderne reste décorative et suit la largeur de la carte', () => {
  const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  assert.match(css, /\.rpg-face-moderne\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /container-type:\s*inline-size/);
  assert.doesNotMatch(css, /!important/);
});
