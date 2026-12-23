import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';
import { rpgProchainRevenuOr } from '../src/games/rpgRevenuOr.js';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('la prévision « Tour suivant : +N or » vit dans l’écrin du coffre', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const cles = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(cles.map((cle) => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { RpgGoldCounter } = await vite.ssrLoadModule('/src/games/RpgOr.jsx');
    root = createRoot(document.getElementById('root'));
    const d = { joueur: { toursRevenuOr: 1, creatures: [{ carteId: 'echoppe-des-dinars', siteEveille: true, pv: 3 }] } };
    await act(async () => root.render(React.createElement('div', { className: 'rpg-battle' },
      React.createElement('div', { className: 'rpg-wizard-plate rpg-wizard-plate--joueur' },
        React.createElement(RpgGoldCounter, { cote: 'joueur', montant: 12, label: 'Votre or', prochainRevenu: rpgProchainRevenuOr(d) })))));

    const ecrin = document.querySelector('.rpg-wizard-plate .rpg-gold-counter');
    assert.ok(ecrin, 'l’écrin du coffre est rendu');
    const revenu = ecrin.querySelector('.rpg-gold-counter__revenu');
    assert.ok(revenu, 'la prévision est rendue par défaut, sans `afficherRevenu={false}`');
    assert.match(revenu.textContent, /Tour suivant : \+3 or/, 'le texte demandé est là');
    assert.doesNotMatch(revenu.textContent, /de base/, 'la prévision comprend les sources supplémentaires');
    // Les trois variantes restent dans le DOM : c'est la feuille qui choisit.
    for (const variante of ['long', 'court', 'portrait']) {
      assert.ok(ecrin.querySelector(`.rpg-gold-counter__revenu-${variante}`), `variante ${variante} présente`);
    }
    // Le coffre et le chiffre partagent le même écrin que la prévision.
    assert.ok(ecrin.querySelector('.rpg-gold-counter__piece'), 'le coffre est dans l’écrin');
    assert.equal(ecrin.querySelector('.rpg-gold-counter__montant').textContent, '12');
    // L'accessibilité ne double pas l'annonce : elle reste sur l'écrin.
    assert.match(ecrin.getAttribute('aria-label'), /prochain tour : \+3 or, sources actives incluses/);
    d.joueur.creatures = [];
    await act(async () => root.render(React.createElement(RpgGoldCounter, { prochainRevenu: rpgProchainRevenuOr(d) })));
    assert.match(document.querySelector('.rpg-gold-counter__revenu').textContent, /Tour suivant : \+2 or/,
      'l’estimation affichée baisse quand la source sort du plateau');
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close();
    for (const [cle, descripteur] of Object.entries(avant)) {
      if (descripteur) Object.defineProperty(globalThis, cle, descripteur);
      else delete globalThis[cle];
    }
  }
});

test('plus aucun texte flottant au-dessus du paquet, et un écrin vraiment agrandi', () => {
  const page = lire('RpgDuelPage.jsx');
  assert.doesNotMatch(page, /rpg-deck-revenu/, 'le texte ne flotte plus au-dessus du paquet');
  assert.doesNotMatch(page, /afficherRevenu=\{false\}/, 'la plaque du joueur affiche sa prévision');
  assert.match(page, /<RpgGoldCounter cote="joueur"[^>]*prochainRevenu=\{rpgProchainRevenuOr\(duel\)\}\s*\/>/,
    'le compteur du joueur reçoit le revenu du tour suivant');

  for (const feuille of ['rpg-battle.css', 'rpg-main-eventail-pc.css']) {
    assert.doesNotMatch(lire(feuille), /rpg-deck-revenu/, `${feuille} ne style plus l’ancien texte`);
  }

  const or = lire('rpg-or.css');
  const bloc = (selecteur) => {
    const debut = or.indexOf(selecteur);
    assert.ok(debut >= 0, `${selecteur} existe dans rpg-or.css`);
    return or.slice(debut, or.indexOf('}', debut));
  };
  // La prévision est dans le flux de l'écrin, plus jamais une bulle à part.
  const revenu = bloc('.rpg-gold-counter__revenu {');
  assert.doesNotMatch(revenu, /position:\s*absolute/, 'la prévision n’est plus positionnée hors de l’écrin');
  assert.match(revenu, /font:\s*800 15px/, 'prévision lisible');
  // Le cadre s'étend au pied de la plaque et la plaque lui réserve la place.
  assert.match(bloc('.rpg-battle:not(.rpg-battle--touch) .rpg-wizard-plate > .rpg-gold-counter:has(.rpg-gold-counter__revenu) {'),
    /flex-wrap:\s*wrap/, 'l’écrin passe le coffre et la prévision sur deux lignes');
  assert.match(bloc('.rpg-battle:not(.rpg-battle--touch) .rpg-wizard-plate:has(.rpg-gold-counter__revenu) {'),
    /padding-bottom:\s*90px/, 'la plaque réserve la hauteur de la barre');
  // Coffre et chiffre vraiment agrandis (26 px / 19 px auparavant).
  assert.match(bloc('.rpg-battle:not(.rpg-battle--touch) .rpg-wizard-plate > .rpg-gold-counter .rpg-gold-counter__piece {'),
    /width:\s*42px/, 'coffre agrandi');
  assert.match(bloc('.rpg-battle:not(.rpg-battle--touch) .rpg-wizard-plate .rpg-gold-counter__montant {'),
    /font:\s*900 32px/, 'chiffre agrandi');
  // La Conquête garde son en-tête compact : sa prévision reste hors flux.
  assert.match(bloc('.moba .rpg-gold-counter__revenu {'), /position:\s*absolute/,
    'l’en-tête de la Conquête n’est pas élargi');
});
