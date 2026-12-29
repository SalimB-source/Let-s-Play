import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

let vite, HoverCardPreview, RpgCadreCarte, cardById, typeSurCarte, heroes;
before(async () => {
  vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  ({ HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx'));
  ({ default: RpgCadreCarte } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx'));
  ({ cardById, RPG_HERO_CARDS: heroes } = await vite.ssrLoadModule('/src/games/rpgCards.js'));
  ({ typeSurCarte } = await vite.ssrLoadModule('/src/games/rpgTexteCarte.js'));
});
after(async () => { await vite?.close(); });

function verifier(props, check) {
  const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, props)));
  try { check(dom.window.document); } finally { dom.window.close(); }
}

test('le genre se trouve dans un encart sous la carte, jamais sur sa face ni dans les détails', () => {
  const cartes = ['chasseuse-de-braise', 'ashigaru-des-braises', 'gardienne-des-portes-de-sable', 'professeure-du-temps'].map(cardById);
  if (heroes.length) cartes.push(heroes[0]);
  for (const carte of cartes) for (const variante of ['catalogue', 'appui-long', 'annonce', 'survol']) {
    for (const motsClesSeuls of [false, true]) verifier({ carte, variante, motsClesSeuls }, doc => {
      const face = doc.querySelector('.rpg-hover-card-preview__face');
      const encart = doc.querySelector('.rpg-hover-card-preview__creature-type');
      assert.ok(face, `${carte.id} ${variante}`);
      assert.ok(encart, `${carte.id} ${variante}`);
      assert.equal(face.querySelector('.rpg-face-moderne__type'), null);
      assert.equal(doc.querySelector('.rpg-hover-card-preview__details .rpg-hover-card-preview__type'), null);
      assert.equal(face.nextElementSibling, encart, 'en flux sous la face, pas en surimpression');
      assert.equal(encart.textContent.trim(), typeSurCarte(carte));
      assert.equal(encart.closest('[aria-hidden="true"]'), null, 'le type reste accessible');
      assert.equal(doc.querySelectorAll('.rpg-hover-card-preview__creature-type').length, 1);
      assert.equal(face.querySelectorAll('.rpg-stat-value').length, 2, 'ATQ et DÉF conservées');
      assert.ok(face.querySelector('.rpg-face-moderne__nom'));
      assert.ok(face.querySelector('.rpg-face-moderne__texte'));
    });
  }
});

test('les petites vignettes, les autres faces et le survol textuel gardent leur type', () => {
  const carte = cardById('chasseuse-de-braise');
  verifier({ carte, faceSeulement: true }, doc => {
    assert.equal(doc.querySelector('.rpg-hover-card-preview__creature-type'), null);
    assert.equal(doc.querySelector('.rpg-face-moderne__type').textContent, typeSurCarte(carte));
  });
  verifier({ carte }, doc => {
    assert.equal(doc.querySelector('.rpg-hover-card-preview__creature-type'), null);
    assert.match(doc.querySelector('.rpg-hover-card-preview__type').textContent, /Vampire/);
  });
  const dom = new JSDOM(renderToStaticMarkup(React.createElement(RpgCadreCarte, { carte })));
  try { assert.equal(dom.window.document.querySelector('.rpg-face-moderne__type').textContent, typeSurCarte(carte)); }
  finally { dom.window.close(); }
});

test('armes, sorts et Sites ne reçoivent pas d’encart de créature', () => {
  for (const id of ['lance-de-givre', 'trait-de-braise', 'temple-des-dunes-sans-fin']) {
    const carte = cardById(id);
    verifier({ carte, variante: 'catalogue' }, doc => {
      assert.equal(doc.querySelector('.rpg-hover-card-preview__creature-type'), null, id);
      assert.ok(doc.querySelector('.rpg-face-moderne__type'), id);
      assert.ok(doc.querySelector('.rpg-hover-card-preview__type'), id);
    });
  }
});

test('un nom de type long reste entier ; Furie et les statistiques vivantes ne changent pas', () => {
  const carte = { ...cardById('chasseuse-de-braise'), typeLine: 'Créature — Humaine · Vampire · Gardienne des anciens sanctuaires', furie: 2 };
  verifier({ carte, variante: 'appui-long', motsClesSeuls: true, furieDeclenchee: true, entite: { carteId: carte.id, atk: 7, pv: 1 } }, doc => {
    assert.equal(doc.querySelector('.rpg-hover-card-preview__creature-type').textContent.trim(), typeSurCarte(carte));
    assert.equal(doc.querySelector('.rpg-hover-card-preview__face .rpg-face-moderne__type'), null);
    assert.deepEqual([...doc.querySelectorAll('.rpg-stat-value')].map(n => n.textContent), ['7', '1']);
    assert.ok(doc.querySelector('.rpg-hover-card-preview__face.is-furie'));
  });
});
