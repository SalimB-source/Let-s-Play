import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { cardById } from '../src/games/rpgCards.js';
import { rpgEstEffetReponse } from '../src/games/rpgEffetReponse.js';
import { rpgSignaturePile } from '../src/games/rpgCardStacks.js';

const reponses = ['archonte-du-sablier-noir', 'veilleur-du-dernier-crepuscule', 'garde-du-voile'];
const entiteDe = carte => ({ id: `pose-${carte.id}`, carteId: carte.id, name: carte.name,
  atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: false, malInvocation: true });

test('la famille réponse inclut l’Archonte et le Veilleur, sans reclasser les activations ordinaires', () => {
  for (const id of reponses) assert.equal(rpgEstEffetReponse(cardById(id)), true, id);
  for (const carte of [null, {}, cardById('chien-du-guet'), cardById('scalde-des-runes')]) {
    assert.equal(rpgEstEffetReponse(carte), false);
  }
});

test('les piles ne signalent pas d’attente de l’effet-réponse à l’arrivée', () => {
  for (const id of reponses) {
    const entite = entiteDe(cardById(id));
    assert.match(rpgSignaturePile(entite), /:prete$/);
    entite.activationUtiliseeMatch = true;
    assert.match(rpgSignaturePile(entite), /:recharge-3$/);
  }
  assert.match(rpgSignaturePile(entiteDe(cardById('scalde-des-runes'))), /:attente$/);
});

test('fiche, aperçu et plateau : spirale de réponse, jamais éclair ni attente du prochain tour', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const docs = [];
  const doc = element => {
    const dom = new JSDOM(renderToStaticMarkup(element)); docs.push(dom); return dom.window.document;
  };
  try {
    const { RpgBadgeActivation } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    const { RpgActivationDescription } = await vite.ssrLoadModule('/src/games/RpgActivationDescription.jsx');
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    for (const id of reponses) {
      const carte = cardById(id), entite = entiteDe(carte);
      const badge = doc(React.createElement(RpgBadgeActivation, { carte }));
      assert.match(badge.querySelector('.rpg-card__effet-badge').getAttribute('aria-label'), /Effet-réponse/);
      assert.ok(badge.querySelector('.rpg-spirale-reponse'));
      assert.equal(badge.querySelector('.rpg-eclair-activation'), null);
      const description = doc(React.createElement(RpgActivationDescription, { carte, aideInteractive: false }));
      assert.equal(description.querySelector('[data-effet-active]').dataset.effetActive, 'reponse');
      assert.equal(description.querySelector('.rpg-activation-description__titre').textContent, 'Effet-réponse');
      assert.ok(description.querySelector('.rpg-spirale-reponse'));
      if (carte.activation.reponseAttaque) {
        const aide = description.querySelector('.rpg-activation-description__aide').getAttribute('title');
        assert.match(aide, /déclaration d’attaque adverse/);
        assert.match(aide, /dès l’arrivée/);
        assert.doesNotMatch(aide, /ne peut pas contrer/);
      }
      for (const variante of ['', 'catalogue', 'appui-long']) {
        const apercu = doc(React.createElement(HoverCardPreview, { carte, entite, variante }));
        assert.doesNotMatch(apercu.body.textContent, /Effet activé|prochain tour/);
        assert.ok(apercu.querySelector('.rpg-activation-description--reponse'));
        assert.equal(apercu.querySelector('.rpg-eclair-activation'), null);
        assert.equal(apercu.querySelector('.rpg-card__effet-badge.is-indisponible'), null);
      }
      for (const cote of ['joueur', 'ennemi']) for (const moba of [null, { ariaLabel: carte.name }]) {
        const plateau = doc(React.createElement(TableCard, { entite, cote, moba }));
        const cartePosee = plateau.querySelector('.rpg-card');
        assert.ok(cartePosee.querySelector('.rpg-card__effet-badge--reponse .rpg-spirale-reponse'));
        assert.equal(cartePosee.querySelector('.rpg-card__effet-badge.is-indisponible'), null);
        assert.doesNotMatch(cartePosee.getAttribute('aria-description') ?? '', /Effet activé|prochain tour/);
        assert.doesNotMatch(cartePosee.getAttribute('aria-label') ?? '', /effet activé/i);
      }
      const epuisee = doc(React.createElement(HoverCardPreview, { carte, entite: { ...entite, activationUtiliseeMatch: true } }));
      assert.match(epuisee.querySelector('.rpg-hover-card-preview').getAttribute('aria-label'), /Effet-réponse en recharge — Disponible dans 3 tours de son camp/);
      assert.doesNotMatch(epuisee.querySelector('.rpg-hover-card-preview').getAttribute('aria-label'), /effet activé/i);
      assert.doesNotMatch(epuisee.body.textContent, /Effet activé/);
    }
    const ordinaire = doc(React.createElement(RpgActivationDescription, { carte: cardById('scalde-des-runes') }));
    assert.equal(ordinaire.querySelector('.rpg-activation-description__titre').textContent, 'Effet activé');
    assert.ok(ordinaire.querySelector('.rpg-eclair-activation'));
  } finally { for (const dom of docs) dom.window.close(); await vite.close(); }
});
