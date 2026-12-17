import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { texteApercuSansDoublons } from '../src/games/rpgCardResume.js';
import { texteSansActivationDecrite } from '../src/games/rpgApercuActivation.js';

const ids = ['veilleur-du-dernier-crepuscule', 'archonte-du-sablier-noir', 'profanatrice-des-sanctuaires', 'demolisseur-des-reliques', 'ibis-des-comptes', 'cyclope-berger', 'negociant-des-ranscons', 'ours-du-tonnerre'];

test('les sections activées et réponses sont décrites seulement dans leur encadré', () => {
  for (const id of ids) {
    const carte = cardById(id);
    const original = JSON.stringify(carte);
    const texte = texteApercuSansDoublons(effetsDetailles(carte), carte);
    assert.doesNotMatch(texte, /Réponse —|Effet activé —|Activation \(/, id);
    assert.doesNotMatch(texte, /Une fois par présence|Recharge pendant deux tours de son camp/, id);
    assert.equal(JSON.stringify(carte), original, 'aucune mutation de règle');
  }
  assert.match(texteSansActivationDecrite(cardById('ibis-des-comptes')), /arrive : piochez une carte puis défaussez une carte/);
  assert.match(texteSansActivationDecrite(cardById('negociant-des-ranscons')), /Chaque fois qu’une créature est prise en cale, piochez une carte/);
  assert.match(texteSansActivationDecrite(cardById('veilleur-du-dernier-crepuscule')), /Défenseur/);
});

test('les règles indépendantes et les capacités sans encadré restent lisibles', () => {
  const carte = cardById('cyclope-berger');
  const texte = 'Effet activé — Inflige 3 dégâts. Recharge pendant deux tours de son camp. Quand cette créature meurt : piochez une carte. Défenseur.';
  assert.equal(texteSansActivationDecrite(carte, texte), 'Quand cette créature meurt : piochez une carte. Défenseur.');
  const evolution = { ...carte, niveauEvolution: 1, activation: { ...carte.activation, niveauMinimum: 3 } };
  assert.equal(texteSansActivationDecrite(evolution, texte), texte);
  const arme = { ...carte, kind: 'arme' };
  assert.equal(texteSansActivationDecrite(arme, texte), texte);
  assert.equal(texteSansActivationDecrite({ ...carte, activation: null }, texte), texte);
  const futur = 'Évolution N3 : Effet activé — Inflige 3 dégâts. Défenseur.';
  assert.equal(texteSansActivationDecrite(carte, futur), futur);
});

test('les passifs, armes et évolutions sans section activée gardent leur texte intégral', () => {
  for (const carte of RPG_DUEL_CARDS) {
    if (!ids.includes(carte.id)) {
      assert.equal(texteSansActivationDecrite(carte), carte.text ?? '', carte.id);
    }
  }
});

test('les variantes de preview conservent un seul encadré et aucune règle réponse dupliquée', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { default: RpgCardRules } = await vite.ssrLoadModule('/src/games/RpgCardRules.jsx');
    for (const variante of ['', 'catalogue', 'appui-long', 'annonce']) {
      for (const id of ids) {
        const carte = cardById(id);
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, variante })));
        const doc = dom.window.document;
        assert.equal(doc.querySelectorAll('.rpg-activation-description').length, 1, `${id} ${variante}`);
        assert.doesNotMatch(doc.querySelector('.rpg-hover-card-preview__rules')?.textContent ?? '', /Réponse —|Effet activé —|Activation \(|Une fois par présence|Recharge pendant deux tours de son camp/);
        if (id === 'veilleur-du-dernier-crepuscule') {
          assert.match(doc.body.textContent, /Défenseur/);
          assert.match(doc.body.textContent, /Contre-attaque/);
          assert.match(doc.querySelector('.rpg-activation-description').textContent, /redirige|Redirige/);
        }
        dom.window.close();
      }
    }
    const carte = cardById('cyclope-berger');
    assert.equal(renderToStaticMarkup(React.createElement(RpgCardRules, { carte, text: 'Effet activé — Inflige 3 dégâts.', activationSeparee: true })), '');
    assert.match(renderToStaticMarkup(React.createElement(RpgCardRules, { carte })), /Effet activé/);
  } finally {
    await vite.close();
  }
});
