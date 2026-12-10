import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

test('cadeau : double clic, trois sachets successifs, sauvegarde immédiate et rechargement', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const ancien = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { useSablierBourse } = await server.ssrLoadModule('/src/games/useSablierBourse.js');
    const { AuthContext } = await server.ssrLoadModule('/src/auth/AuthContext.jsx');
    const { RPG_BOURSE_STORAGE_KEY } = await server.ssrLoadModule('/src/games/rpgCredits.js');
    const { default: Souk } = await server.ssrLoadModule('/src/games/RpgSouk.jsx');
    let etat, rangees = 0;
    const onCartesRangees = () => { rangees += 1; };
    const rng = () => .5;
    function App({ partieEnCours = false }) {
      etat = useSablierBourse({ rng, partieEnCours, onCartesRangees });
      return React.createElement(Souk, { portefeuille: etat.bourse, credits: etat.credits, quetes: etat.quetes, collection: [], statutSync: etat.statutSync, ouverture: etat.ouverture, cardArt: () => '/carte.jpg', onReclamerLancement: etat.reclamerLancement, onFermerOuverture: etat.fermerOuverture });
    }
    root = createRoot(document.getElementById('root'));
    const rendre = async (partieEnCours = false, loading = false) => act(async () => root.render(React.createElement(AuthContext.Provider, { value: { isDemo: true, loading } }, React.createElement(App, { partieEnCours }))));
    await rendre(true);
    assert.equal(etat.reclamerLancement(), false, 'pas de cadeau sur le plateau en cours');
    await rendre(false, true);
    assert.equal(etat.reclamerLancement(), false, 'attendre la résolution de la session');
    await rendre();
    await act(async () => {
      assert.equal(etat.reclamerLancement(), true);
      assert.equal(etat.reclamerLancement(), false, 'double clic dans le même rendu');
    });
    assert.equal(document.querySelector('[data-offre-lancement]'), null, 'la bannière disparaît après réception');
    assert.equal(rangees, 1);
    assert.equal(etat.bourse.lancementReclame, true);
    assert.equal(etat.bourse.ouvertures, 3);
    assert.equal(JSON.parse(window.localStorage.getItem(RPG_BOURSE_STORAGE_KEY)).ouvertures, 3, 'tous les paquets sauvés avant la première révélation');
    const stock = JSON.stringify(etat.bourse.cartes);
    for (let i = 1; i <= 3; i++) {
      assert.equal(etat.ouverture.lancementIndex, i);
      assert.equal(etat.ouverture.cartes.length, 5);
      assert.match(document.body.textContent, new RegExp(`BOOSTER ${i} / 3`));
      assert.doesNotMatch(document.body.textContent, /Niveau —|Gagné en finissant vos quêtes|Offert par le niveau/);
      assert.equal(document.querySelector('[data-souk-phase]').dataset.soukPhase, 'scelle', 'chaque booster reprend depuis le sachet');
      await act(async () => document.querySelector('[data-souk-ceremonie-passer]').click());
      const suivant = document.querySelector('[data-souk-ceremonie-ranger]');
      assert.equal(suivant.disabled, false);
      assert.equal(suivant.textContent.trim(), i < 3 ? 'Ouvrir le booster suivant' : 'Tout ranger dans la collection');
      await act(async () => suivant.click());
    }
    assert.equal(etat.ouverture, null);
    assert.equal(etat.bourse.ouvertures, 3);
    assert.equal(JSON.stringify(etat.bourse.cartes), stock);
    await act(async () => root.unmount()); root = null;
    root = createRoot(document.getElementById('root'));
    await rendre();
    assert.equal(etat.reclamerLancement(), false, 'reçu relu depuis la sauvegarde');
    assert.equal(etat.bourse.ouvertures, 3);
    assert.equal(etat.ouverture, null);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); Object.assign(globalThis, ancien);
  }
});

test('bannière : le bouton récupère le cadeau et ne simule aucun paiement', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const { renderToStaticMarkup } = await import('react-dom/server');
  try {
    const { default: Offre } = await server.ssrLoadModule('/src/games/RpgOffreLancement.jsx');
    const html = renderToStaticMarkup(React.createElement(Offre, { onReclamer: () => true }));
    assert.match(html, /3 boosters gratuits/); assert.match(html, /15 cartes à découvrir/);
    assert.doesNotMatch(html, /5 €|10 €|−50|Paiement|décembre/);
    const slide = renderToStaticMarkup(React.createElement(Offre, { variante: 'slide', actif: true, onOuvrirSouk: () => {} }));
    assert.match(slide, /data-offre-boosters="3"/);
    assert.match(slide, /3 boosters gratuits/);
    assert.match(slide, /Récupérer mes 3 boosters/);
    assert.doesNotMatch(slide, /10 boosters|5 €|10 €|Paiement|−50/);
    const disabled = renderToStaticMarkup(React.createElement(Offre, { onReclamer: () => true, indisponible: true }));
    assert.match(disabled, /disabled=""/); assert.match(disabled, /synchronisation/);
  } finally { await server.close(); }
});
