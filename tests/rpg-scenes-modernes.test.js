import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { ZOOM_FACE_A_FACE, decalageFaceAFace } from '../src/games/rpgChargementEtage.js';
import { RPG_CONQUETE_TOURS } from '../src/games/rpgStoryTours.js';

test('face à face : le gardien passe à droite sans découvrir le bord droit du panorama', () => {
  const marge = (ZOOM_FACE_A_FACE - 1) / 2;
  for (const etage of RPG_CONQUETE_TOURS.flatMap((tour) => tour.etages)) {
    const decalage = decalageFaceAFace(etage.id);
    assert.ok(decalage >= -marge - .001 && decalage <= .5, `${etage.id} : ${decalage}`);
  }
});

test('entrée, récolte et niveau : passer la scène, compter, récompenser', async (t) => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost', pretendToBeVisual: true });
  dom.window.HTMLElement.prototype.attachEvent = () => {};
  dom.window.HTMLElement.prototype.detachEvent = () => {};
  const avant = Object.fromEntries(['window', 'document', 'navigator', 'IS_REACT_ACT_ENVIRONMENT'].map((nom) => [nom, Object.getOwnPropertyDescriptor(globalThis, nom)]));
  for (const [nom, valeur] of Object.entries({ window: dom.window, document: dom.window.document, navigator: dom.window.navigator, IS_REACT_ACT_ENVIRONMENT: true })) {
    Object.defineProperty(globalThis, nom, { value: valeur, configurable: true, writable: true });
  }
  const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent' });
  const racine = createRoot(dom.window.document.getElementById('root'));
  const q = (selecteur) => dom.window.document.querySelector(selecteur);
  const toucher = (element) => act(() => { element.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); });
  t.after(async () => {
    await act(() => racine.unmount());
    await vite.close();
    for (const [nom, d] of Object.entries(avant)) { if (d) Object.defineProperty(globalThis, nom, d); else delete globalThis[nom]; }
    dom.window.close();
  });
  const tour = RPG_CONQUETE_TOURS[0], etage = tour.etages[0];

  const { default: Chargement } = await vite.ssrLoadModule('/src/games/RpgChargementEtage.jsx');
  let prets = 0;
  await act(() => racine.render(React.createElement(Chargement, { demande: { tour, etage, index: 0 }, nomJoueur: 'Salim', onPret: () => { prets += 1; }, onAnnuler() {} })));
  assert.equal(q('.rpg-face__nom').textContent, 'Salim');
  await toucher(q('dialog'));
  assert.equal(prets, 0, 'le doigt qui lance le duel ne passe pas la scène');
  await new Promise((fin) => setTimeout(fin, 750));
  await toucher(q('dialog'));
  await toucher(q('dialog'));
  assert.equal(prets, 1, 'un toucher passe la scène, une seule fois');

  const { default: Fiche } = await vite.ssrLoadModule('/src/games/RpgFicheVictoire.jsx');
  const fiche = (props) => renderToStaticMarkup(React.createElement(Fiche, { titre: 'Victoire', etage, tourId: tour.id, ascension: { vaincus: 1, total: tour.etages.length }, actions: 'SUITE', ...props }));
  assert.match(fiche({ recolte: true, etageGagne: true }), /rpg-victoire__vaincu.*rpg-victoire__tour is-gagne.*--avant:100%/s);
  assert.doesNotMatch(fiche({ recolte: true }), /is-gagne/, 'un étage rejoué ne se rallume pas');
  assert.doesNotMatch(fiche({}), /rpg-victoire__vaincu/, 'sans animation, le gardien est déjà vaincu');
  assert.doesNotMatch(fiche({ defaite: true }), /rpg-victoire__tour /);

  const { default: Compteur } = await vite.ssrLoadModule('/src/games/RpgCompteur.jsx');
  await act(() => racine.render(React.createElement(Compteur, { montant: 450, attendre: true })));
  assert.equal(q('.rpg-compteur').textContent, '450', 'sans animation CSS, le montant est là tout de suite');

  const { default: Niveau, recompensesDeMontee } = await vite.ssrLoadModule('/src/games/RpgNiveauScene.jsx');
  assert.deepEqual(recompensesDeMontee({ vers: 8, niveaux: 1 }).map(({ sorte }) => sorte), ['Nouvelle illustration', 'Nouveau cadre', 'À ouvrir']);
  assert.equal(recompensesDeMontee({ vers: 8, niveaux: 3 }).at(-1).nom, '3 paquets de cartes');
  let suites = 0;
  await act(() => racine.render(React.createElement(Niveau, { montee: { token: 1, vers: 8, niveaux: 1, dus: 0, ouverture: {} }, profil: {}, onSuite: () => { suites += 1; } })));
  assert.match(q('.rpg-niveau-scene__moitie').textContent, /7/, 'l’ancien niveau d’abord');
  assert.equal(q('.rpg-niveau-scene__neuf'), null);
  await toucher(q('.rpg-niveau-scene'));
  assert.equal(q('.rpg-niveau-scene__neuf strong').textContent, '8', 'un toucher mène à la fin');
  await toucher(q('[data-niveau-suite]'));
  assert.equal(suites, 1);
});
