import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('œil bleu centré au-dessus de la carte, sans intercepter les clics', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Oeil } = await vite.ssrLoadModule('/src/games/RpgContrePrepare.jsx');
    const dom = new JSDOM(`<style>${lire('rpg-contre-prepare.css')}</style>${renderToStaticMarkup(React.createElement(Oeil))}`);
    try {
      const oeil = dom.window.document.querySelector('.rpg-card__contre-prepare');
      const style = dom.window.getComputedStyle(oeil);
      assert.equal(style.position, 'absolute');
      assert.equal(style.top, '-13px');
      assert.equal(style.left, '50%');
      assert.equal(style.transform, 'translate(-50%, -100%)');
      assert.equal(style.pointerEvents, 'none');
      assert.ok(oeil.querySelector('[stroke="#7dd3fc"]'));
      assert.ok(oeil.querySelector('[fill="#38bdf8"]'));
      assert.match(lire('rpg-battle.css'), /overflow-clip-margin:\s*24px/);
      assert.match(lire('rpg-moba.css'), /\.moba__slot\.has-contre-prepare\s*\{\s*overflow:\s*visible/);
    } finally { dom.window.close(); }
  } finally { await vite.close(); }
});

test('seul l’éclair des créatures en jeu est légèrement agrandi', () => {
  for (const nom of ['rpg-battle.css', 'rpg-moba.css']) {
    const css = lire(nom);
    assert.match(css, /\.rpg-card__effet-badge:not\(\.rpg-card__effet-badge--reponse\) > \.rpg-eclair-activation\s*\{\s*width:\s*1\.15em;\s*height:\s*1\.3em;/);
  }
  assert.match(lire('rpg-eclair-activation.css'), /width:\s*1\.05em;\s*height:\s*1\.2em;/);
});
