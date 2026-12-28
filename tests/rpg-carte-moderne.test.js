import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { CARD_FRAME_COLORS } from '../src/games/rpgCards.js';

test('chaque face porte les couleurs de ses éléments, équipement compris', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Cadre } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    const html = (carte) => renderToStaticMarkup(React.createElement(Cadre, { carte }));
    const couleur = (element) => CARD_FRAME_COLORS[element].color;

    const creature = html({ kind: 'creature', element: 'neige' });
    assert.match(creature, /class="rpg-face-moderne"/);
    assert.ok(creature.includes(`--face-teinte:${couleur('neige')};--face-teinte-2:${couleur('neige')}`));

    const hybride = html({ kind: 'creature', colors: ['sable', 'braise'] });
    assert.ok(hybride.includes(`--face-teinte:${couleur('braise')};--face-teinte-2:${couleur('sable')}`), 'ordre canonique');

    const arme = html({ kind: 'arme', element: 'sable', rarity: 'mythique' });
    assert.match(arme, /data-stats="arme"/);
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

test('un Défenseur prend la forme d’un écu, et la perd avec le mot-clé', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Cadre } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    const { default: Face } = await vite.ssrLoadModule('/src/games/RpgFaceCarte.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const ecu = (Composant, props) => /data-forme="ecu"/.test(renderToStaticMarkup(React.createElement(Composant, props)));
    const garde = cardById('garde-du-trone-givre');
    const ronin = cardById('ronin-du-soleil-rouge');
    for (const Composant of [Cadre, Face]) {
      assert.equal(ecu(Composant, { carte: garde }), true, 'mot-clé imprimé');
      assert.equal(ecu(Composant, { carte: ronin }), false);
      assert.equal(ecu(Composant, { carte: cardById('la-lance-d-ares') }), false, 'jamais pour une arme');
    }
    const entite = (carte, etat) => ({ ...carte, id: 'e1', carteId: carte.id, ...etat });
    assert.equal(ecu(Cadre, { carte: ronin, entite: entite(ronin, { defenseurAccorde: true }) }), true, 'gagné en jeu');
    assert.equal(ecu(Cadre, { carte: garde, entite: entite(garde, { defenseurSuspendu: true }) }), false, 'suspendu');
    assert.equal(ecu(Cadre, { carte: garde, entite: entite(garde, { silence: true }) }), false, 'réduit au silence');
  } finally { await vite.close(); }
});

test('la pile du cimetière ne porte pas de badge d’effet, et chaque carte mesure sa propre largeur', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Pile } = await vite.ssrLoadModule('/src/games/RpgCardPileStack.jsx');
    const html = renderToStaticMarkup(React.createElement(Pile, { topCard: 'valkyrie-au-corbeau' }));
    assert.match(html, /rpg-face-moderne/);
    assert.doesNotMatch(html, /rpg-card__effet-badge/);
  } finally { await vite.close(); }
  const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  assert.match(css, /:is\(body, #carte-moderne\) :has\(> \.rpg-face-moderne\) \{ container-type: inline-size; \}/);
});

test('un seul trait par carte : les états passent par la lueur et la taille', () => {
  const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  const etats = css.slice(css.indexOf('Un seul trait par carte'));
  assert.match(etats, /:has\(> \.rpg-face-moderne\) \{\s*border: 0;\s*outline: 0;/);
  assert.doesNotMatch(etats, /outline: [1-9]|border: [1-9]|0 0 0 [1-9]/);
  for (const etat of ['is-playable', 'is-selected', 'is-ciblable', 'is-spell-target', 'is-target']) assert.ok(etats.includes(etat), etat);
  assert.doesNotMatch(css, /data-rarete='mythique'\]::after/);
});

test('la face moderne reste décorative et suit la largeur de la carte', () => {
  const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  assert.match(css, /\.rpg-face-moderne\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /container-type:\s*inline-size/);
  assert.doesNotMatch(css, /!important/);
});

test('chaque effet se détache du reste avec son icône : flèche, crâne, chevrons, éclair ou spirale', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Cadre } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const html = (id) => renderToStaticMarkup(React.createElement(Cadre, { carte: cardById(id), afficherActivation: false }));
    assert.match(html('scalde-des-runes'), /__effet"><b><svg class="rpg-eclair-activation".*?<\/svg>Activé : <\/b>/);
    assert.match(html('kraken'), /__effet"><b><svg class="rpg-spirale-reponse".*?<\/svg>Réponse : <\/b>/);
    assert.match(html('maitre-du-marteau'), /__effet"><b><svg class="[^"]*--arrivee".*?<\/svg>Arrivée : <\/b>/);
    assert.match(html('tarek'), /__effet"><b><svg class="[^"]*--evolution".*?<\/svg>Évolue : <\/b>/);
    assert.match(html('scribe-des-feuillets'), /__effet"><b><svg class="[^"]*--mort".*?<\/svg>Mort : <\/b>/);
    assert.doesNotMatch(html('viking-des-neiges'), /__effet/);
  } finally { await vite.close(); }
  const css = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  assert.match(css, /span \+ \.rpg-face-moderne__effet, \.rpg-face-moderne__effet \+ span\) \{ margin-top: \.55em; \}/);
});
